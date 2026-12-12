"""Seed démo : organisation, utilisateur admin démo, comptes et catégories par défaut.

Idempotent. Utilisé au premier lancement de l'exe desktop (et en dev via
`python seed_demo.py` depuis backend/). Aligné sur les modèles réels :
- utilisateur demo@comptable.local (celui créé par get_current_user en AUTH_DISABLED)
- organisation « Ma PME (démo) »
- comptes Account (account_type/current_balance)
- catégories TransactionCategory
"""

import asyncio
import os
import sys
from decimal import Decimal

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from sqlalchemy import select  # noqa: E402

from app.core.security import get_password_hash  # noqa: E402
from app.database import async_session_maker, create_tables  # noqa: E402
from app.models.account import Account  # noqa: E402
from app.models.organization import Organization  # noqa: E402
from app.models.transaction import TransactionCategory  # noqa: E402
from app.models.user import User  # noqa: E402

DEMO_EMAIL = "demo@comptable.local"

ACCOUNTS_DATA = [
    {"name": "Compte courant principal", "account_type": "bank", "balance": Decimal("10000"), "currency": "EUR"},
    {"name": "Caisse", "account_type": "cash", "balance": Decimal("500"), "currency": "EUR"},
    {"name": "Compte épargne", "account_type": "bank", "balance": Decimal("25000"), "currency": "EUR"},
]

CATEGORIES_DATA = [
    {"name": "Ventes de prestations", "type": "income", "code": "706"},
    {"name": "Ventes de marchandises", "type": "income", "code": "707"},
    {"name": "Achats de marchandises", "type": "expense", "code": "601"},
    {"name": "Loyer", "type": "expense", "code": "6132"},
    {"name": "Électricité et énergie", "type": "expense", "code": "615"},
    {"name": "Fournitudes de bureau", "type": "expense", "code": "6063"},
    {"name": "Frais de déplacement", "type": "expense", "code": "6251"},
    {"name": "Honoraires", "type": "expense", "code": "6226"},
    {"name": "Publicité", "type": "expense", "code": "623"},
    {"name": "Frais bancaires", "type": "expense", "code": "627"},
    {"name": "Impôts et taxes", "type": "expense", "code": "635"},
    {"name": "Salaires et charges", "type": "expense", "code": "641"},
]


async def seed_demo():
    await create_tables()

    async with async_session_maker() as session:
        org = (
            await session.execute(select(Organization).limit(1))
        ).scalars().first()
        if not org:
            org = Organization(name="Ma PME (démo)", country="FR", currency="EUR")
            session.add(org)
            await session.flush()
            print("Organisation démo créée")
        else:
            print(f"Organisation existante réutilisée: {org.name}")

        user = (
            await session.execute(select(User).where(User.email == DEMO_EMAIL))
        ).scalar_one_or_none()
        if not user:
            user = User(
                email=DEMO_EMAIL,
                password_hash=get_password_hash("demo"),
                first_name="Demo",
                last_name="Admin",
                is_active=True,
                is_superadmin=True,
                email_verified=True,
                role="admin",
                organization_id=org.id,
                locale="fr",
                timezone="Europe/Paris",
            )
            session.add(user)
            await session.flush()
            print(f"Utilisateur démo créé: {DEMO_EMAIL}")
        elif user.organization_id is None:
            user.organization_id = org.id
            await session.flush()

        for acc in ACCOUNTS_DATA:
            existing = (
                await session.execute(
                    select(Account).where(
                        Account.organization_id == org.id, Account.name == acc["name"]
                    )
                )
            ).scalar_one_or_none()
            if not existing:
                session.add(
                    Account(
                        organization_id=org.id,
                        name=acc["name"],
                        account_type=acc["account_type"],
                        currency=acc["currency"],
                        opening_balance=acc["balance"],
                        current_balance=acc["balance"],
                        is_active=True,
                    )
                )

        for cat in CATEGORIES_DATA:
            existing = (
                await session.execute(
                    select(TransactionCategory).where(
                        TransactionCategory.organization_id == org.id,
                        TransactionCategory.name == cat["name"],
                    )
                )
            ).scalar_one_or_none()
            if not existing:
                session.add(
                    TransactionCategory(
                        organization_id=org.id,
                        name=cat["name"],
                        type=cat["type"],
                        code=cat["code"],
                        is_active=True,
                    )
                )

        await session.commit()
        print("Seed démo terminé (organisation, utilisateur, comptes, catégories).")


if __name__ == "__main__":
    asyncio.run(seed_demo())
