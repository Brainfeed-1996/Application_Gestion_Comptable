"""Endpoints transactions (saisie manuelle, catégories, import JSON).

Payloads souples (dict) pour tolérer les variantes du frontend
(title/label, date/transaction_date, amount signé ou direction séparée).
Le solde du compte est ajusté pour les écritures `posted`.
"""

from datetime import UTC, date, datetime
from decimal import Decimal, InvalidOperation
from uuid import UUID

from fastapi import APIRouter, Body, Depends, HTTPException, Query, status
from sqlalchemy import or_, select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.api.v1.deps import ensure_default_account, resolve_org_id, serialize_model, to_uuid
from app.core.security import get_current_user
from app.database import get_session
from app.models.account import Account
from app.models.transaction import Transaction, TransactionCategory
from app.models.user import User

router = APIRouter(prefix="/transactions", tags=["transactions"])


def _parse_decimal(value, default=Decimal("0")) -> Decimal:
    try:
        return Decimal(str(value))
    except (InvalidOperation, TypeError, ValueError):
        return default


def _parse_date(value, default: date) -> date:
    if value is None:
        return default
    if isinstance(value, datetime):
        return value.date()
    if isinstance(value, date):
        return value
    try:
        return datetime.fromisoformat(str(value).replace("Z", "+00:00")).date()
    except ValueError:
        return default


def _direction_and_amount(payload: dict) -> tuple[str, Decimal]:
    direction = str(payload.get("direction") or "").lower()
    amount = _parse_decimal(payload.get("amount", 0))
    if direction not in ("debit", "credit"):
        typ = str(payload.get("type") or "").lower()
        if typ in ("expense", "debit", "sortie"):
            direction = "debit"
        elif typ in ("income", "credit", "entree", "entrée"):
            direction = "credit"
        else:
            direction = "debit" if amount < 0 else "credit"
    return direction, abs(amount)


async def _apply_balance(db: AsyncSession, account_id, direction: str, amount: Decimal, sign: int) -> None:
    if account_id is None or amount == 0:
        return
    result = await db.execute(select(Account).where(Account.id == account_id))
    account = result.scalar_one_or_none()
    if not account:
        return
    delta = amount if direction == "credit" else -amount
    account.current_balance = (account.current_balance or Decimal("0")) + sign * delta
    await db.flush()


async def _build_transaction(db: AsyncSession, user: User, payload: dict) -> Transaction:
    org_id = await resolve_org_id(db, user)
    direction, amount = _direction_and_amount(payload)
    tx_date = _parse_date(payload.get("transaction_date") or payload.get("date"), date.today())
    account_id = to_uuid(payload.get("account_id"))
    if account_id:
        account = await db.get(Account, account_id)
        if not account or getattr(account, "organization_id", None) != org_id:
            raise HTTPException(
                status_code=422, detail="Compte introuvable pour cette organisation"
            )
    else:
        account_id = (await ensure_default_account(db, org_id)).id
    category_id = to_uuid(payload.get("category_id"))
    if category_id:
        cat = await db.get(TransactionCategory, category_id)
        if not cat or getattr(cat, "organization_id", None) != org_id:
            raise HTTPException(
                status_code=422, detail="Categorie introuvable pour cette organisation"
            )
    tx_status = str(payload.get("status") or "posted")
    if tx_status not in ("pending", "posted", "cancelled", "reconciled"):
        tx_status = "posted"
    tx = Transaction(
        organization_id=org_id,
        account_id=account_id,
        category_id=category_id,
        counterparty=payload.get("counterparty") or payload.get("third_party"),
        counterparty_iban=payload.get("counterparty_iban"),
        reference=payload.get("reference"),
        label=str(payload.get("label") or payload.get("title") or payload.get("description") or "Transaction"),
        description=payload.get("description") if payload.get("label") else payload.get("notes"),
        amount=amount,
        currency=str(payload.get("currency") or "EUR").upper()[:3],
        direction=direction,
        transaction_date=tx_date,
        value_date=_parse_date(payload.get("value_date"), tx_date),
        status=tx_status,
        source=str(payload.get("source") or "manual"),
        external_id=payload.get("external_id"),
        created_by=user.id,
        updated_by=user.id,
    )
    db.add(tx)
    await db.flush()
    if tx_status == "posted":
        await _apply_balance(db, account_id, direction, amount, +1)
    return tx


