"""learning_progress (DATABASE.md §3). Lessons are versioned content files, not rows."""

import uuid
from datetime import datetime

from sqlalchemy import CheckConstraint, ForeignKey, SmallInteger, String, Text
from sqlalchemy.orm import Mapped, mapped_column

from app.core.db import Base
from app.core.models import updated_at_column


class LearningProgress(Base):
    __tablename__ = "learning_progress"
    __table_args__ = (
        CheckConstraint("status IN ('started','completed')", name="ck_learning_status"),
        CheckConstraint("quiz_score BETWEEN 0 AND 100", name="ck_learning_score"),
    )

    owner_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("users.id", ondelete="CASCADE"), primary_key=True
    )
    lesson_id: Mapped[str] = mapped_column(String(80), primary_key=True)
    status: Mapped[str] = mapped_column(Text, nullable=False)
    quiz_score: Mapped[int | None] = mapped_column(SmallInteger)
    updated_at: Mapped[datetime] = updated_at_column()
