from __future__ import annotations

from datetime import UTC, date, datetime
from decimal import Decimal
from types import SimpleNamespace
from unittest.mock import AsyncMock, MagicMock
from uuid import uuid4

import pytest
from fastapi import FastAPI
from fastapi.testclient import TestClient

from app.api.v1.endpoints import clients as clients_endpoint
from app.core.security import get_current_user
from app.database import get_session
from app.models.client import Client
from app.models.invoice import Invoice


def _result_scalar(value):
    r = MagicMock()
    r.scalar_one_or_none.return_value = value
    r.one.return_value = value
    return r


def _row(**kw):
    return SimpleNamespace(**kw)


def _db(*results):
    db = AsyncMock()
    db.execute = AsyncMock(side_effect=list(results))
    return db


def _user(org_id):
    return SimpleNamespace(id=uuid4(), organization_id=org_id)


@pytest.mark.asyncio
async def test_client_stats_full():
    org_id = uuid4()
    user = _user(org_id)
    client = Client(id=uuid4(), organization_id=org_id, name="  Acme  ")
    [
        Invoice(id=uuid4(), organization_id=org_id, customer_name="acme", status="paid",
                issue_date=date(2026, 1, 1), due_date=date(2026, 1, 31),
                subtotal=Decimal("100"), total=Decimal("120"), total_paid=Decimal("120"),
                paid_at=datetime(2026, 1, 11, tzinfo=UTC)),
        Invoice(id=uuid4(), organization_id=org_id, customer_name="ACME", status="sent",
                issue_date=date(2026, 2, 1), due_date=date(2020, 1, 1),
                subtotal=Decimal("50"), total=Decimal("60"), total_paid=Decimal("0")),
        Invoice(id=uuid4(), organization_id=org_id, customer_name="Acme ", status="sent",
                issue_date=date(2026, 3, 1), due_date=date(2026, 12, 31),
                subtotal=Decimal("10"), total=Decimal("12"), total_paid=Decimal("0")),
        Invoice(id=uuid4(), organization_id=org_id, customer_name="Acme", status="draft",
                issue_date=date(2026, 4, 1), due_date=date(2026, 4, 30),
                subtotal=Decimal("5"), total=Decimal("6"), total_paid=Decimal("0")),
        Invoice(id=uuid4(), organization_id=org_id, customer_name="Acme", status="cancelled",
                issue_date=date(2026, 5, 1), due_date=date(2026, 5, 31),
                subtotal=Decimal("7"), total=Decimal("8"), total_paid=Decimal("0")),
    ]
    db = _db(_result_scalar(client), _result_scalar(_row(
        invoices_count=3, total_ht=Decimal("160"), total_ttc=Decimal("192"),
        paid_amount=Decimal("120"), outstanding_amount=Decimal("72"),
        overdue_count=1, overdue_amount=Decimal("60"),
        average_payment_days=Decimal("10"), last_invoice_date=date(2026, 3, 1),
    )))
    res = await clients_endpoint.get_client_stats(client_id=client.id, current_user=user, db=db)
    assert res["invoices_count"] == 3
    assert res["total_ht"] == 160.0
    assert res["total_ttc"] == 192.0
    assert res["paid_amount"] == 120.0
    assert res["outstanding_amount"] == 72.0
    assert res["overdue_count"] == 1
    assert res["overdue_amount"] == 60.0
    assert res["average_payment_days"] == 10.0
    assert res["last_invoice_date"] == "2026-03-01"
    assert res["client_name"] == "  Acme  "


@pytest.mark.asyncio
async def test_client_stats_empty():
    org_id = uuid4()
    user = _user(org_id)
    client = Client(id=uuid4(), organization_id=org_id, name="Nobody")
    db = _db(_result_scalar(client), _result_scalar(_row(
        invoices_count=0, total_ht=Decimal("0"), total_ttc=Decimal("0"),
        paid_amount=Decimal("0"), outstanding_amount=Decimal("0"),
        overdue_count=0, overdue_amount=Decimal("0"),
        average_payment_days=None, last_invoice_date=None,
    )))
    res = await clients_endpoint.get_client_stats(client_id=client.id, current_user=user, db=db)
    assert res["invoices_count"] == 0
    assert res["total_ht"] == 0.0
    assert res["average_payment_days"] is None
    assert res["last_invoice_date"] is None


@pytest.mark.asyncio
async def test_client_stats_404():
    org_id = uuid4()
    user = _user(org_id)
    db = _db(_result_scalar(None))
    with pytest.raises(Exception) as exc:
        await clients_endpoint.get_client_stats(client_id=uuid4(), current_user=user, db=db)
    assert "404" in str(exc.value.status_code) or getattr(exc.value, "status_code", None) == 404


def test_list_clients_limit_200_accepted():
    result = MagicMock()
    result.scalars.return_value.all.return_value = []
    db = AsyncMock()
    db.execute = AsyncMock(return_value=result)
    user = _user(uuid4())

    async def _override_current_user():
        return user

    async def _override_get_session():
        yield db

    app = FastAPI()
    app.include_router(clients_endpoint.router)
    app.dependency_overrides[get_current_user] = _override_current_user
    app.dependency_overrides[get_session] = _override_get_session
    client = TestClient(app, raise_server_exceptions=False)

    response = client.get("/clients/?page=1&limit=200")
    assert response.status_code == 200
    assert response.json() == []
    assert client.get("/clients/?page=1&limit=1000").status_code == 200
    assert client.get("/clients/?page=1&limit=1001").status_code == 422
    assert client.get("/clients/?page=1&limit=0").status_code == 422