def _tx_dict(tx: Transaction) -> dict:
    data = serialize_model(tx)
    data["title"] = tx.label  # alias frontend
    loaded_account = tx.__dict__.get("account")
    loaded_category = tx.__dict__.get("category")
    data["account_name"] = getattr(loaded_account, "name", None) if loaded_account is not None else None
    data["category_name"] = getattr(loaded_category, "name", None) if loaded_category is not None else None
    return data


# --- Catégories (avant /{id}) -------------------------------------------------
@router.get("/categories")
async def list_categories(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_session),
):
    org_id = await resolve_org_id(db, current_user)
    result = await db.execute(
        select(TransactionCategory)
        .where(TransactionCategory.organization_id == org_id)
        .order_by(TransactionCategory.type, TransactionCategory.name)
    )
    return [serialize_model(c) for c in result.scalars().all()]


@router.post("/categories", status_code=status.HTTP_201_CREATED)
async def create_category(
    payload: dict = Body(...),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_session),
):
    org_id = await resolve_org_id(db, current_user)
    category = TransactionCategory(
        organization_id=org_id,
        parent_id=payload.get("parent_id") or None,
        name=str(payload.get("name") or "Sans nom"),
        code=payload.get("code"),
        type=str(payload.get("type") or "expense"),
        color=payload.get("color"),
        icon=payload.get("icon"),
    )
    db.add(category)
    await db.flush()
    return serialize_model(category)


@router.put("/categories/{category_id}")
async def update_category(
    category_id: UUID,
    payload: dict = Body(...),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_session),
):
    org_id = await resolve_org_id(db, current_user)
    result = await db.execute(
        select(TransactionCategory).where(
            TransactionCategory.id == category_id,
            TransactionCategory.organization_id == org_id,
        )
    )
    category = result.scalar_one_or_none()
    if not category:
        raise HTTPException(status_code=404, detail="Category not found")
    for key in ("name", "code", "type", "color", "icon", "parent_id", "is_active"):
        if key in payload:
            setattr(category, key, payload[key])
    await db.flush()
    return serialize_model(category)


@router.delete("/categories/{category_id}")
async def delete_category(
    category_id: UUID,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_session),
):
    org_id = await resolve_org_id(db, current_user)
    result = await db.execute(
        select(TransactionCategory).where(
            TransactionCategory.id == category_id,
            TransactionCategory.organization_id == org_id,
        )
    )
    category = result.scalar_one_or_none()
    if not category:
        raise HTTPException(status_code=404, detail="Category not found")
    await db.delete(category)
    await db.flush()
    return {"deleted": True, "id": str(category_id)}


# --- Transactions -------------------------------------------------------------
@router.get("/")
async def list_transactions(
    account_id: UUID | None = Query(None),
    category_id: UUID | None = Query(None),
    direction: str | None = Query(None),
    status_filter: str | None = Query(None, alias="status"),
    search: str | None = Query(None),
    date_from: date | None = Query(None),
    date_to: date | None = Query(None),
    page: int = Query(1, ge=1),
    limit: int = Query(50, ge=1, le=500),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_session),
):
    org_id = await resolve_org_id(db, current_user)
    query = select(Transaction).where(
        Transaction.organization_id == org_id,
        Transaction.deleted_at.is_(None),
    ).options(selectinload(Transaction.account), selectinload(Transaction.category))
    if account_id:
        query = query.where(Transaction.account_id == account_id)
    if category_id:
        query = query.where(Transaction.category_id == category_id)
    if direction:
        query = query.where(Transaction.direction == direction)
    if status_filter:
        query = query.where(Transaction.status == status_filter)
    if date_from:
        query = query.where(Transaction.transaction_date >= date_from)
    if date_to:
        query = query.where(Transaction.transaction_date <= date_to)
    if search:
        like = f"%{search}%"
        query = query.where(or_(Transaction.label.ilike(like), Transaction.counterparty.ilike(like)))
    query = (
        query.order_by(Transaction.transaction_date.desc(), Transaction.created_at.desc())
        .offset((page - 1) * limit)
        .limit(limit)
    )
    result = await db.execute(query)
    return [_tx_dict(tx) for tx in result.scalars().all()]


@router.post("/", status_code=status.HTTP_201_CREATED)
async def create_transaction(
    payload: dict = Body(...),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_session),
):
    tx = await _build_transaction(db, current_user, payload)
    return _tx_dict(tx)


