"""Brands commonly impersonated in Indian scams, with their official registrable domains.

Used only to spot look-alikes: a brand word in an address whose real domain is NOT one of
the official ones. Keep conservative; add a domain only after confirming it is official.
"""

BRANDS: dict[str, tuple[str, ...]] = {
    "sbi": ("sbi.co.in", "onlinesbi.sbi", "sbi.bank.in", "sbicard.com", "yonobusiness.sbi"),
    "hdfc": ("hdfcbank.com", "hdfc.com", "hdfclife.com", "hdfcergo.com"),
    "icici": ("icicibank.com", "icicidirect.com", "iciciprulife.com", "icicilombard.com"),
    "axis": ("axisbank.com", "axisbank.co.in"),
    "kotak": ("kotak.com", "kotaksecurities.com"),
    "pnb": ("pnbindia.in", "netpnb.com"),
    "paytm": ("paytm.com", "paytmbank.com", "paytm.in"),
    "phonepe": ("phonepe.com",),
    "googlepay": ("google.com", "pay.google.com"),
    "bhim": ("bhimupi.org.in", "npci.org.in"),
    "npci": ("npci.org.in",),
    "uidai": ("uidai.gov.in",),
    "aadhaar": ("uidai.gov.in", "myaadhaar.uidai.gov.in"),
    "incometax": ("incometax.gov.in", "incometaxindia.gov.in"),
    "epfo": ("epfindia.gov.in",),
    "irctc": ("irctc.co.in",),
    "indiapost": ("indiapost.gov.in",),
    "amazon": ("amazon.in", "amazon.com", "amazonpay.in"),
    "flipkart": ("flipkart.com",),
    "whatsapp": ("whatsapp.com", "whatsapp.net"),
    "rbi": ("rbi.org.in",),
}

URL_SHORTENERS: frozenset[str] = frozenset(
    {
        "bit.ly", "tinyurl.com", "t.co", "goo.gl", "cutt.ly", "rb.gy", "is.gd", "ow.ly",
        "shorturl.at", "tiny.cc", "rebrand.ly", "t.ly", "s.id", "v.gd", "shorte.st", "bl.ink",
    }
)  # fmt: skip

# TLDs disproportionately used in phishing (cheap/free registration). A weak signal only.
SUSPICIOUS_TLDS: frozenset[str] = frozenset(
    {
        "top", "xyz", "click", "loan", "work", "gq", "tk", "ml", "cf", "ga", "zip", "mov",
        "country", "kim", "buzz", "rest", "fit", "support", "cyou", "icu", "sbs", "cfd", "monster",
    }
)  # fmt: skip

SENSITIVE_WORDS: tuple[str, ...] = (
    "login", "signin", "verify", "kyc", "update", "secure", "account", "otp", "reward",
    "refund", "claim", "bonus", "suspend", "unlock", "wallet", "aadhaar", "pan",
)  # fmt: skip
