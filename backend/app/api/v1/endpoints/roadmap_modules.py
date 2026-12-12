"""Endpoints roadmap Phases 2-5 (FEC, TVA, tresorerie, budgets, recurrents,
alertes, catalogue, avoirs, relances, categorisation PCG, anomalies, insights).

Perimetre volontairement limite a ce fichier (+ roadmap_service.py pour les
calculs purs). Le cablage dans router.py est fait par l'agent d'integration:
    from app.api.v1.endpoints.roadmap_modules import router as roadmap_router
    api_router.include_router(roadmap_router)

Conventions reprend: get_session (app.database), get_current_user
(app.core.security), prefix de router, montants en Decimal.

Points d'attention constates sur le code existant:
- Le modele User n'a pas de champ organization_id (les endpoints accounts/
  invoices y font reference): resolution defensive ici via getattr +
  parametre optionnel organization_id, sans filtre si inconnu.
- Invoice n'a pas de lignes (items): TVA globale inferee, catalogue =
  lignes de devis (QuoteItem), avoir = facture negative prefixee AV-.
- TransactionEntry (journaux) n'a pas de lignes debit/credit: le FEC est
  reconstruit depuis les Transaction (repli factures si aucune).
- Aucun modele Budget/Product: endpoints calcules a la volee, documentes.
"""

from __future__ import annotations

import re
from datetime import date, timedelta
from decimal import Decimal
from typing import Optional
from uuid import UUID, uuid4

from fastapi import APIRouter, Depends, HTTPException, Query, status
from fastapi.responses import Response
from pydantic import BaseModel, Field
from sqlalchemy import select
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.security import get_current_user
from app.database import get_session
from app.models.account import Account, ChartOfAccount
from app.models.invoice import Invoice
from app.models.journal import Journal, TransactionEntry  # noqa: F401 (lecture FEC future)
from app.models.quote import Quote, QuoteItem
from app.models.recurring import RecurringExpense
from app.models.transaction import Transaction, TransactionCategory
from app.models.user import User
from app.services.roadmap_service import (
    FEC_HEADER,
    FREQUENCIES,
    PCG_PLAN,
    TVA_RATES_FR,
    add_interval,
    build_fec_lines_from_invoices,
    build_fec_lines_from_transactions,
    categoriser,
    compare_budgets,
    compute_bfr,
    compute_ca3,
    dec,
    detect_anomalies,
    estimate_deductible_vat,
    format_fec,
    nearest_vat_rate,
    penalty_amount,
    project_cashflow,
    relance_level,
    validate_fec_balance,
)

router = APIRouter(prefix="/roadmap", tags=["roadmap"])

OPEN_INVOICE_STATUSES = ("sent", "partially_paid", "overdue")
CA3_STATUSES = ("sent", "paid", "partially_paid", "overdue", "refunded")


# ------------------------------------------------------------------ helpers

def _org_id(current_user, organization_id: Optional[UUID] = None) -> UUID:
    """Resout l'organisation de l'utilisateur connecte; ignore la query."""
    org_id = getattr(current_user, "organization_id", None)
    if org_id is None:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Aucune organisation reliee a cet utilisateur",
        )
    return org_id


def _user_id(current_user):
    return getattr(current_user, "id", None)


def _apply_org(query, column, org_id):
    return query.where(column == org_id) if org_id is not None else query


async def _safe_scalars(db: AsyncSession, query, warnings: list, label: str):
    """Execute et retourne les scalaires; [] + warning si la DB echoue.

    Garantie roadmap: table vide/absente -> structure vide valide, jamais 500.
    """
    try:
        result = await db.execute(query)
        return list(result.scalars().all())
    except SQLAlchemyError as exc:
        warnings.append(f"{label}: base indisponible ({type(exc).__name__})")
        try:
            await db.rollback()
        except Exception:
            pass
        return []


def _parse_periode(periode: Optional[str]):
    """'AAAA-MM' -> (debut, fin incluse, label). Defaut: mois courant."""
    if not periode:
        today = date.today()
        debut = date(today.year, today.month, 1)
        fin = _next_month(debut) - timedelta(days=1)
        return debut, fin, debut.strftime("%Y-%m")
    if not re.fullmatch(r"\d{4}-\d{2}", periode or ""):
        raise HTTPException(status_code=422, detail="periode au format AAAA-MM attendu")
    annee, mois = int(periode[:4]), int(periode[5:7])
    if not 1 <= mois <= 12:
        raise HTTPException(status_code=422, detail="mois invalide dans periode")
    debut = date(annee, mois, 1)
    return debut, _next_month(debut) - timedelta(days=1), periode


