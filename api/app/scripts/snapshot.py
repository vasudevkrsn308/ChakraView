# pyright: basic
# (Ops script around the Neon CLI JSON output. The app itself is checked in strict mode.)
"""Daily database snapshots on Neon (RUNBOOK.md: backups).

Neon's free plan keeps only 6 hours of point-in-time history. A snapshot is a branch frozen at
one moment (copy-on-write, no compute), so it keeps that day's data for as long as it exists.

  python -m app.scripts.snapshot create  [--branch production] [--keep 5]
  python -m app.scripts.snapshot list
  python -m app.scripts.snapshot restore --snapshot snap-production-20261205-0300 \
      --name restored-20261205

`create` makes `snap-<branch>-<YYYYMMDD-HHMM>` and deletes the oldest beyond --keep.
`restore` creates a NEW branch with a compute from a snapshot (never overwrites anything), so
you can inspect it and then point the app at it or copy rows back. Needs the Neon CLI signed in
(`neon auth`) or NEON_API_KEY in the environment. Free plan: 10 branches per project, so
production + dev + test + 5 snapshots leaves room for one restore.
"""

import argparse
import json
import subprocess
import sys
from datetime import UTC, datetime
from typing import Any, cast

PROJECT = "icy-night-23640808"
NEON = ["npx", "--yes", "neon@9.13.0"]
PREFIX = "snap-"


def neon(*args: str) -> str:
    cmd = (["cmd", "/c"] if sys.platform == "win32" else []) + [*NEON, *args]
    r = subprocess.run(cmd, capture_output=True, text=True, timeout=300, check=False)  # noqa: S603
    if r.returncode != 0:
        raise SystemExit(f"neon {' '.join(args[:2])} failed: {(r.stderr or r.stdout)[-300:]}")
    return r.stdout


def branches() -> list[dict[str, Any]]:
    data: Any = json.loads(neon("branches", "list", "--project-id", PROJECT, "-o", "json"))
    raw: Any = data if isinstance(data, list) else data.get("branches", [])
    return cast(list[dict[str, Any]], raw)


def snapshots(of: str | None = None) -> list[dict[str, Any]]:
    prefix = f"{PREFIX}{of}-" if of else PREFIX
    return sorted((b for b in branches() if b["name"].startswith(prefix)), key=lambda b: b["name"])


def api_post(path: str, body: dict[str, Any]) -> dict[str, Any]:
    return json.loads(neon("api", path, "-X", "POST", "-d", json.dumps(body)))


def create(branch: str, keep: int) -> str:
    source = next((b for b in branches() if b["name"] == branch), None)
    if source is None:
        raise SystemExit(f"branch {branch!r} not found")
    name = f"{PREFIX}{branch}-{datetime.now(UTC):%Y%m%d-%H%M}"
    # No endpoints: a frozen copy that uses storage only, no compute hours.
    api_post(f"/projects/{PROJECT}/branches", {"branch": {"name": name, "parent_id": source["id"]}})
    old = snapshots(branch)[:-keep] if keep > 0 else []
    for b in old:
        neon("branches", "delete", b["id"], "--project-id", PROJECT)
    kept = min(keep, len(snapshots(branch)))
    print(f"created {name}; removed {len(old)} old snapshot(s); keeping {kept}")
    return name


def restore(snapshot: str, name: str) -> str:
    snap = next((b for b in branches() if b["name"] == snapshot), None)
    if snap is None:
        raise SystemExit(f"snapshot {snapshot!r} not found")
    created = api_post(
        f"/projects/{PROJECT}/branches",
        {"branch": {"name": name, "parent_id": snap["id"]}, "endpoints": [{"type": "read_write"}]},
    )
    print(f"restored {snapshot} into new branch {name} ({created['branch']['id']})")
    return str(created["branch"]["id"])


def main() -> None:
    ap = argparse.ArgumentParser(
        description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter
    )
    sub = ap.add_subparsers(dest="cmd", required=True)
    c = sub.add_parser("create")
    c.add_argument("--branch", default="production")
    c.add_argument("--keep", type=int, default=5)
    sub.add_parser("list")
    r = sub.add_parser("restore")
    r.add_argument("--snapshot", required=True)
    r.add_argument("--name", required=True)
    args = ap.parse_args()
    if args.cmd == "create":
        create(args.branch, args.keep)
    elif args.cmd == "list":
        for b in snapshots():
            print(b["name"], b.get("created_at", ""))
    else:
        restore(args.snapshot, args.name)


if __name__ == "__main__":
    main()
