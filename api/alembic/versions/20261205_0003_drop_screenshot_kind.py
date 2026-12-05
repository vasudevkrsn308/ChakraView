"""scan_records: drop the 'screenshot' input kind (feature removed 2026-12-05, owner decision)

Revision ID: 0003
Revises: 0002
Create Date: 2026-12-05
"""

from collections.abc import Sequence

from alembic import op

revision: str = "0003"
down_revision: str | None = "0002"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    # No screenshot rows can exist (the endpoint was never built), so this cannot fail on data.
    op.drop_constraint("ck_scans_kind", "scan_records", type_="check")
    op.create_check_constraint(
        "ck_scans_kind", "scan_records", "input_kind IN ('url','message','qr','call')"
    )


def downgrade() -> None:
    op.drop_constraint("ck_scans_kind", "scan_records", type_="check")
    op.create_check_constraint(
        "ck_scans_kind", "scan_records", "input_kind IN ('url','message','screenshot','qr','call')"
    )