def _next_month(d: date) -> date:
    return date(d.year + (d.month // 12), d.month % 12 + 1, 1)


def _inv_dict(inv) -> dict:
    total = dec(getattr(inv, "total", 0))
    paid = dec(getattr(inv, "total_paid", 0))
    return {
        "id": str(getattr(inv, "id", "")),
        "invoice_number": getattr(inv, "invoice_number", None),
        "invoice_prefix": getattr(inv, "invoice_prefix", None),
        "status": getattr(inv, "status", None),
        "customer_name": getattr(inv, "customer_name", None),
        "customer_email": getattr(inv, "customer_email", None),
        "issue_date": getattr(inv, "issue_date", None),
        "due_date": getattr(inv, "due_date", None),
        "subtotal": dec(getattr(inv, "subtotal", 0)),
        "tax_amount": dec(getattr(inv, "tax_amount", 0)),
        "total": total,
        "total_paid": paid,
        "reste_a_payer": total - paid,
        "currency": getattr(inv, "currency", "EUR"),
        "notes": getattr(inv, "notes", None),
        "organization_id": str(getattr(inv, "organization_id", "")),
    }


def _tx_dict(tx, account=None, chart=None, category=None) -> dict:
    chart_number = getattr(chart, "account_number", None) if chart else None
    return {
        "id": str(getattr(tx, "id", "")),
        "transaction_date": getattr(tx, "transaction_date", None),
        "amount": dec(getattr(tx, "amount", 0)),
        "direction": getattr(tx, "direction", None),
        "label": getattr(tx, "label", None) or getattr(tx, "description", None),
        "description": getattr(tx, "description", None),
        "reference": getattr(tx, "reference", None),
        "counterparty": getattr(tx, "counterparty", None),
        "category_id": str(getattr(tx, "category_id", "") or ""),
        "category_name": getattr(category, "name", None) if category else None,
        "category_code": getattr(category, "code", None) if category else None,
        "account_name": getattr(account, "name", None) if account else None,
        "account_number": chart_number or (getattr(account, "account_number", None) if account else None) or "512000",
        "status": getattr(tx, "status", None),
    }


async def _fetch_invoices(db, org_id, warnings, *, statuses=None, start=None, end=None,
                          date_col="issue_date", limit=5000):
    col = Invoice.issue_date if date_col == "issue_date" else Invoice.due_date
    query = select(Invoice).where(Invoice.deleted_at.is_(None))
    query = _apply_org(query, Invoice.organization_id, org_id)
    if statuses:
        query = query.where(Invoice.status.in_(statuses))
    if start is not None:
        query = query.where(col >= start)
    if end is not None:
        query = query.where(col <= end)
    query = query.order_by(col.asc()).limit(limit)
    rows = await _safe_scalars(db, query, warnings, "factures")
    return [_inv_dict(r) for r in rows]


async def _fetch_transactions(db, org_id, warnings, *, start=None, end=None,
                              direction=None, limit=5000):
    query = (
        select(Transaction, Account, ChartOfAccount, TransactionCategory)
        .outerjoin(Account, Transaction.account_id == Account.id)
        .outerjoin(ChartOfAccount, Account.chart_account_id == ChartOfAccount.id)
        .outerjoin(TransactionCategory, Transaction.category_id == TransactionCategory.id)
        .where(Transaction.deleted_at.is_(None))
    )
    query = _apply_org(query, Transaction.organization_id, org_id)
    if start is not None:
        query = query.where(Transaction.transaction_date >= start)
    if end is not None:
        query = query.where(Transaction.transaction_date <= end)
    if direction:
        query = query.where(Transaction.direction == direction)
    query = query.order_by(Transaction.transaction_date.asc()).limit(limit)
    try:
        result = await db.execute(query)
        rows = result.all()
        return [_tx_dict(tx, acc, chart, cat) for tx, acc, chart, cat in rows]
    except SQLAlchemyError as exc:
        warnings.append(f"transactions: base indisponible ({type(exc).__name__})")
        try:
            await db.rollback()
        except Exception:
            pass
        return []


async def _fetch_accounts(db, org_id, warnings):
    query = select(Account).where(Account.deleted_at.is_(None), Account.is_active.is_(True))
    query = _apply_org(query, Account.organization_id, org_id)
    return await _safe_scalars(db, query, warnings, "comptes")


async def _solde_global(db, org_id, warnings) -> Decimal:
    accounts = await _fetch_accounts(db, org_id, warnings)
    return sum((dec(getattr(a, "current_balance", 0)) for a in accounts), Decimal("0"))


async def _fetch_recurrents(db, org_id, warnings, *, active_only=False):
    query = select(RecurringExpense)
    query = _apply_org(query, RecurringExpense.organization_id, org_id)
    if active_only:
        query = query.where(RecurringExpense.is_active.is_(True))
    query = query.order_by(RecurringExpense.next_run_date.asc())
    return await _safe_scalars(db, query, warnings, "operations recurrentes")


def _rec_dict(rec) -> dict:
    return {
        "id": str(getattr(rec, "id", "")),
        "name": getattr(rec, "name", None),
        "amount": float(dec(getattr(rec, "amount", 0))),
        "currency": getattr(rec, "currency", "EUR"),
        "frequency": getattr(rec, "frequency", None),
        "interval_count": getattr(rec, "interval_count", 1),
        "next_run_date": str(getattr(rec, "next_run_date", "") or ""),
        "end_date": str(getattr(rec, "end_date", "") or "") or None,
        "max_occurrences": getattr(rec, "max_occurrences", None),
        "occurrence_count": getattr(rec, "occurrence_count", 0),
        "is_active": bool(getattr(rec, "is_active", True)),
        "auto_book": bool(getattr(rec, "auto_book", False)),
        "counterparty": getattr(rec, "counterparty", None),
        "account_id": str(getattr(rec, "account_id", "") or "") or None,
        "category_id": str(getattr(rec, "category_id", "") or "") or None,
    }


def _reste(inv: dict) -> Decimal:
    return dec(inv.get("total")) - dec(inv.get("total_paid"))


def _mois_courant():
    today = date.today()
    debut = date(today.year, today.month, 1)
    return debut, _next_month(debut) - timedelta(days=1)


# ------------------------------------------------------------------ FEC (4.4)

@router.get("/fec")
async def get_fec(
    exercice: int = Query(..., ge=1900, le=2100, description="Annee d'exercice (AAAA)"),
    organization_id: Optional[UUID] = Query(None),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_session),
):
    """Fichier FEC texte (;) de l'exercice, en piece jointe.

    Source prioritaire: transactions de l'exercice (ecritures BQ
    equilibrees reconstruites). Repli si aucune transaction: factures
    de l'exercice (ecritures VE). Les ecritures desequilibrees sont
    exclues et signalees dans les warnings du builder (header HTTP).
    """
    org_id = _org_id(current_user, organization_id)
    warnings: list[str] = []
    debut, fin = date(exercice, 1, 1), date(exercice, 12, 31)
    transactions = await _fetch_transactions(db, org_id, warnings, start=debut, end=fin)
    lignes, build_warnings = build_fec_lines_from_transactions(transactions)
    source = "transactions"
    if not lignes:
        invoices = await _fetch_invoices(db, org_id, warnings, start=debut, end=fin)
        lignes, inv_warnings = build_fec_lines_from_invoices(invoices)
        build_warnings = inv_warnings
        source = "factures (repli)"
    desequilibres = validate_fec_balance(lignes)
    if desequilibres:
        build_warnings.append(f"Ecritures desequilibrees exclues du controle: {', '.join(desequilibres[:10])}")
    contenu = format_fec(lignes)
    headers = {
        "Content-Disposition": f'attachment; filename="FEC_{exercice}.txt"',
        "X-FEC-Source": source,
        "X-FEC-Ecritures": str(len({l["EcritureNum"] for l in lignes})),
        "X-FEC-Lignes": str(len(lignes)),
    }
    if build_warnings:
        headers["X-FEC-Warnings"] = "; ".join(build_warnings)[:900]
    if warnings:
        headers["X-Roadmap-Warnings"] = "; ".join(warnings)[:500]
    return Response(content=contenu, media_type="text/plain; charset=utf-8", headers=headers)


# ------------------------------------------------------------------ TVA (4.1)

@router.get("/tva/rates")
async def get_tva_rates(current_user: User = Depends(get_current_user)):
    """Taux de TVA officiels FR (20 / 10 / 5.5 / 2.1 / exonere)."""
    return {"taux": TVA_RATES_FR, "source": "Taux officiels francais en vigueur"}


@router.get("/tva/ca3")
async def get_tva_ca3(
    periode: Optional[str] = Query(None, description="Periode AAAA-MM (defaut: mois courant)"),
    taux_deductible_defaut: float = Query(20.0, ge=0, le=100, description="Taux suppose TTC pour la TVA deductible estimee"),
    organization_id: Optional[UUID] = Query(None),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_session),
):
    """Declaration CA3 simplifiee de la periode.

    TVA collectee: factures de la periode (hors brouillon/annulee),
    taux infere par facture. TVA deductible: estimee depuis les
    transactions depense de la periode (montants supposes TTC).
    """
    debut, fin, label = _parse_periode(periode)
    org_id = _org_id(current_user, organization_id)
    warnings: list[str] = []
    invoices = await _fetch_invoices(db, org_id, warnings, statuses=CA3_STATUSES, start=debut, end=fin)
    tx_depense = await _fetch_transactions(db, org_id, warnings, start=debut, end=fin, direction="debit")
    deductible = estimate_deductible_vat(tx_depense, taux_deductible_defaut)
    resultat = compute_ca3(invoices, deductible, periode=label)
    resultat["nb_factures"] = len(invoices)
    if warnings:
        resultat["warnings"] = warnings
    return resultat


