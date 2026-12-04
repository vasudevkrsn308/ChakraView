# pyright: basic
# (Admin script; asyncpg ships without type stubs. The app itself is checked in strict mode.)
"""Create or update the least-privilege database role the app connects as (SECURITY_REVIEW.md).

The app must not own its tables: an owner can drop or alter them, and could rewrite the
audit log. This script, run with the OWNER connection (the one migrations use), makes sure a
login role exists with exactly:
  - CONNECT on the database, USAGE on schema public (nothing on neon_auth or other schemas)
  - SELECT, INSERT, UPDATE, DELETE on the app's tables
  - SELECT, INSERT only on audit_events (append-only security log)
  - USAGE, SELECT on sequences (identity columns)
  - no TRUNCATE, no DDL, no role creation
Re-run it after every migration (it is idempotent) so new tables get the same rights.

Usage:
  python -m app.scripts.app_role --owner-url <direct owner URL> --password <secret>
      [--role chakraview_app]
Nothing secret is printed.
"""

import argparse
import asyncio
import re

import asyncpg

APPEND_ONLY_TABLES = ("audit_events",)
SKIP_TABLES = ("alembic_version",)
ROLE_RE = re.compile(r"^[a-z_][a-z0-9_]{2,40}$")


def _plain(url: str) -> str:
    return url.replace("postgresql+asyncpg://", "postgresql://", 1)


async def ensure_role(owner_url: str, role: str, password: str) -> dict[str, list[str]]:
    if not ROLE_RE.match(role):
        raise ValueError("invalid role name")
    if len(password) < 32:
        raise ValueError("password too short (Neon requires >= 60 bits of entropy)")
    conn = await asyncpg.connect(
        _plain(owner_url), ssl="require" if "neon.tech" in owner_url else None, timeout=20
    )
    try:
        db = await conn.fetchval("select current_database()")
        owner = await conn.fetchval("select current_user")
        exists = await conn.fetchval("select 1 from pg_roles where rolname = $1", role)
        quoted_pw = await conn.fetchval("select quote_literal($1)", password)
        verb = "ALTER" if exists else "CREATE"
        await conn.execute(
            f'{verb} ROLE "{role}" WITH LOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOINHERIT '
            f"PASSWORD {quoted_pw}"
        )

        tables = [
            r["tablename"]
            for r in await conn.fetch(
                "select tablename from pg_tables where schemaname = 'public' order by tablename"
            )
            if r["tablename"] not in SKIP_TABLES
        ]
        await conn.execute(f'GRANT CONNECT ON DATABASE "{db}" TO "{role}"')
        await conn.execute(f'GRANT USAGE ON SCHEMA public TO "{role}"')
        for t in tables:
            await conn.execute(f'REVOKE ALL ON TABLE public."{t}" FROM "{role}"')
            privs = (
                "SELECT, INSERT" if t in APPEND_ONLY_TABLES else "SELECT, INSERT, UPDATE, DELETE"
            )
            await conn.execute(f'GRANT {privs} ON TABLE public."{t}" TO "{role}"')
        await conn.execute(f'GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO "{role}"')
        # Tables created later by the owner (future migrations) get DML by default; re-run this
        # script after migrating so append-only tables are narrowed again.
        await conn.execute(
            f'ALTER DEFAULT PRIVILEGES FOR ROLE "{owner}" IN SCHEMA public '
            f'GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO "{role}"'
        )
        await conn.execute(
            f'ALTER DEFAULT PRIVILEGES FOR ROLE "{owner}" IN SCHEMA public '
            f'GRANT USAGE, SELECT ON SEQUENCES TO "{role}"'
        )
        rows = await conn.fetch(
            "select table_name, string_agg(privilege_type, ',' order by privilege_type) p "
            "from information_schema.role_table_grants "
            "where grantee = $1 and table_schema = 'public' "
            "group by table_name order by table_name",
            role,
        )
        return {r["table_name"]: r["p"].split(",") for r in rows}
    finally:
        await conn.close()


def main() -> None:
    ap = argparse.ArgumentParser(
        description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter
    )
    ap.add_argument("--owner-url", required=True)
    ap.add_argument("--password", required=True)
    ap.add_argument("--role", default="chakraview_app")
    args = ap.parse_args()
    grants = asyncio.run(ensure_role(args.owner_url, args.role, args.password))
    for table, privs in grants.items():
        print(f"{table:20s} {', '.join(privs)}")


if __name__ == "__main__":
    main()
