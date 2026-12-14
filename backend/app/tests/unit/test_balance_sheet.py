"""Unit tests for the balance sheet (bilan) modules.

Minimal smoke tests: the main model and service classes exist, are
importable, and expose their expected tables / category constants.
No database access is required.
"""

from __future__ import annotations

import json
from datetime import UTC, datetime
from decimal import Decimal
from uuid import uuid4

from pydantic import TypeAdapter

from app.api.v1.endpoints.balance_sheet import router as balance_sheet_router
from app.models.balance_sheet import (
    BalanceSheetDraft,
    BalanceSheetItem,
    BalanceSheetTemplate,
)
from app.schemas.balance_sheet import (
    BalanceSheetDraftListResponse,
    BalanceSheetDraftResponse,
    BalanceSheetTemplateResponse,
)
from app.services.balance_sheet_service import (
    BalanceSheetCalculationService,
    BalanceSheetTemplateService,
)


class TestBalanceSheetModelsExist:
    def test_template_model(self):
        assert BalanceSheetTemplate.__tablename__ == "balance_sheet_templates"

    def test_draft_model(self):
        assert BalanceSheetDraft.__tablename__ == "balance_sheet_drafts"

    def test_item_model(self):
        assert BalanceSheetItem.__tablename__ == "balance_sheet_items"


class TestBalanceSheetServicesExist:
    def test_calculation_service_instantiates(self):
        org_id = uuid4()
        service = BalanceSheetCalculationService(db=None, org_id=org_id)
        assert service.org_id == org_id
        assert service.ACTIF_CATEGORIES
        assert service.PASSIF_CATEGORIES
        assert service.EQUITE_CATEGORIES

    def test_template_service_instantiates(self):
        org_id = uuid4()
        service = BalanceSheetTemplateService(db=None, org_id=org_id)
        assert service.org_id == org_id
        assert service.DEFAULT_PCG_STRUCTURE


def _make_draft() -> BalanceSheetDraft:
    """Transient (detached) draft ORM instance, as returned by the service."""
    now = datetime.now(UTC)
    draft = BalanceSheetDraft(
        id=uuid4(),
        organization_id=uuid4(),
        template_id=None,
        name="Bilan 2026",
        # The ORM column is String(4): values read back from DB may be str.
        fiscal_year="2026",
        status="draft",
        data={"quick": {"tresorerie": 100}},
        calculated_totals=None,
        finalized_at=None,
        deleted_at=None,
        created_at=now,
        updated_at=now,
    )
    draft.items = [
        BalanceSheetItem(
            id=uuid4(),
            draft_id=draft.id,
            category="asset",
            account_code="512",
            account_name="Banque",
            amount=Decimal("100.00"),
            is_calculated=False,
        )
    ]
    return draft


class TestDraftSerialization:
    """Regression tests for the 500 on GET /balance-sheet/drafts.

    The list endpoint used ``response_model=dict`` while the service
    returned raw ``BalanceSheetDraft`` ORM objects, which Pydantic
    cannot serialize (PydanticSerializationError as soon as one draft
    exists). Single-draft endpoints additionally failed because the
    ``items`` relationship was never eager-loaded (MissingGreenlet on
    lazy load during synchronous response validation).
    """

    def test_draft_response_serializes_orm_instance(self):
        draft = _make_draft()
        response = BalanceSheetDraftResponse.model_validate(draft)
        payload = json.loads(response.model_dump_json())
        assert payload["id"] == str(draft.id)
        assert payload["organization_id"] == str(draft.organization_id)
        assert payload["name"] == "Bilan 2026"
        assert payload["fiscal_year"] == 2026
        assert payload["status"] == "draft"
        assert payload["items"][0]["account_code"] == "512"
        assert float(payload["items"][0]["amount"]) == 100.0

    def test_draft_list_envelope_serializes_orm_drafts(self):
        draft = _make_draft()
        envelope = {"data": [draft], "page": 1, "limit": 20, "total": 1}
        response = BalanceSheetDraftListResponse.model_validate(envelope)
        payload = json.loads(response.model_dump_json())
        assert set(payload) == {"data", "page", "limit", "total"}
        assert payload["page"] == 1
        assert payload["limit"] == 20
        assert payload["total"] == 1
        assert payload["data"][0]["name"] == "Bilan 2026"
        assert payload["data"][0]["items"][0]["account_name"] == "Banque"

    def test_draft_list_fastapi_serialize_flow(self):
        # Mirrors FastAPI serialize_response: validate_python first
        # (from_attributes converts ORM -> schema), then dump_json.
        draft = _make_draft()
        envelope = {"data": [draft], "page": 1, "limit": 20, "total": 1}
        adapter = TypeAdapter(BalanceSheetDraftListResponse)
        validated = adapter.validate_python(envelope)
        raw = adapter.dump_json(validated)
        payload = json.loads(raw)
        assert payload["data"][0]["id"] == str(draft.id)
        assert payload["total"] == 1

    def test_template_response_serializes_orm_instance(self):
        now = datetime.now(UTC)
        template = BalanceSheetTemplate(
            id=uuid4(),
            organization_id=uuid4(),
            name="Bilan standard SARL",
            description=None,
            business_type="SARL",
            is_default=True,
            is_active=True,
            structure={"assets": {}, "liabilities": {}},
            created_at=now,
            updated_at=now,
        )
        response = BalanceSheetTemplateResponse.model_validate(template)
        payload = json.loads(response.model_dump_json())
        assert payload["name"] == "Bilan standard SARL"
        assert payload["is_default"] is True
        assert payload["structure"] == {"assets": {}, "liabilities": {}}

    def test_drafts_routes_use_typed_response_models(self):
        routes = {
            (route.path, method): route.response_model
            for route in balance_sheet_router.routes
            for method in getattr(route, "methods", set())
        }
        assert routes[("/balance-sheet/drafts", "GET")] is BalanceSheetDraftListResponse
        assert routes[("/balance-sheet/drafts/{draft_id}", "GET")] is BalanceSheetDraftResponse
        assert routes[("/balance-sheet/drafts", "POST")] is BalanceSheetDraftResponse