# ------------------------------------------------------- Tresorerie / cashflow (3.1/3.3)

@router.get("/tresorerie")
async def get_tresorerie(
    organization_id: Optional[UUID] = Query(None),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_session),
):
    """Dashboard tresorerie 360 simplifie: solde, flux du mois, top
    debiteurs/creanciers, BFR simplifie."""
    org_id = _org_id(current_user, organization_id)
    warnings: list[str] = []
    today = date.today()
    debut_mois, fin_mois = _mois_courant()

    accounts = await _fetch_accounts(db, org_id, warnings)
    solde = sum((dec(getattr(a, "current_balance", 0)) for a in accounts), Decimal("0"))

    tx_mois = await _fetch_transactions(db, org_id, warnings, start=debut_mois, end=fin_mois)
    flux_entrant = sum((abs(dec(t["amount"])) for t in tx_mois if t["direction"] == "credit"), Decimal("0"))
    flux_sortant = sum((abs(dec(t["amount"])) for t in tx_mois if t["direction"] == "debit"), Decimal("0"))

    invoices_ouvertes = await _fetch_invoices(db, org_id, warnings, statuses=OPEN_INVOICE_STATUSES)
    par_client: dict[str, dict] = {}
    for inv in invoices_ouvertes:
        reste = _reste(inv)
        if reste <= 0:
            continue
        cle = inv.get("customer_name") or "Client inconnu"
        agg = par_client.setdefault(cle, {"client": cle, "reste_total": Decimal("0"), "nb_factures": 0, "plus_an_cienne_echeance": None})
        agg["reste_total"] += reste
        agg["nb_factures"] += 1
        if inv.get("due_date") and (agg["plus_an_cienne_echeance"] is None or inv["due_date"] < agg["plus_an_cienne_echeance"]):
            agg["plus_an_cienne_echeance"] = inv["due_date"]
    top_debiteurs = sorted(par_client.values(), key=lambda a: a["reste_total"], reverse=True)[:5]
    for agg in top_debiteurs:
        agg["reste_total"] = float(agg["reste_total"])
        agg["plus_an_cienne_echeance"] = str(agg["plus_an_cienne_echeance"] or "") or None

    tx_90j = await _fetch_transactions(db, org_id, warnings, start=today - timedelta(days=90), end=today, direction="debit")
    par_fournisseur: dict[str, Decimal] = {}
    for t in tx_90j:
        cle = t.get("counterparty") or t.get("label") or "Sans libelle"
        par_fournisseur[cle] = par_fournisseur.get(cle, Decimal("0")) + abs(dec(t["amount"]))
    top_creanciers = [
        {"fournisseur": k, "montant_90j": float(v)}
        for k, v in sorted(par_fournisseur.items(), key=lambda kv: kv[1], reverse=True)[:5]
    ]

    creances = sum((_reste(i) for i in invoices_ouvertes if _reste(i) > 0), Decimal("0"))
    tx_30j_debit = [t for t in tx_90j if t.get("transaction_date") and t["transaction_date"] >= today - timedelta(days=30)]
    dettes_estimees = sum((abs(dec(t["amount"])) for t in tx_30j_debit), Decimal("0"))

    return {
        "solde_global": float(solde),
        "nb_comptes": len(accounts),
        "comptes": [
            {"id": str(getattr(a, "id", "")), "name": getattr(a, "name", None),
             "type": getattr(a, "account_type", None),
             "solde": float(dec(getattr(a, "current_balance", 0)))}
            for a in accounts
        ],
        "flux_mois": {
            "periode": debut_mois.strftime("%Y-%m"),
            "entrant": float(flux_entrant),
            "sortant": float(flux_sortant),
            "net": float(flux_entrant - flux_sortant),
        },
        "top_debiteurs": top_debiteurs,
        "top_creanciers": top_creanciers,
        "bfr": compute_bfr(float(creances), float(dettes_estimees)),
        "warnings": warnings,
    }


