"""scan_records and saved_reports (DATABASE.md §3). Metadata only, never submitted content."""

import uuid
from datetime import datetime
from typing import Any

from sqlalchemy import ARRAY, CheckConstraint, ForeignKey, Index, String, Text
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import Mapped, mapped_column

from app.core.db import Base
from app.core.models import created_at_column, uuid_pk

CLASSIFICATIONS = "('critical','high','medium','low','no_known_threat','unable_to_verify')"


class ScanRecord(Base):
    __tablename__ = "scan_records"
    __table_args__ = (
        CheckConstraint(
            "input_kind IN ('url','message','screenshot','qr','call')", name="ck_scans_kind"
        ),
        CheckConstraint(f"classification IN {CLASSIFICATIONS}", name="ck_scans_class"),
        CheckConstraint("confidence IN ('low','medium','high')", name="ck_scans_conf"),
        Index("ix_scans_owner_created", "owner_id", "created_at"),
    )

    id: Mapped[uuid.UUID] = uuid_pk()
    owner_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("users.id", ondelete="CASCADE"), nullable=False
    )
    input_kind: Mapped[str] = mapped_column(Text, nullable=False)
    context: Mapped[str] = mapped_column(String(40), nullable=False)
    classification: Mapped[str] = mapped_column(Text, nullable=False)
    confidence: Mapped[str] = mapped_column(Text, nullable=False)
    subject_label: Mapped[str] = mapped_column(String(120), nullable=False)
    indicator_codes: Mapped[list[str]] = mapped_column(ARRAY(Text), nullable=False)
    provider_summary: Mapped[list[dict[str, Any]]] = mapped_column(JSONB, nullable=False)
    engine_version: Mapped[str] = mapped_column(String(80), nullable=False)
    created_at: Mapped[datetime] = created_at_column()


class SavedReport(Base):
    __tablename__ = "saved_reports"
    __table_args__ = (Index("ix_reports_owner_created", "owner_id", "created_at"),)

    id: Mapped[uuid.UUID] = uuid_pk()
    owner_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("users.id", ondelete="CASCADE"), nullable=False
    )
    scan_record_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("scan_records.id", ondelete="CASCADE"), nullable=False, unique=True
    )
    title: Mapped[str] = mapped_column(String(120), nullable=False)
    assessment: Mapped[dict[str, Any]] = mapped_column(JSONB, nullable=False)
    created_at: Mapped[datetime] = created_at_column()
