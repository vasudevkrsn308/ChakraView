"""user_preferences.avatar: id of a built-in illustrated avatar (owner, 2026-12-06; no uploads)

Revision ID: 0005
Revises: 0004
Create Date: 2026-12-06
"""

from collections.abc import Sequence

import sqlalchemy as sa

from alembic import op

revision: str = "0005"
down_revision: str | None = "0004"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    op.add_column("user_preferences", sa.Column("avatar", sa.String(24), nullable=True))


def downgrade() -> None:
    op.drop_column("user_preferences", "avatar")