@router.get("/cashflow/projection")
async def get_cashflow_projection(
    jours: int = Query(90, ge=1, le=366, description="Horizon max en jours (30/60/90/365)"),
    organization_id: Optional[UUID] = Query(None),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_session),
):
    """Projection de tresorerie a 30/60/90/365j (bornes <= jours) et
    scenarios pessimiste (-20% encaissements) / realiste / optimiste (+20%)."""
    org_id = _org_id(current_user, organization_id)
    warnings: list[str] = []
    today = date.today()
    horizons = sorted({h for h in (30, 60, 90, 365) if h <= jours} | {jours})

    solde = await _solde_global(db, org_id, warnings)

    invoices_ouvertes = await _fetch_invoices(db, org_id, warnings, statuses=OPEN_INVOICE_STATUSES, date_col="due_date")
    factures = [
        {"due_date": i["due_date"], "reste": _reste(i), "invoice_number": i["invoice_number"]}
        for i in invoices_ouvertes if _reste(i) > 0
    ]

    recurrents_rows = await _fetch_recurrents(db, org_id, warnings, active_only=True)
    recurrents = [
        {"amount": dec(getattr(r, "amount", 0)), "frequency": getattr(r, "frequency", "monthly"),
         "interval_count": getattr(r, "interval_count", 1),
         "next_run_date": getattr(r, "next_run_date", None),
         "end_date": getattr(r, "end_date", None)}
        for r in recurrents_rows
    ]

    tx_hist = await _fetch_transactions(db, org_id, warnings, start=today - timedelta(days=90), end=today, direction="debit")
    total_hist = sum((abs(dec(t["amount"])) for t in tx_hist), Decimal("0"))
    moyenne_mensuelle = total_hist / Decimal("3") if tx_hist else Decimal("0")

    projection = project_cashflow(solde, factures, recurrents, moyenne_mensuelle, horizons=tuple(horizons), today=today)
    projection["alerte_negative"] = any(
        ligne["solde_projete"] < 0
        for scenario in ("pessimiste", "realiste", "optimiste")
        for ligne in projection.get(scenario, [])
    )
    projection["horizons"] = horizons
    projection["nb_factures_ouvertes"] = len(factures)
    projection["nb_recurrents_actifs"] = len(recurrents)
    if warnings:
        projection["warnings"] = warnings
    return projection


# ------------------------------------------------------------------ Budgets (3.2)

class BudgetEvalRequest(BaseModel):
    periode: Optional[str] = Field(default=None, description="AAAA-MM (defaut: mois courant)")
    budgets: dict[str, float] = Field(default_factory=dict, description="Categorie -> montant prevu")


@router.get("/budgets")
async def get_budgets(
    periode: Optional[str] = Query(None),
    organization_id: Optional[UUID] = Query(None),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_session),
):
    """Reel par categorie de la periode (transactions debit).

    Limite assumee: aucun modele Budget en base -> rien n'est persiste;
    utiliser POST /roadmap/budgets/evaluer pour comparer a des budgets
    fixes fournis par l'appelant (alertes 80/100/120%).
    """
    debut, fin, label = _parse_periode(periode)
    org_id = _org_id(current_user, organization_id)
    warnings: list[str] = []
    tx = await _fetch_transactions(db, org_id, warnings, start=debut, end=fin, direction="debit")
    reel: dict[str, Decimal] = {}
    for t in tx:
        cat = t.get("category_name") or "Sans categorie"
        reel[cat] = reel.get(cat, Decimal("0")) + abs(dec(t["amount"]))
    lignes = compare_budgets(reel, {})
    alertes = [l for l in lignes if l["alerte"] in ("vigilance", "depassement", "critique")]
    return {
        "periode": label,
        "lignes": lignes,
        "alertes": alertes,
        "note": "Aucun modele Budget en base: reel calcule, budgets non persistes. "
                "POST /budgets/evaluer pour une comparaison reel vs prevu.",
        "warnings": warnings,
    }


@router.post("/budgets/evaluer")
async def post_budgets_evaluer(
    data: BudgetEvalRequest,
    organization_id: Optional[UUID] = Query(None),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_session),
):
    """Compare le reel de la periode aux budgets fixes fournis (par categorie).

    Alertes: >=80% vigilance, >=100% depassement, >=120% critique.
    """
    debut, fin, label = _parse_periode(data.periode)
    org_id = _org_id(current_user, organization_id)
    warnings: list[str] = []
    tx = await _fetch_transactions(db, org_id, warnings, start=debut, end=fin, direction="debit")
    reel: dict[str, Decimal] = {}
    for t in tx:
        cat = t.get("category_name") or "Sans categorie"
        reel[cat] = reel.get(cat, Decimal("0")) + abs(dec(t["amount"]))
    budgets = {k: dec(v) for k, v in (data.budgets or {}).items()}
    lignes = compare_budgets(reel, budgets)
    return {
        "periode": label,
        "lignes": lignes,
        "alertes": [l for l in lignes if l["alerte"] in ("vigilance", "depassement", "critique")],
        "warnings": warnings,
    }


