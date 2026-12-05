"""Models import cleanly and the hand-written baseline migration matches them.

Runs without a database: models are compiled to PostgreSQL DDL, and Alembic renders the
migration as SQL in offline mode. A live `alembic upgrade head` + `alembic check` against
Postgres is still required once a database is available (TASKS.md 3.10).
"""

import io
import re
from contextlib import redirect_stdout
from pathlib import Path

from alembic.config import Config
from sqlalchemy.dialects import postgresql
from sqlalchemy.schema import CreateTable

import app.models  # noqa: F401  (registers tables)
from alembic import command
from app.core.db import Base
from app.core.ids import uuid7

API_DIR = Path(__file__).resolve().parents[1]
SQL_KEYWORDS = {"CONSTRAINT", "PRIMARY", "UNIQUE", "FOREIGN", "CHECK"}
EXPECTED_TABLES = {
    "users", "sessions", "auth_tokens", "user_preferences", "audit_events",
    "scan_records", "saved_reports", "learning_progress",
}  # fmt: skip


def _offline_sql() -> str:
    cfg = Config(str(API_DIR / "alembic.ini"))
    cfg.set_main_option("script_location", str(API_DIR / "alembic"))
    buf = io.StringIO()
    cfg.stdout = buf
    with redirect_stdout(buf):
        command.upgrade(cfg, "head", sql=True)
    return buf.getvalue()


def test_all_expected_tables_registered() -> None:
    assert set(Base.metadata.tables) == EXPECTED_TABLES


def test_models_compile_to_postgres_ddl() -> None:
    for table in Base.metadata.sorted_tables:
        ddl = str(CreateTable(table).compile(dialect=postgresql.dialect()))
        assert f"CREATE TABLE {table.name}" in ddl


def test_migration_creates_every_model_table_and_column() -> None:
    sql = _offline_sql()
    for table in Base.metadata.sorted_tables:
        match = re.search(rf"CREATE TABLE {table.name} \((.*?)\n\);", sql, re.S)
        assert match, f"migration does not create {table.name}"
        body = match.group(1)
        migration_cols = set(re.findall(r"^\s+(\w+) ", body, re.M)) - SQL_KEYWORDS
        # Columns added by later revisions.
        migration_cols |= set(re.findall(rf"ALTER TABLE {table.name} ADD COLUMN (\w+) ", sql))
        model_cols = {c.name for c in table.columns}
        assert migration_cols == model_cols, f"{table.name}: {migration_cols ^ model_cols}"


def test_migration_has_model_check_constraints_and_indexes() -> None:
    sql = _offline_sql()
    for table in Base.metadata.sorted_tables:
        for constraint in table.constraints:
            name = constraint.name
            if isinstance(name, str) and name.startswith("ck_"):
                assert name in sql, f"missing check constraint {name}"
        for index in table.indexes:
            assert f"CREATE INDEX {index.name}" in sql, f"missing index {index.name}"


def test_uuid7_is_version_7_and_time_ordered() -> None:
    a, b = uuid7(), uuid7()
    assert a.version == 7
    assert a.variant == "specified in RFC 4122"
    assert a.int >> 80 <= b.int >> 80  # 48-bit millisecond timestamp prefix never goes backwards
    assert a != b
