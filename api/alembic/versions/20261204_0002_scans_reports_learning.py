"""scan_records, saved_reports, learning_progress

Revision ID: 0002
Revises: 0001
Create Date: 2026-12-04
"""

from collections.abc import Sequence

import sqlalchemy as sa
from sqlalchemy.dialects import postgresql as pg

from alembic import op

revision: str = "0002"
down_revision: str | None = "0001"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None

TS = sa.DateTime(timezone=True)
CLASSES = "('critical','high','medium','low','no_known_threat','unable_to_verify')"


def upgrade() -> None:
    op.create_table(
        "scan_records",
        sa.Column("id", sa.Uuid(), primary_key=True),
        sa.Column(
            "owner_id", sa.Uuid(), sa.ForeignKey("users.id", ondelete="CASCADE"), nullable=False
        ),
        sa.Column("input_kind", sa.Text(), nullable=False),
        sa.Column("context", sa.String(40), nullable=False),
        sa.Column("classification", sa.Text(), nullable=False),
        sa.Column("confidence", sa.Text(), nullable=False),
        sa.Column("subject_label", sa.String(120), nullable=False),
        sa.Column("indicator_codes", pg.ARRAY(sa.Text()), nullable=False),
        sa.Column("provider_summary", pg.JSONB(), nullable=False),
        sa.Column("engine_version", sa.String(80), nullable=False),
        sa.Column("created_at", TS, nullable=False, server_default=sa.func.now()),
        sa.CheckConstraint(
            "input_kind IN ('url','message','screenshot','qr','call')", name="ck_scans_kind"
        ),
        sa.CheckConstraint(f"classification IN {CLASSES}", name="ck_scans_class"),
        sa.CheckConstraint("confidence IN ('low','medium','high')", name="ck_scans_conf"),
    )
    op.create_index("ix_scans_owner_created", "scan_records", ["owner_id", "created_at"])

    op.create_table(
        "saved_reports",
        sa.Column("id", sa.Uuid(), primary_key=True),
        sa.Column(
            "owner_id", sa.Uuid(), sa.ForeignKey("users.id", ondelete="CASCADE"), nullable=False
        ),
        sa.Column(
            "scan_record_id",
            sa.Uuid(),
            sa.ForeignKey("scan_records.id", ondelete="CASCADE"),
            nullable=False,
            unique=True,
        ),
        sa.Column("title", sa.String(120), nullable=False),
        sa.Column("assessment", pg.JSONB(), nullable=False),
        sa.Column("created_at", TS, nullable=False, server_default=sa.func.now()),
    )
    op.create_index("ix_reports_owner_created", "saved_reports", ["owner_id", "created_at"])

    op.create_table(
        "learning_progress",
        sa.Column(
            "owner_id",
            sa.Uuid(),
            sa.ForeignKey("users.id", ondelete="CASCADE"),
            primary_key=True,
        ),
        sa.Column("lesson_id", sa.String(80), primary_key=True),
        sa.Column("status", sa.Text(), nullable=False),
        sa.Column("quiz_score", sa.SmallInteger()),
        sa.Column("updated_at", TS, nullable=False, server_default=sa.func.now()),
        sa.CheckConstraint("status IN ('started','completed')", name="ck_learning_status"),
        sa.CheckConstraint("quiz_score BETWEEN 0 AND 100", name="ck_learning_score"),
    )


def downgrade() -> None:
    op.drop_table("learning_progress")
    op.drop_table("saved_reports")
    op.drop_table("scan_records")