# ------------------------------------------------------- Recurrents (3.4)

class RecurringCreateRequest(BaseModel):
    name: str = Field(max_length=255)
    amount: float = Field(gt=0)
    frequency: str = Field(description="daily|weekly|biweekly|monthly|quarterly|yearly")
    interval_count: int = Field(default=1, ge=1)
    next_run_date: date
    end_date: Optional[date] = None
    max_occurrences: Optional[int] = None
    account_id: Optional[UUID] = None
    category_id: Optional[UUID] = None
    counterparty: Optional[str] = None
    is_active: bool = True
    auto_book: bool = False


@router.get("/recurring")
async def list_recurring(
    organization_id: Optional[UUID] = Query(None),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_session),
):
    """Liste des operations recurrentes (modele RecurringExpense)."""
    org_id = _org_id(current_user, organization_id)
    warnings: list[str] = []
    rows = await _fetch_recurrents(db, org_id, warnings)
    return {"recurrents": [_rec_dict(r) for r in rows], "nb": len(rows), "warnings": warnings}


@router.post("/recurring", status_code=status.HTTP_201_CREATED)
async def create_recurring(
    data: RecurringCreateRequest,
    organization_id: Optional[UUID] = Query(None),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_session),
):
    """Cree une operation recurrente. 400 si org inconnue ou frequence invalide."""
    if data.frequency not in FREQUENCIES:
        raise HTTPException(status_code=400, detail=f"frequency invalide: {data.frequency} (attendu: {', '.join(FREQUENCIES)})")
    org_id = _org_id(current_user, organization_id)
    if org_id is None:
        raise HTTPException(status_code=400, detail="Organisation introuvable:preciser organization_id (User sans organization_id)")
    rec = RecurringExpense(
        organization_id=org_id,
        account_id=data.account_id,
        category_id=data.category_id,
        name=data.name,
        amount=dec(data.amount),
        currency="EUR",
        frequency=data.frequency,
        interval_count=data.interval_count,
        next_run_date=data.next_run_date,
        end_date=data.end_date,
        max_occurrences=data.max_occurrences,
        occurrence_count=0,
        is_active=data.is_active,
        auto_book=data.auto_book,
        counterparty=data.counterparty,
        created_by=_user_id(current_user),
    )
    try:
        db.add(rec)
        await db.flush()
        await db.refresh(rec)
    except SQLAlchemyError as exc:
        raise HTTPException(status_code=503, detail=f"Base indisponible: {type(exc).__name__}") from exc
    return _rec_dict(rec)


@router.post("/recurring/{recurring_id}/generate", status_code=status.HTTP_201_CREATED)
async def generate_recurring(
    recurring_id: UUID,
    date_generation: Optional[date] = Query(None, description="Date de la transaction generee (defaut: next_run_date)"),
    organization_id: Optional[UUID] = Query(None),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_session),
):
    """Generation manuelle: cree la transaction (debit) correspondante,
    incremente occurrence_count et avance next_run_date.

    404 si recurrent inconnu, 400 si aucun compte disponible
    (recurrent.account_id nul et aucun compte actif dans l'org)."""
    org_id = _org_id(current_user, organization_id)
    query = select(RecurringExpense).where(RecurringExpense.id == recurring_id)
    query = _apply_org(query, RecurringExpense.organization_id, org_id)
    try:
        result = await db.execute(query)
        rec = result.scalar_one_or_none()
    except SQLAlchemyError as exc:
        raise HTTPException(status_code=503, detail=f"Base indisponible: {type(exc).__name__}") from exc
    if not rec:
        raise HTTPException(status_code=404, detail="Operation recurrente introuvable")

    account_id = getattr(rec, "account_id", None)
    if account_id is None:
        warnings_tmp: list[str] = []
        accounts = await _fetch_accounts(db, org_id, warnings_tmp)
        if not accounts:
            raise HTTPException(status_code=400, detail="Aucun compte actif pour generer la transaction: renseigner account_id sur le recurrent")
        account_id = accounts[0].id

    tx_date = date_generation or getattr(rec, "next_run_date", None) or date.today()
    tx = Transaction(
        organization_id=getattr(rec, "organization_id", org_id),
        account_id=account_id,
        category_id=getattr(rec, "category_id", None),
        counterparty=getattr(rec, "counterparty", None),
        reference=f"REC-{str(recurring_id)[:8]}".upper(),
        label=getattr(rec, "name", "Operation recurrente"),
        description=f"Generation recurrente {recurring_id}",
        amount=dec(getattr(rec, "amount", 0)),
        currency=getattr(rec, "currency", "EUR") or "EUR",
        direction="debit",
        transaction_date=tx_date,
        status="posted",
        source="manual",
        created_by=_user_id(current_user),
    )
    try:
        db.add(tx)
        rec.occurrence_count = int(getattr(rec, "occurrence_count", 0) or 0) + 1
        rec.next_run_date = add_interval(tx_date, str(getattr(rec, "frequency", "monthly")),
                                         int(getattr(rec, "interval_count", 1) or 1))
        await db.flush()
        await db.refresh(tx)
        await db.refresh(rec)
    except SQLAlchemyError as exc:
        raise HTTPException(status_code=503, detail=f"Base indisponible: {type(exc).__name__}") from exc
    return {
        "transaction": _tx_dict(tx),
        "recurring": _rec_dict(rec),
    }


# ------------------------------------------------------------------ Alertes (3.5/1.8)

