"""Ajout users.organization_id, users.role, audit_logs.organization_id

Colonnes requises par les endpoints existants (current_user.organization_id,
user.role) et par le mode desktop sans-connexion. Idempotent : ne fait rien
si les colonnes existent déjà (bases créées par create_all récent).

Revision ID: 0001_users_org_role
Revises:
Create Date: 2026-12-11
"""

from typing import Sequence, Union

import sqlalchemy as sa
from alembic import op

revision: str = "0001_users_org_role"
down_revision: Union[str, None] = None
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def _has_column(table: str, column: str) -> bool:
    bind = op.get_bind()
    columns = {c["name"] for c in sa.inspect(bind).get_columns(table)}
    return column in columns


def upgrade() -> None:
    if not _has_column("users", "organization_id"):
        op.add_column(
            "users",
            sa.Column(
                "organization_id",
                sa.Uuid(),
                sa.ForeignKey("organizations.id", ondelete="SET NULL"),
                nullable=True,
            ),
        )
        op.create_index("ix_users_organization_id", "users", ["organization_id"])
    if not _has_column("users", "role"):
        op.add_column(
            "users",
            sa.Column("role", sa.String(length=30), nullable=False, server_default="user"),
        )
    if not _has_column("audit_logs", "organization_id"):
        op.add_column(
            "audit_logs",
            sa.Column(
                "organization_id",
                sa.Uuid(),
                sa.ForeignKey("organizations.id", ondelete="SET NULL"),
                nullable=True,
            ),
        )


def downgrade() -> None:
    if _has_column("audit_logs", "organization_id"):
        op.drop_column("audit_logs", "organization_id")
    if _has_column("users", "role"):
        op.drop_column("users", "role")
    if _has_column("users", "organization_id"):
        op.drop_index("ix_users_organization_id", table_name="users")
        op.drop_column("users", "organization_id")
