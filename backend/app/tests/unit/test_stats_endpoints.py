"""Tests pour les endpoints stats."""

from __future__ import annotations

from datetime import date
from decimal import Decimal
from types import SimpleNamespace
from unittest.mock import AsyncMock, MagicMock
from uuid import uuid4

import pytest

from app.api.v1.endpoints import stats as stats_endpoint
from app.models.invoice import Invoice
from app.models.transaction import Transaction, TransactionCategory


def _result_scalar(value):
    result = MagicMock()
    result.scalar.return_value = value
    result.scalar_one_or_none.return_value = value
    result.one.return_value = value
    return result


def _result_all(values):
    result = MagicMock()
    result.all.return_value = values
    return result


def _db(*results):
    db = AsyncMock()
    db.execute = AsyncMock(side_effect=list(results))
    db.flush = AsyncMock()
    db.add = MagicMock()
    return db


def _user(organization_id):
    return SimpleNamespace(id=uuid4(), organization_id=organization_id)


def _transaction(organization_id, direction="credit", amount="100", category_id=None, status="posted", transaction_date=None):
    return Transaction(
        id=uuid4(),
        organization_id=organization_id,
        account_id=uuid4(),
        category_id=category_id,
        label="Test Transaction",
        amount=Decimal(amount),
        currency="EUR",
        direction=direction,
        transaction_date=transaction_date or date.today(),
        status=status,
    )


def _category(organization_id, name="Test Category", cat_type="expense"):
    return TransactionCategory(
        id=uuid4(),
        organization_id=organization_id,
        name=name,
        type=cat_type,
    )


def _invoice(organization_id, total="100", total_paid="0", status="sent", customer_name="Client Test"):
    return Invoice(
        id=uuid4(),
        organization_id=organization_id,
        invoice_number="FACT-TEST-1",
        customer_name=customer_name,
        issue_date=date(2026, 1, 1),
        due_date=date(2026, 1, 31),
        status=status,
        total=Decimal(total),
        total_paid=Decimal(total_paid),
    )


class TestOverview:
    @pytest.fixture
    def audit_mock(self, monkeypatch):
        pass

    async def test_overview_with_data(self):
        org_id = uuid4()
        user = _user(org_id)

        cat1 = _category(org_id, "Ventes", "income")
        cat2 = _category(org_id, "Achats", "expense")

        _transaction(org_id, direction="credit", amount="5000", category_id=cat1.id)
        _transaction(org_id, direction="debit", amount="2000", category_id=cat2.id)
        _transaction(org_id, direction="credit", amount="1000", category_id=cat1.id)

        _invoice(org_id, total="3000", total_paid="3000", status="paid")
        _invoice(org_id, total="1500", total_paid="500", status="partially_paid")
        _invoice(org_id, total="2000", total_paid="0", status="sent", customer_name="Autre Client")
        _invoice(org_id, total="500", total_paid="0", status="cancelled")

        db = _db(
            _result_all([("credit", Decimal("6000")), ("debit", Decimal("2000"))]),
            _result_scalar(3),
            _result_scalar((4, Decimal("7000"), 1, Decimal("3000"))),
            _result_scalar(2),
        )

        result = await stats_endpoint.overview(current_user=user, db=db)

        assert result.total_income == 6000.0
        assert result.total_expense == 2000.0
        assert result.balance == 4000.0
        assert result.transactions_count == 3
        assert result.invoices_count == 4
        assert result.invoices_paid_count == 1
        assert result.invoices_unpaid_amount == 3000.0
        assert result.clients_count == 2

    async def test_overview_empty_db(self):
        org_id = uuid4()
        user = _user(org_id)

        db = _db(
            _result_all([]),
            _result_scalar(0),
            _result_scalar((0, Decimal("0"), 0, Decimal("0"))),
            _result_scalar(0),
        )

        result = await stats_endpoint.overview(current_user=user, db=db)

        assert result.total_income == 0.0
        assert result.total_expense == 0.0
        assert result.balance == 0.0
        assert result.transactions_count == 0
        assert result.invoices_count == 0
        assert result.invoices_paid_count == 0
        assert result.invoices_unpaid_amount == 0.0
        assert result.clients_count == 0