@router.get("/alertes")
async def get_alertes(
    seuil_solde: float = Query(1000.0, ge=0, description="Seuil d'alerte solde bas (EUR)"),
    seuil_gros_debit: float = Query(5000.0, gt=0, description="Seuil gros debit (EUR, 30 derniers jours)"),
    organization_id: Optional[UUID] = Query(None),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_session),
):
    """Alertes tresorerie calculees a la volee (aucune table dediee):
    solde bas/negatif, facture echue >60j, gros debit, tresorerie
    negative projetee a 30j (scenario pessimiste)."""
    org_id = _org_id(current_user, organization_id)
    warnings: list[str] = []
    today = date.today()
    alertes: list[dict] = []

    solde = await _solde_global(db, org_id, warnings)
    if solde < 0:
        alertes.append({"type": "tresorerie_negative", "niveau": "critique",
                        "titre": "Tresorerie negative",
                        "message": f"Solde global de {float(solde):.2f} EUR"})
    elif solde < dec(seuil_solde):
        alertes.append({"type": "solde_bas", "niveau": "attention",
                        "titre": "Solde bas",
                        "message": f"Solde global de {float(solde):.2f} EUR inferieur au seuil de {seuil_solde:.2f} EUR"})

    invoices_ouvertes = await _fetch_invoices(db, org_id, warnings, statuses=OPEN_INVOICE_STATUSES, date_col="due_date")
    for inv in invoices_ouvertes:
        reste = _reste(inv)
        due = inv.get("due_date")
        if reste > 0 and due is not None and (today - due).days > 60:
            alertes.append({"type": "facture_echue_60j", "niveau": "critique",
                            "titre": "Facture echue depuis plus de 60 jours",
                            "message": f"Facture {inv.get('invoice_number')} ({inv.get('customer_name')}) "
                                       f"echue le {due} - reste du: {float(reste):.2f} EUR",
                            "invoice_id": inv["id"]})

    tx_30j = await _fetch_transactions(db, org_id, warnings, start=today - timedelta(days=30), end=today, direction="debit")
    for t in tx_30j:
        if abs(dec(t["amount"])) > dec(seuil_gros_debit):
            alertes.append({"type": "gros_debit", "niveau": "attention",
                            "titre": "Gros debit detecte",
                            "message": f"{t.get('label') or 'Transaction'}: {float(abs(dec(t['amount']))):.2f} EUR le {t.get('transaction_date')}",
                            "transaction_id": t["id"]})

    recurrents_rows = await _fetch_recurrents(db, org_id, warnings, active_only=True)
    recurrents = [
        {"amount": dec(getattr(r, "amount", 0)), "frequency": getattr(r, "frequency", "monthly"),
         "interval_count": getattr(r, "interval_count", 1),
         "next_run_date": getattr(r, "next_run_date", None),
         "end_date": getattr(r, "end_date", None)}
        for r in recurrents_rows
    ]
    projection = project_cashflow(
        solde,
        [{"due_date": i["due_date"], "reste": _reste(i)} for i in invoices_ouvertes if _reste(i) > 0],
        recurrents, Decimal("0"), horizons=(30,), today=today,
    )
    proj30 = projection["pessimiste"][0]["solde_projete"] if projection.get("pessimiste") else None
    if proj30 is not None and proj30 < 0:
        alertes.append({"type": "tresorerie_negative_projetee", "niveau": "critique",
                        "titre": "Tresorerie negative projetee a 30 jours",
                        "message": f"Solde projete (scenario pessimiste, 30j): {proj30:.2f} EUR"})

    return {"alertes": alertes, "nb": len(alertes), "seuils": {"solde": seuil_solde, "gros_debit": seuil_gros_debit},
            "warnings": warnings}


# ------------------------------------------------------------------ Catalogue (2.2)

@router.get("/produits")
async def get_produits(
    q: Optional[str] = Query(None, description="Filtre texte sur la description"),
    limit: int = Query(100, ge=1, le=500),
    organization_id: Optional[UUID] = Query(None),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_session),
):
    """Catalogue extrait des lignes de devis (QuoteItem).

    Limite assumee: aucun modele Product (pas de stock/prix multiples);
    les factures n'ont pas de lignes dans le schema actuel, la source
    est donc les devis uniquement.
    """
    org_id = _org_id(current_user, organization_id)
    warnings: list[str] = []
    query = (
        select(QuoteItem, Quote)
        .join(Quote, QuoteItem.quote_id == Quote.id)
        .where(Quote.deleted_at.is_(None))
        .order_by(QuoteItem.created_at.desc())
        .limit(5000)
    )
    query = _apply_org(query, Quote.organization_id, org_id)
    try:
        result = await db.execute(query)
        rows = result.all()
    except SQLAlchemyError as exc:
        warnings.append(f"catalogue: base indisponible ({type(exc).__name__})")
        try:
            await db.rollback()
        except Exception:
            pass
        rows = []

    par_description: dict[str, dict] = {}
    for item, _quote in rows:
        desc = (getattr(item, "description", None) or "").strip()
        if not desc:
            continue
        agg = par_description.setdefault(desc, {
            "description": desc, "occurrences": 0,
            "prix_total": Decimal("0"), "tva_total": Decimal("0"),
            "dernier_prix_ht": None, "unites": [],
        })
        agg["occurrences"] += 1
        agg["prix_total"] += dec(getattr(item, "unit_price", 0))
        agg["tva_total"] += dec(getattr(item, "tax_rate", 0))
        if agg["dernier_prix_ht"] is None:
            agg["dernier_prix_ht"] = dec(getattr(item, "unit_price", 0))

    produits = []
    for agg in par_description.values():
        n = agg["occurrences"] or 1
        produits.append({
            "description": agg["description"],
            "occurrences": n,
            "prix_moyen_ht": float(agg["prix_total"] / n),
            "dernier_prix_ht": float(agg["dernier_prix_ht"] or 0),
            "taux_tva_moyen": float(agg["tva_total"] / n),
        })
    if q:
        qn = q.lower()
        produits = [p for p in produits if qn in p["description"].lower()]
    produits.sort(key=lambda p: p["occurrences"], reverse=True)
    return {
        "produits": produits[:limit],
        "nb": min(len(produits), limit),
        "source": "Lignes de devis (QuoteItem) - aucun modele Product en base",
        "warnings": warnings,
    }


