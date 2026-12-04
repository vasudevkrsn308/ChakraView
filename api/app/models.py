"""Import every model module so Base.metadata is complete (Alembic autogenerate, tests)."""

from app.modules.audit import models as audit_models
from app.modules.learning import models as learning_models
from app.modules.reports import models as reports_models
from app.modules.users import models as users_models

__all__ = ["audit_models", "learning_models", "reports_models", "users_models"]
