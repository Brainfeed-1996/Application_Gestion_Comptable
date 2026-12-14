"""Routes bilan manquantes tranche 9 : items, catégories, export CSV.

Helpers purs (mapping catégories asset/liability -> actif/passif,
payload de groupes, CSV) + service mocké pour create/update item.
"""

from __future__ import annotations

from datetime import UTC, datetime
from decimal import Decimal
from types import SimpleNamespace
from unittest.mock import AsyncMock, MagicMock
from uuid import uuid4

import pytest

from app.core.exceptions import NotFoundException, ValidationException
from app.services.balance_sheet_service import (
    BalanceSheetTemplateService,
    build_categories_payload,
    build_draft_csv,
    normalize_bilan_category,
)

NOW = datetime.now(UTC)


def _item(category="asset", code="512", name="Banque", amount="100"):
    return SimpleNamespace(
        id=uuid4(),
        draft_id=uuid4(),
        category=category,
        account_code=code,
        account_name=name,
        amount=Decimal(amount),
        is_calculated=False,
    )


def test_normalize_category_aliases():
    assert normalize_bilan_category("asset") == "actif"
    assert normalize_bilan_category("ACTIF") == "actif"
    assert normalize_bilan_category("liability") == "passif"
    assert normalize_bilan_category("equity") == "capitaux_propres"
    assert normalize_bilan_category("capitaux_propres") == "capitaux_propres"
    assert normalize_bilan_category("") == "actif"
    assert normalize_bilan_category(None) == "actif"


def test_build_categories_payload_groups_and_totals():
    draft_id = uuid4()
    items = [
        _item("asset", "512", "Banque", "100"),
        _item("actif", "411", "Clients", "50.5"),
        _item("liability", "401", "Fournisseurs", "30"),
    ]
    payload = build_categories_payload(draft_id, items)
    assert payload["draft_id"] == draft_id
    groups = {g["category"]: g for g in payload["groups"]}
    assert groups["actif"]["total"] == Decimal("150.5")
    assert len(groups["actif"]["accounts"]) == 2
    assert groups["passif"]["total"] == Decimal("30")
    assert groups["capitaux_propres"]["accounts"] == []


def test_build_categories_payload_tolerates_garbage():
    payload = build_categories_payload(uuid4(), None)
    assert payload["groups"]
    payload2 = build_categories_payload(uuid4(), "not-a-list")
    assert all(g["accounts"] == [] for g in payload2["groups"])


def test_build_draft_csv_contains_rows_and_totals():
    draft = SimpleNamespace(name="Bilan 2026", fiscal_year=2026)
    items = [_item("asset", "512", "Banque", "100"), _item("liability", "401", "Fourn.", "40")]
    csv_text = build_draft_csv(draft, items)
    assert "Bilan;Bilan 2026" in csv_text
    assert "512;Banque;100" in csv_text
    assert "Total Actif" in csv_text


def _service_returning_draft(draft):
    service = BalanceSheetTemplateService(db=AsyncMock(), org_id=uuid4())
    service.get_draft = AsyncMock(return_value=draft)
    return service


async def test_create_item_persists_and_validates():
    draft = SimpleNamespace(id=uuid4(), items=[])
    service = _service_returning_draft(draft)
    service.db.add = MagicMock()
    service.db.flush = AsyncMock()
    service.db.refresh = AsyncMock()
    item = await service.create_item(
        draft.id, {"category": "actif", "account_code": "512", "account_name": "Banque", "amount": 42}
    )
    assert item.account_code == "512"
    assert item.category == "actif"
    with pytest.raises(ValidationException):
        await service.create_item(draft.id, {"category": "actif", "account_code": "", "account_name": ""})


async def test_update_item_changes_fields_and_missing_404():
    item = _item()
    draft = SimpleNamespace(id=uuid4(), items=[item])
    service = _service_returning_draft(draft)
    service.db.flush = AsyncMock()
    service.db.refresh = AsyncMock()
    updated = await service.update_item(draft.id, item.id, {"amount": 999, "account_name": "Nouveau"})
    assert updated.amount == Decimal("999")
    assert updated.account_name == "Nouveau"
    with pytest.raises(NotFoundException):
        await service.update_item(draft.id, uuid4(), {"amount": 1})


async def test_add_account_without_code_rejected_then_groups():
    item = _item("asset")
    draft = SimpleNamespace(id=uuid4(), items=[item])
    service = _service_returning_draft(draft)
    service.db.add = MagicMock()
    service.db.flush = AsyncMock()
    service.db.refresh = AsyncMock()
    with pytest.raises(ValidationException):
        await service.add_account_to_category(draft.id, "actif", {"account_name": "Sans code"})
    payload = await service.add_account_to_category(
        draft.id, "passif", {"account_code": "401", "account_name": "Fournisseurs", "amount": 10}
    )
    assert payload["draft_id"] == draft.id
    assert {g["category"] for g in payload["groups"]} >= {"actif", "passif"}