@router.post("/import", status_code=status.HTTP_201_CREATED)
async def import_transactions(
    payload: dict = Body(...),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_session),
):
    """Import JSON (ou lignes CSV déjà parsées côté client) : {rows: [...]}."""
    rows = payload.get("rows") or payload.get("transactions") or []
    created = []
    for row in rows:
        if isinstance(row, dict):
            created.append(await _build_transaction(db, current_user, row))
    return {"imported": len(created), "transactions": [_tx_dict(tx) for tx in created]}


@router.get("/{transaction_id}")
async def get_transaction(
    transaction_id: UUID,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_session),
):
    org_id = await resolve_org_id(db, current_user)
    result = await db.execute(
        select(Transaction).where(
            Transaction.id == transaction_id,
            Transaction.organization_id == org_id,
            Transaction.deleted_at.is_(None),
        ).options(selectinload(Transaction.account), selectinload(Transaction.category))
    )
    tx = result.scalar_one_or_none()
    if not tx:
        raise HTTPException(status_code=404, detail="Transaction not found")
    return _tx_dict(tx)


@router.put("/{transaction_id}")
@router.patch("/{transaction_id}")
async def update_transaction(
    transaction_id: UUID,
    payload: dict = Body(...),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_session),
):
    org_id = await resolve_org_id(db, current_user)
    result = await db.execute(
        select(Transaction).where(
            Transaction.id == transaction_id,
            Transaction.organization_id == org_id,
            Transaction.deleted_at.is_(None),
        )
    )
    tx = result.scalar_one_or_none()
    if not tx:
        raise HTTPException(status_code=404, detail="Transaction not found")
    was_posted = tx.status == "posted"
    if was_posted:
        await _apply_balance(db, tx.account_id, tx.direction, tx.amount, -1)
    if payload.get("account_id"):
        new_account_id = to_uuid(payload["account_id"])
        if new_account_id:
            account = await db.get(Account, new_account_id)
            if not account or getattr(account, "organization_id", None) != org_id:
                raise HTTPException(
                    status_code=422, detail="Compte introuvable pour cette organisation"
                )
            tx.account_id = new_account_id
    if "category_id" in payload:
        new_category_id = to_uuid(payload["category_id"])
        if new_category_id is not None:
            cat = await db.get(TransactionCategory, new_category_id)
            if not cat or getattr(cat, "organization_id", None) != org_id:
                raise HTTPException(
                    status_code=422, detail="Categorie introuvable pour cette organisation"
                )
        tx.category_id = new_category_id
    for key in ("counterparty", "counterparty_iban", "reference", "description", "currency", "status", "source", "external_id"):
        if key in payload and payload[key] is not None:
            setattr(tx, key, payload[key])
    label = payload.get("label") or payload.get("title")
    if label:
        tx.label = str(label)
    if "amount" in payload or "direction" in payload or "type" in payload:
        merged = {"amount": payload.get("amount", tx.amount), "direction": payload.get("direction", tx.direction), "type": payload.get("type")}
        tx.direction, tx.amount = _direction_and_amount(merged)
    if "transaction_date" in payload or "date" in payload:
        tx.transaction_date = _parse_date(payload.get("transaction_date") or payload.get("date"), tx.transaction_date)
    if tx.status not in ("pending", "posted", "cancelled", "reconciled"):
        tx.status = "posted"
    tx.updated_by = current_user.id
    tx.updated_at = datetime.now(UTC)
    await db.flush()
    if tx.status == "posted":
        await _apply_balance(db, tx.account_id, tx.direction, tx.amount, +1)
    return _tx_dict(tx)


@router.delete("/{transaction_id}")
async def delete_transaction(
    transaction_id: UUID,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_session),
):
    org_id = await resolve_org_id(db, current_user)
    result = await db.execute(
        select(Transaction).where(
            Transaction.id == transaction_id,
            Transaction.organization_id == org_id,
            Transaction.deleted_at.is_(None),
        )
    )
    tx = result.scalar_one_or_none()
    if not tx:
        raise HTTPException(status_code=404, detail="Transaction not found")
    if tx.status == "posted":
        await _apply_balance(db, tx.account_id, tx.direction, tx.amount, -1)
    tx.deleted_at = datetime.now(UTC)
    tx.updated_by = current_user.id
    await db.flush()
    return _tx_dict(tx)