class TestTransactionsByCategory:
    async def test_transactions_by_category_with_data(self):
        org_id = uuid4()
        user = _user(org_id)

        cat1 = _category(org_id, "Ventes", "income")
        cat2 = _category(org_id, "Achats", "expense")
        cat3 = _category(org_id, "Frais", "expense")

        db = _db(
            _result_all([
                (cat1.name, cat1.type, Decimal("6000"), 2),
                (cat2.name, cat2.type, Decimal("1500"), 1),
                (cat3.name, cat3.type, Decimal("500"), 1),
            ])
        )

        result = await stats_endpoint.transactions_by_category(current_user=user, db=db)

        assert len(result) == 3
        assert result[0].category == "Ventes"
        assert result[0].type == "income"
        assert result[0].total == 6000.0
        assert result[0].count == 2
        assert result[1].category == "Achats"
        assert result[1].type == "expense"
        assert result[1].total == 1500.0
        assert result[1].count == 1
        assert result[2].category == "Frais"
        assert result[2].type == "expense"
        assert result[2].total == 500.0
        assert result[2].count == 1

    async def test_transactions_by_category_null_category(self):
        org_id = uuid4()
        user = _user(org_id)

        db = _db(
            _result_all([
                (None, "expense", Decimal("100"), 1),
            ])
        )

        result = await stats_endpoint.transactions_by_category(current_user=user, db=db)

        assert len(result) == 1
        assert result[0].category == "Sans catégorie"
        assert result[0].type == "expense"
        assert result[0].total == 100.0
        assert result[0].count == 1

    async def test_transactions_by_category_empty(self):
        org_id = uuid4()
        user = _user(org_id)

        db = _db(_result_all([]))

        result = await stats_endpoint.transactions_by_category(current_user=user, db=db)

        assert result == []


class TestTransactionsByMonth:
    async def test_transactions_by_month_zero_fill(self):
        org_id = uuid4()
        user = _user(org_id)

        today = date.today()
        current_month_start = date(today.year, today.month, 1)
        prev_month_start = date(today.year, today.month - 1 if today.month > 1 else today.year - 1, 1) if today.month > 1 else date(today.year - 1, 12, 1)

        db = _db(
            _result_all([
                ("credit", Decimal("5000"), prev_month_start),
                ("debit", Decimal("2000"), prev_month_start),
            ])
        )

        result = await stats_endpoint.transactions_by_month(months=2, current_user=user, db=db)

        assert len(result) == 2
        months = [r.month for r in result]
        assert months == sorted(months)

        prev_month_key = prev_month_start.strftime("%Y-%m")
        current_month_key = current_month_start.strftime("%Y-%m")

        for r in result:
            if r.month == prev_month_key:
                assert r.income == 5000.0
                assert r.expense == 2000.0
                assert r.net == 3000.0
            elif r.month == current_month_key:
                assert r.income == 0.0
                assert r.expense == 0.0
                assert r.net == 0.0

    async def test_transactions_by_month_empty(self):
        org_id = uuid4()
        user = _user(org_id)

        db = _db(_result_all([]))

        result = await stats_endpoint.transactions_by_month(months=3, current_user=user, db=db)

        assert len(result) == 3
        for r in result:
            assert r.income == 0.0
            assert r.expense == 0.0
            assert r.net == 0.0

    async def test_transactions_by_month_clamp(self):
        org_id = uuid4()
        user = _user(org_id)

        db = _db(_result_all([]), _result_all([]))

        result = await stats_endpoint.transactions_by_month(months=50, current_user=user, db=db)
        assert len(result) == 24

        result = await stats_endpoint.transactions_by_month(months=0, current_user=user, db=db)
        assert len(result) == 1


class TestInvoicesByStatus:
    async def test_invoices_by_status_with_data(self):
        org_id = uuid4()
        user = _user(org_id)

        db = _db(
            _result_all([
                ("draft", 2, Decimal("1000")),
                ("sent", 3, Decimal("5000")),
                ("paid", 5, Decimal("15000")),
                ("partially_paid", 1, Decimal("2000")),
                ("overdue", 1, Decimal("3000")),
                ("cancelled", 1, Decimal("500")),
            ])
        )

        result = await stats_endpoint.invoices_by_status(current_user=user, db=db)

        assert len(result) == 6
        status_map = {r.status: r for r in result}
        assert status_map["draft"].count == 2
        assert status_map["draft"].amount == 1000.0
        assert status_map["sent"].count == 3
        assert status_map["sent"].amount == 5000.0
        assert status_map["paid"].count == 5
        assert status_map["paid"].amount == 15000.0

    async def test_invoices_by_status_empty(self):
        org_id = uuid4()
        user = _user(org_id)

        db = _db(_result_all([]))

        result = await stats_endpoint.invoices_by_status(current_user=user, db=db)

        assert result == []