# ------------------------------------------------------------------ Avoirs (2.4)

class AvoirRequest(BaseModel):
    motif: Optional[str] = Field(default=None, max_length=500)
    montant_ht: Optional[float] = Field(default=None, gt=0, description="Montant HT a avoir (defaut: totalite de la facture)")
    taux_tva: Optional[float] = Field(default=None, ge=0, le=100, description="Taux TVA % (defaut: taux infere de la facture d'origine)")


@router.post("/invoices/{invoice_id}/avoir", status_code=status.HTTP_201_CREATED)
async def create_avoir(
    invoice_id: UUID,
    data: AvoirRequest,
    organization_id: Optional[UUID] = Query(None),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_session),
):
    """Cree un avoir (facture negative AV- liee a la facture d'origine).

    Le modele Invoice n'a ni lien parent ni champ motif dedie: le lien
    et le motif sont portes par notes + le numero AV-YYYYMMDD-XXXX.
    TVA recalculee au taux de l'origine (ou taux_tva fourni).
    Montant negatif: subtotal/tax_amount/total signes -, statut draft.
    """
    org_id = _org_id(current_user, organization_id)
    query = select(Invoice).where(Invoice.id == invoice_id, Invoice.deleted_at.is_(None))
    query = _apply_org(query, Invoice.organization_id, org_id)
    try:
        result = await db.execute(query)
        orig = result.scalar_one_or_none()
    except SQLAlchemyError as exc:
        raise HTTPException(status_code=503, detail=f"Base indisponible: {type(exc).__name__}") from exc
    if not orig:
        raise HTTPException(status_code=404, detail="Facture introuvable")

    taux = dec(data.taux_tva) if data.taux_tva is not None else dec(
        nearest_vat_rate(orig.tax_amount, abs(dec(orig.subtotal))))
    ht = dec(data.montant_ht) if data.montant_ht is not None else abs(dec(orig.subtotal))
    if ht <= 0:
        raise HTTPException(status_code=400, detail="Montant HT a avoir invalide (facture d'origine a zero?)")
    tax = (ht * taux / Decimal("100")).quantize(Decimal("0.01"))
    total_avoir = -(ht + tax)

    # Numero unique AV-AAAA-MMJJ-XXXX (contrainte unique org+numero).
    org_avoir = getattr(orig, "organization_id", org_id)
    numero = None
    for _ in range(10):
        candidat = f"AV-{date.today():%Y%m%d}-{uuid4().hex[:4].upper()}"
        try:
            existe = await db.execute(
                select(Invoice.id).where(
                    Invoice.organization_id == org_avoir,
                    Invoice.invoice_number == candidat,
                )
            )
        except SQLAlchemyError as exc:
            raise HTTPException(status_code=503, detail=f"Base indisponible: {type(exc).__name__}") from exc
        if existe.scalar_one_or_none() is None:
            numero = candidat
            break
    if numero is None:
        raise HTTPException(status_code=503, detail="Impossible de generer un numero d'avoir unique")

    motif = data.motif or "Avoir commercial"
    avoir = Invoice(
        organization_id=org_avoir,
        invoice_number=numero,
        invoice_prefix="AV",
        status="draft",
        customer_name=orig.customer_name,
        customer_email=orig.customer_email,
        customer_address=orig.customer_address,
        customer_vat_number=orig.customer_vat_number,
        issue_date=date.today(),
        due_date=date.today(),
        subtotal=-ht,
        discount_amount=Decimal("0"),
        tax_amount=-tax,
        total=total_avoir,
        total_paid=Decimal("0"),
        currency=orig.currency or "EUR",
        notes=f"Avoir pour facture {orig.invoice_number}. Motif: {motif}",
        terms=orig.terms,
        created_by=_user_id(current_user),
    )
    try:
        db.add(avoir)
        await db.flush()
        await db.refresh(avoir)
    except SQLAlchemyError as exc:
        raise HTTPException(status_code=503, detail=f"Base indisponible: {type(exc).__name__}") from exc

    resultat = _inv_dict(avoir)
    resultat["reste_a_payer"] = float(_reste(resultat))
    for cle in ("subtotal", "tax_amount", "total", "total_paid"):
        resultat[cle] = float(dec(resultat[cle]))
    resultat["issue_date"] = str(resultat["issue_date"])
    resultat["due_date"] = str(resultat["due_date"])
    resultat["facture_origine_id"] = str(orig.id)
    resultat["facture_origine_number"] = orig.invoice_number
    resultat["taux_tva_applique"] = float(taux)
    resultat["motif"] = motif
    return resultat


# ------------------------------------------------------------------ Relances (2.7)

