"""user_preferences.display_name (UPGRADE_PLAN.md phase 8, owner-approved profile name)

Revision ID: 0004
Revises: 0003
Create Date: 2026-12-06
"""

from collections.abc import Sequence

import sqlalchemy as sa

from alembic import op

revision: str = "0004"
down_revision: str | None = "0003"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    op.add_column("user_preferences", sa.Column("display_name", sa.String(60), nullable=True))


def downgrade() -> None:
    op.drop_column("user_preferences", "display_name")
