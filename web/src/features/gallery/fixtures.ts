import type { Assessment } from "@/lib/api/assessment";

/**
 * FICTIONAL demonstration data for the dev-only component gallery. Not real scans.
 * Domains use the reserved `.test` TLD. Every fixture has demo: true.
 */
const at = "2026-12-04T10:30:00+05:30";

export const criticalUrl: Assessment = {
  id: "demo-critical",
  input_kind: "url",
  context: "link",
  subject: {
    display: "https://kyc-update-bank.example-alerts.test/verify?acct=…",
    registrable_domain: "example-alerts.test",
  },
  classification: "critical",
  summary:
    "This link is on a phishing blocklist and imitates a bank login page. Do not open it or enter any details.",
  confidence: { level: "high", reasons: ["A threat-intelligence provider reported a match."] },
  indicators: [
    {
      code: "PROVIDER_PHISHING_MATCH",
      title: "Listed as phishing",
      explanation: "A threat-intelligence provider has this address on its phishing list.",
      severity: "critical",
      source_type: "provider",
    },
    {
      code: "BRAND_IN_SUBDOMAIN",
      title: "Bank name used in a look-alike address",
      explanation:
        "The words “kyc” and “bank” appear before the real domain, a common trick to look official.",
      severity: "high",
      source_type: "deterministic",
    },
  ],
  evidence: [
    {
      source_type: "provider",
      source_name: "Demo provider",
      finding: "Matched a phishing entry",
      detail: "threat_type=SOCIAL_ENGINEERING",
      observed_at: at,
    },
    {
      source_type: "deterministic",
      source_name: "URL structure check",
      finding: "Registrable domain differs from the brand words in the address",
      detail: "subdomain=kyc-update-bank · domain=example-alerts.test",
      observed_at: at,
    },
    {
      source_type: "ai_inference",
      source_name: "ChakraView AI",
      finding: "The path and wording resemble KYC-update scams targeting bank customers.",
      observed_at: at,
    },
  ],
  providers: [
    { name: "Demo provider", status: "match", category: "phishing", checked_at: at },
    { name: "Second demo provider", status: "no_match", checked_at: at },
  ],
  recommendations: [
    { priority: 1, text: "Don't open the link or enter any bank details, OTP or PIN." },
    { priority: 2, text: "If you already entered details, call your bank using the number on your card." },
    { priority: 3, text: "Report the message to your bank and delete it." },
  ],
  limitations: ["We did not open the website itself; results come from reputation lists and the address."],
  official_resources: [],
  demo: true,
  engine_version: "demo",
  analyzed_at: at,
};

export const unableToVerify: Assessment = {
  ...criticalUrl,
  id: "demo-unable",
  subject: { display: "https://shop-sale.example-store.test/", registrable_domain: "example-store.test" },
  classification: "unable_to_verify",
  summary:
    "We couldn't reach our reputation sources, so we can't say whether this link is known to be harmful.",
  confidence: {
    level: "low",
    reasons: ["Both reputation providers were unavailable.", "No AI interpretation was run."],
  },
  indicators: [],
  evidence: [],
  providers: [
    { name: "Demo provider", status: "timeout" },
    { name: "Second demo provider", status: "not_configured" },
  ],
  recommendations: [
    { priority: 1, text: "Wait and try again in a few minutes." },
    { priority: 2, text: "Until then, treat the link with caution and don't enter personal details." },
  ],
  limitations: [
    "Demo provider timed out after 3 seconds.",
    "Second demo provider is not configured on this server.",
  ],
};

export const noKnownThreat: Assessment = {
  ...criticalUrl,
  id: "demo-none",
  subject: { display: "https://www.example.test/", registrable_domain: "example.test" },
  classification: "no_known_threat",
  summary:
    "Our checks didn't find this link on any threat list or show common scam patterns. That isn't a guarantee it is safe.",
  confidence: { level: "medium", reasons: ["Not being on a list doesn't prove a site is trustworthy."] },
  indicators: [],
  evidence: [
    {
      source_type: "provider",
      source_name: "Demo provider",
      finding: "No match on threat lists",
      observed_at: at,
    },
  ],
  providers: [
    { name: "Demo provider", status: "no_match", checked_at: at },
    { name: "Second demo provider", status: "skipped_cached", cache_age_s: 600 },
  ],
  recommendations: [
    { priority: 1, text: "If you weren't expecting this link, check with the sender another way before you use it." },
  ],
  limitations: ["New scam sites can appear before lists catch up."],
};
