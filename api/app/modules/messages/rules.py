"""Deterministic scam-pattern rules for messages (ARCHITECTURE.md §4.2 step 2).

Each rule: a code, severity, plain-language title/explanation, regex patterns, optional
negation guard (e.g. genuine bank SMS say "do NOT share your OTP"), and per-context boosts.
Versioned: change RULES_VERSION when behaviour changes, and re-run the evaluation set.
"""

import re
from dataclasses import dataclass, field

from app.modules.risk.schemas import Severity

RULES_VERSION = "msg-rules-1.0.0"

_I = re.IGNORECASE
_NEGATION = re.compile(r"\b(do\s*not|don'?t|never|not|mat|na)\b[^.!?\n]{0,25}$", _I)


@dataclass(frozen=True)
class Rule:
    code: str
    severity: Severity
    title: str
    explanation: str
    patterns: tuple[re.Pattern[str], ...]
    negatable: bool = False
    # context -> severity override (e.g. upfront fees matter more in job/loan offers)
    boosts: dict[str, Severity] = field(default_factory=lambda: {})


def _p(*patterns: str) -> tuple[re.Pattern[str], ...]:
    return tuple(re.compile(p, _I) for p in patterns)


RULES: tuple[Rule, ...] = (
    Rule(
        "OTP_OR_PIN_REQUEST",
        "high",
        "Asks for an OTP, PIN or card code",
        "No genuine bank, app or official will ever ask you to share an OTP, UPI PIN, MPIN or CVV.",
        _p(
            r"\b(share|send|tell|forward|give|provide|batao|bhejo|bata\s*do)\b[^.!?\n]{0,40}\b(otp|one[\s-]?time[\s-]?password|verification\s+code|upi\s*pin|mpin|atm\s*pin|cvv)\b",
            r"\b(otp|upi\s*pin|mpin|cvv)\b[^.!?\n]{0,30}\b(share|send|batao|bhejo|reply|tell)\b",
        ),
        negatable=True,
    ),
    Rule(
        "PIN_TO_RECEIVE_MONEY",
        "critical",
        "Says you must enter your PIN to receive money",
        "You never need a UPI PIN or to scan a QR code to RECEIVE money. Entering it sends money out.",
        _p(
            r"\b(enter|use|type|daal\w*)\b[^.!?\n]{0,25}\b(upi\s*)?pin\b[^.!?\n]{0,40}\b(receive|get|credit|refund|cashback|prize|paise\s+aa)",
            r"\bscan\b[^.!?\n]{0,30}\b(qr|code)\b[^.!?\n]{0,40}\b(receive|get|credit|refund|cashback)",
            r"\b(accept|approve)\b[^.!?\n]{0,30}\bcollect\s+request\b[^.!?\n]{0,40}\b(receive|refund|credit)",
        ),
    ),
    Rule(
        "ACCOUNT_BLOCK_THREAT",
        "high",
        "Threatens to block your account, card, SIM or KYC",
        "Scammers create panic with 'KYC expired' or 'account blocked' messages so you act without thinking.",
        _p(
            r"\bkyc\b[^.!?\n]{0,40}\b(expir\w*|pending|update|suspend\w*|block\w*|incomplete)",
            r"\b(account|a/c|card|sim|wallet|pan|aadhaar)\b[^.!?\n]{0,30}\b(block\w*|suspend\w*|deactivat\w*|frozen|will\s+be\s+closed|band\s+ho)",
        ),
    ),
    Rule(
        "URGENCY",
        "medium",
        "Pushes you to act immediately",
        "Pressure to act 'now' or 'within hours' is designed to stop you from checking.",
        _p(
            r"\b(urgent\w*|immediately|right\s+now|act\s+now|last\s+chance|final\s+(notice|reminder|warning)|today\s+itself|turant|jaldi|abhi)\b",
            r"\bwithin\s+\d+\s*(min\w*|hours?|hrs?)\b",
            r"\b(tonight|today)\b[^.!?\n]{0,20}\b\d{1,2}(:\d\d)?\s*(am|pm)\b",
        ),
    ),
    Rule(
        "REMOTE_ACCESS_APP",
        "high",
        "Asks you to install a screen-sharing or remote-control app",
        "Apps like AnyDesk or TeamViewer let someone else see and control your phone, including your bank apps.",
        _p(
            r"\b(any\s*desk|team\s*viewer|quick\s*support|rust\s*desk|air\s*droid|screen\s*shar\w*)\b"
        ),
    ),
    Rule(
        "APK_DOWNLOAD",
        "high",
        "Asks you to install an app from a link (APK file)",
        "Apps sent as files or links (not from the Play Store) are a top way scammers take over Indian phones and read your OTPs.",
        _p(
            r"\.apk\b",
            r"\b(download|install)\b[^.!?\n]{0,30}\b(apk|app\s+from\s+(this|the|below)\s+link)\b",
        ),
    ),
    Rule(
        "AUTHORITY_THREAT",
        "critical",
        "Claims police, CBI, customs or a court is after you",
        "'Digital arrest' and fake police/CBI/customs calls are scams. Real agencies never demand money or video calls to settle a case.",
        _p(
            r"\bdigital\s+arrest\b",
            r"\b(police|cbi|customs|narcotics|ncb|trai|cyber\s*cell|enforcement\s+directorate|crime\s+branch|court|rbi\s+officer)\b[^.!?\n]{0,60}\b(arrest\w*|warrant|case\s+(registered|filed)|fir|illegal|suspend\w*|seiz\w*|drugs|money\s+laundering)",
        ),
    ),
    Rule(
        "PARCEL_PROBLEM",
        "medium",
        "Claims a parcel is held, seized or undeliverable",
        "Fake courier and India Post messages ask you to 'update your address' or pay a small fee via a link.",
        _p(
            r"\b(parcel|courier|package|shipment|consignment)\b[^.!?\n]{0,60}\b(seiz\w*|held|on\s+hold|customs|illegal|drugs|incomplete\s+address|address\s+(is\s+)?incomplete|re-?deliver\w*|undeliver\w*)"
        ),
    ),
    Rule(
        "PRIZE_OR_LOTTERY",
        "medium",
        "Says you've won a prize, lottery or lucky draw",
        "You can't win a contest you didn't enter. 'Winners' are asked to pay a fee or share details.",
        _p(
            r"\b(you\s+(have\s+)?won|winner|lottery|lucky\s+draw|jackpot|kbc|prize\s+money|congratulations[^.!?\n]{0,40}\b(won|selected))"
        ),
        boosts={"lottery": "high"},
    ),
    Rule(
        "UPFRONT_FEE",
        "high",
        "Asks for a fee before you get a job, loan or prize",
        "Genuine employers and lenders don't ask you to pay registration, processing or security fees first.",
        _p(
            r"\b(registration|processing|security|joining|verification|insurance|file\s+charge|gst|tds|clearance)\s+(fee|fees|charge|charges|deposit|amount)\b"
        ),
        boosts={"job": "critical", "loan": "critical", "lottery": "critical"},
    ),
    Rule(
        "GUARANTEED_RETURNS",
        "high",
        "Promises guaranteed or very high returns",
        "No legal investment guarantees fixed high profits. 'Double your money' offers are scams.",
        _p(
            r"\b(guaranteed|assured|fixed|100%)\b[^.!?\n]{0,25}\b(returns?|profits?|income|earning)",
            r"\b\d{1,3}\s*%\s*(daily|weekly|per\s+day|per\s+week|monthly)\b",
            r"\bdouble\s+(your|the)\s+money\b",
        ),
        boosts={"investment": "critical"},
    ),
    Rule(
        "TASK_JOB",
        "medium",
        "Offers easy money for simple online tasks",
        "'Like videos / rate hotels and earn' part-time jobs start with small payouts, then ask you to deposit money.",
        _p(
            r"\b(like|rate|review|subscribe)\b[^.!?\n]{0,25}\b(videos?|products?|hotels?|channels?|posts?)\b[^.!?\n]{0,40}\b(earn|paid|salary|income|₹|rs\.?|inr)",
            r"\b(part[\s-]?time|work\s+from\s+home|ghar\s+baithe)\b[^.!?\n]{0,40}\b(earn|₹|rs\.?|inr|per\s+day|daily)",
        ),
        boosts={"job": "high"},
    ),
    Rule(
        "UNUSUAL_PAYMENT_METHOD",
        "high",
        "Asks for payment by gift card or crypto",
        "Gift cards and crypto can't be reversed. Legitimate businesses don't demand them.",
        _p(
            r"\b(gift\s*card|amazon\s+pay\s+(gift\s+)?card|google\s+play\s+card|bitcoin|usdt|crypto\w*)\b[^.!?\n]{0,40}\b(pay|send|buy|transfer|deposit)",
            r"\b(pay|send|buy|transfer|deposit)\b[^.!?\n]{0,30}\b(gift\s*card|bitcoin|usdt|crypto\w*)\b",
        ),
    ),
    Rule(
        "UTILITY_DISCONNECTION",
        "high",
        "Threatens to cut your electricity, gas or phone tonight",
        "Fake 'electricity will be disconnected tonight, call this officer' messages lead to remote-access and payment scams.",
        _p(
            r"\b(electricity|power|bijli|light|gas|connection)\b[^.!?\n]{0,40}\b(disconnect\w*|cut|kat\w*)\b"
        ),
    ),
    Rule(
        "REFUND_OR_CASHBACK_LURE",
        "medium",
        "Offers a refund or cashback through a link",
        "Fake refund and cashback offers lead to pages that steal card details or start a payment instead.",
        _p(
            r"\b(refund|cashback|reward\s+points?)\b[^.!?\n]{0,50}\b(click|link|claim|pending|redeem|expir\w*)"
        ),
    ),
    Rule(
        "SECRECY",
        "medium",
        "Asks you to keep it secret",
        "Being told not to tell family, the bank or police is a strong sign of a scam.",
        _p(
            r"\b(don'?t|do\s+not)\s+(tell|inform|share\s+this\s+with)\b[^.!?\n]{0,30}\b(anyone|family|bank|police)",
            r"\bkeep\s+(this|it)\s+(secret|confidential)\b",
        ),
    ),
    Rule(
        "INSTANT_LOAN",
        "medium",
        "Offers an instant or pre-approved loan out of the blue",
        "Illegal loan apps lure people with instant loans, then harass them and misuse their contacts and photos.",
        _p(r"\b(instant|pre[\s-]?approved|without\s+(cibil|documents?))\b[^.!?\n]{0,20}\bloans?\b"),
        boosts={"loan": "high"},
    ),
    Rule(
        "PERSONAL_DOCUMENTS_REQUEST",
        "medium",
        "Asks for Aadhaar, PAN or bank details",
        "Sharing ID documents or bank details with strangers enables loans and accounts in your name.",
        _p(
            r"\b(send|share|upload|provide)\b[^.!?\n]{0,30}\b(aadhaar|aadhar|pan\s*card|bank\s+details|passbook|cancelled\s+cheque|photo\s+id)\b"
        ),
        negatable=True,
    ),
)


@dataclass(frozen=True)
class RuleHit:
    rule: Rule
    severity: Severity
    snippet: str


def run_rules(text: str, context: str) -> list[RuleHit]:
    hits: list[RuleHit] = []
    for rule in RULES:
        for pattern in rule.patterns:
            m = pattern.search(text)
            while m:
                before = text[max(0, m.start() - 40) : m.start()]
                if rule.negatable and _NEGATION.search(before):
                    m = pattern.search(text, m.end())
                    continue
                start, end = max(0, m.start() - 20), min(len(text), m.end() + 20)
                snippet = (
                    ("…" if start else "")
                    + text[start:end].strip()
                    + ("…" if end < len(text) else "")
                )
                hits.append(RuleHit(rule, rule.boosts.get(context, rule.severity), snippet[:200]))
                break
            if hits and hits[-1].rule is rule:
                break
    return hits
