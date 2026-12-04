"""Post-deploy smoke check (RUNBOOK.md). Exits non-zero if anything essential is broken.

  python -m app.scripts.smoke --base-url https://your-site.example

Talks to the public site only (like a visitor), never the database. Uses fictional inputs.
"""

import argparse
import sys
import time
from typing import Any

import httpx

FAKE_LINK = "http://sbi-kyc-update.example-alerts.top/verify-account"
FAKE_SMS = "Your KYC has expired. Account will be blocked today. Share the OTP to update."


def run(base: str) -> list[tuple[str, bool, str]]:
    results: list[tuple[str, bool, str]] = []

    def check(name: str, ok: bool, detail: str = "") -> None:
        results.append((name, ok, detail))

    with httpx.Client(base_url=base.rstrip("/"), timeout=20, follow_redirects=False) as c:
        r = c.get("/api/v1/health/live")
        check("API is up", r.status_code == 200, f"HTTP {r.status_code}")
        r = c.get("/api/v1/health/ready")
        is_json = r.headers.get("content-type", "").startswith("application/json")
        ready: dict[str, Any] = r.json().get("data", {}) if is_json else {}
        check("Database and Redis ready", r.status_code == 200, str(ready.get("checks")))

        r = c.get("/?nointro")
        csp = r.headers.get("content-security-policy", "")
        check(
            "Home page loads",
            r.status_code == 200 and "Your digital world." in r.text,
            f"HTTP {r.status_code}",
        )
        check(
            "Security headers present",
            "frame-ancestors 'none'" in csp
            and r.headers.get("x-content-type-options") == "nosniff",
        )
        if base.startswith("https://"):
            check(
                "HTTPS enforced (HSTS)", "max-age" in r.headers.get("strict-transport-security", "")
            )

        for page in ("/check", "/learn", "/guides", "/help", "/complaint", "/login"):
            r = c.get(page)
            check(f"Page {page}", r.status_code == 200, f"HTTP {r.status_code}")

        token = c.get("/api/v1/auth/csrf").json()["data"]["token"]
        h = {"X-CSRF-Token": token}
        t = time.perf_counter()
        r = c.post("/api/v1/urls/analyze", json={"url": FAKE_LINK}, headers=h)
        cls = r.json().get("data", {}).get("classification") if r.status_code == 200 else None
        check(
            "Link check works",
            cls in ("high", "critical"),
            f"{cls} in {time.perf_counter() - t:.1f}s",
        )
        r = c.post("/api/v1/messages/analyze", json={"context": "sms", "text": FAKE_SMS}, headers=h)
        cls = r.json().get("data", {}).get("classification") if r.status_code == 200 else None
        check("Message check works", cls in ("high", "critical"), str(cls))
        r = c.post("/api/v1/urls/analyze", json={"url": FAKE_LINK})
        check("CSRF protection active", r.status_code == 403, f"HTTP {r.status_code}")
    return results


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--base-url", default="http://localhost:3000")
    args = ap.parse_args()
    try:
        results = run(args.base_url)
    except httpx.HTTPError as exc:
        print(f"FAIL  could not reach {args.base_url}: {type(exc).__name__}")
        sys.exit(2)
    for name, ok, detail in results:
        print(f"{'PASS' if ok else 'FAIL'}  {name}" + (f"  ({detail})" if detail else ""))
    failed = [r for r in results if not r[1]]
    print(f"\n{len(results) - len(failed)}/{len(results)} checks passed")
    sys.exit(1 if failed else 0)


if __name__ == "__main__":
    main()