@router.get("/relances")
async def get_relances(
    taux_bce: float = Query(2.15, ge=0, le=100, description="Taux BCE de reference % (defaut 2.15)"),
    taux_legal: float = Query(3.71, ge=0, le=100, description="Taux legal % (defaut 3.71)"),
    organization_id: Optional[UUID] = Query(None),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_session),
):
    """Factures en retard: niveau de relance (1 poli J+7, 2 formel J+21,
    3 mise en demeure J+45) et penalites loi LME.

    Taux LME applicable = max(BCE + 10 pts, 3 x taux legal), parametres
    modifiables en query.
    """
    org_id = _org_id(current_user, organization_id)
    warnings: list[str] = []
    today = date.today()
    invoices = await _fetch_invoices(db, org_id, warnings, statuses=OPEN_INVOICE_STATUSES, date_col="due_date")

    relances = []
    for inv in invoices:
        reste = _reste(inv)
        due = inv.get("due_date")
        if reste <= 0 or due is None:
            continue
        jours = (today - due).days
        if jours <= 0:
            continue
        niveau, libelle = relance_level(jours)
        taux_applique, penalites = penalty_amount(reste, jours, taux_bce, taux_legal)
        relances.append({
            "invoice_id": inv["id"],
            "invoice_number": inv["invoice_number"],
            "customer_name": inv["customer_name"],
            "due_date": str(due),
            "jours_retard": jours,
            "niveau_relance": niveau,
            "libelle_relance": libelle,
            "reste_du": float(reste),
            "taux_penalite_applique": taux_applique,
            "penalites_estimees": float(penalites),
        })
    relances.sort(key=lambda r: r["jours_retard"], reverse=True)
    return {
        "relances": relances,
        "nb": len(relances),
        "total_reste_du": float(sum((dec(r["reste_du"]) for r in relances), Decimal("0"))),
        "nb_mises_en_demeure": sum(1 for r in relances if r["niveau_relance"] >= 3),
        "parametres": {"taux_bce": taux_bce, "taux_legal": taux_legal,
                       "taux_lme_applique": relances[0]["taux_penalite_applique"] if relances else max(taux_bce + 10.0, 3 * taux_legal)},
        "warnings": warnings,
    }


# ------------------------------------------------------------------ Categorisation PCG (5.3)

class CategoriserRequest(BaseModel):
    description: str = Field(max_length=500)
    montant: float = Field(default=0, description="Montant signe: negatif = depense (credit bancaire inverse)") 


@router.post("/categoriser")
async def post_categoriser(data: CategoriserRequest, current_user: User = Depends(get_current_user)):
    """Suggere un compte PCG par regles mots-cles FR + score de confiance.

    Convention de signe: montant negatif = depense, positif = recette.
    """
    return categoriser(data.description, data.montant)


@router.get("/pcg")
async def get_pcg(
    classe: Optional[str] = Query(None, description="Classe 0-9 (defaut: toutes)"),
    current_user: User = Depends(get_current_user),
):
    """Plan comptable PCG: 10 classes, comptes courants pre-charges."""
    if classe is not None and classe not in PCG_PLAN:
        raise HTTPException(status_code=400, detail=f"Classe PCG invalide: {classe} (attendu 0-9)")
    classes = []
    for num, infos in sorted(PCG_PLAN.items()):
        if classe is not None and num != classe:
            continue
        classes.append({
            "classe": num,
            "label": infos["label"],
            "comptes": [{"numero": c, "libelle": l} for c, l in infos["comptes"]],
        })
    return {"classes": classes, "nb_classes": len(classes)}


# ------------------------------------------------------- Anomalies / insights (5.4/5.6)

@router.get("/anomalies")
async def get_anomalies(
    organization_id: Optional[UUID] = Query(None),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_session),
):
    """Transactions > 3x la moyenne de leur categorie (>=3 lignes)."""
    org_id = _org_id(current_user, organization_id)
    warnings: list[str] = []
    tx = await _fetch_transactions(db, org_id, warnings, limit=5000)
    anomalies = detect_anomalies(tx)
    return {"anomalies": anomalies, "nb": len(anomalies), "warnings": warnings}


@router.get("/insights")
async def get_insights(
    organization_id: Optional[UUID] = Query(None),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_session),
):
    """Cartes insights: BFR, retards clients, top depenses, solde, TVA du mois."""
    org_id = _org_id(current_user, organization_id)
    warnings: list[str] = []
    today = date.today()
    debut_mois, fin_mois = _mois_courant()

    solde = await _solde_global(db, org_id, warnings)

    invoices_ouvertes = await _fetch_invoices(db, org_id, warnings, statuses=OPEN_INVOICE_STATUSES, date_col="due_date")
    creances = sum((_reste(i) for i in invoices_ouvertes if _reste(i) > 0), Decimal("0"))
    retards = [
        i for i in invoices_ouvertes
        if _reste(i) > 0 and i.get("due_date") is not None and i["due_date"] < today
    ]

    tx_mois_debit = await _fetch_transactions(db, org_id, warnings, start=debut_mois, end=fin_mois, direction="debit")
    dettes_30j = sum((abs(dec(t["amount"])) for t in tx_mois_debit), Decimal("0"))
    par_cat: dict[str, Decimal] = {}
    for t in tx_mois_debit:
        cat = t.get("category_name") or "Sans categorie"
        par_cat[cat] = par_cat.get(cat, Decimal("0")) + abs(dec(t["amount"]))
    top_depenses = [
        {"categorie": k, "montant": float(v)}
        for k, v in sorted(par_cat.items(), key=lambda kv: kv[1], reverse=True)[:5]
    ]

    factures_mois = await _fetch_invoices(db, org_id, warnings, statuses=CA3_STATUSES, start=debut_mois, end=fin_mois)
    deductible = estimate_deductible_vat(tx_mois_debit, 20.0)
    ca3 = compute_ca3(factures_mois, deductible, periode=debut_mois.strftime("%Y-%m"))

    return {
        "cartes": {
            "solde_global": float(solde),
            "bfr": compute_bfr(float(creances), float(dettes_30j)),
            "retards_clients": {
                "nb_factures": len(retards),
                "montant_du": float(sum((_reste(i) for i in retards), Decimal("0"))),
            },
            "top_depenses_mois": top_depenses,
            "factures_ouvertes": {
                "nb": sum(1 for i in invoices_ouvertes if _reste(i) > 0),
                "montant": float(creances),
            },
            "tva_a_payer_mois": ca3["tva_a_payer"],
        },
        "warnings": warnings,
    }
