"""Curated official reporting channels: the ONLY ones reports or the AI may cite (MEMORY D9).

Moves to the `official_channels` table once the database exists. Re-verify before launch.
Verified 2026-12-04 against MHA (Rajya Sabha answer 3908, 2022), state police and bank pages.
"""

from app.modules.risk.schemas import OfficialResource

HELPLINE_1930 = OfficialResource(
    code="IN_CYBERCRIME_HELPLINE",
    name="National Cyber Crime Helpline (for money lost to fraud: call as soon as possible)",
    value="1930",
    verified_on="2026-12-04",
)
PORTAL = OfficialResource(
    code="IN_CYBERCRIME_PORTAL",
    name="National Cyber Crime Reporting Portal",
    value="https://cybercrime.gov.in",
    verified_on="2026-12-04",
)

ALL = (HELPLINE_1930, PORTAL)
