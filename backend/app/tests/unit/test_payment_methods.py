"""Payment methods tranche 9 : seed par défaut + création (mocks DB)."""

from __future__ import annotations

from types import SimpleNamespace
from unittest.mock import AsyncMock, MagicMock
from uuid import uuid4

from app.api.v1.endpoints.payment_methods import DEFAULT_METHODS, _ensure_default_methods
from app.schemas.payment import PaymentMethodResponse


def _db_with_existing(existing):
    result = MagicMock()
    result.scalars.return_value.all.return_value = existing
    db = AsyncMock()
    db.execute = AsyncMock(return_value=result)
    db.add = MagicMock()
    db.flush = AsyncMock()
    return db


async def test_ensure_default_methods_seeds_when_empty():
    db = _db_with_existing([])
    methods = await _ensure_default_methods(db, uuid4())
    assert len(methods) == len(DEFAULT_METHODS)
    assert methods[0].is_default is True
    assert {m.type for m in methods} == {"card", "bank_transfer", "cash", "check"}
    assert db.add.call_count == len(DEFAULT_METHODS)


async def test_ensure_default_methods_returns_existing():
    existing = [SimpleNamespace(id=uuid4())]
    db = _db_with_existing(existing)
    methods = await _ensure_default_methods(db, uuid4())
    assert methods == existing
    db.add.assert_not_called()


def test_payment_method_response_shape():
    from datetime import UTC, datetime

    now = datetime.now(UTC)
    method = SimpleNamespace(
        id=uuid4(),
        created_at=now,
        updated_at=now,
        organization_id=uuid4(),
        type="card",
        name="Carte bancaire",
        is_default=True,
        last4=None,
        brand=None,
    )
    response = PaymentMethodResponse.model_validate(method)
    assert response.type == "card"
    assert response.name == "Carte bancaire"
