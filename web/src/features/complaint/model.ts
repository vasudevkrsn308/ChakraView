/**
 * Cyber Complaint Assistant (PRD feature 21, J9). Runs entirely in the browser: nothing typed
 * here is sent to ChakraView. It PREPARES a complaint; filing happens at 1930 / cybercrime.gov.in.
 */

export type Scenario = "money" | "account" | "call" | "shopping" | "job_investment" | "other";

export const SCENARIOS: { value: Scenario; label: string; hint: string }[] = [
  { value: "money", label: "Money was taken from my account", hint: "UPI, bank transfer, card or wallet" },
  { value: "call", label: "A fake police, bank or official call", hint: "Including 'digital arrest' video calls" },
  { value: "job_investment", label: "A fake job, task or investment", hint: "Paid fees or deposits that never came back" },
  { value: "shopping", label: "An online shopping or delivery fraud", hint: "Paid but never received, fake shop or refund" },
  { value: "account", label: "My account was hacked or misused", hint: "WhatsApp, email, social media, or impersonation" },
  { value: "other", label: "Something else", hint: "Harassment, threats, or another online crime" },
];

export const CONTACT_METHODS = [
  "Phone call", "Video call", "SMS", "WhatsApp", "Telegram", "Email", "Website or app", "Instagram / Facebook", "Other",
] as const; // prettier-ignore

export type Payment = { amount: string; method: string; reference: string; when: string; toAccount: string };

export type ComplaintDraft = {
  scenario: Scenario | null;
  date: string;
  time: string;
  contactedVia: string[];
  moneyLost: boolean | null;
  bankOrApp: string;
  payments: Payment[];
  suspectPhones: string;
  suspectUpiOrAccounts: string;
  suspectLinks: string;
  suspectOther: string;
  description: string;
};

export const EMPTY_PAYMENT: Payment = { amount: "", method: "", reference: "", when: "", toAccount: "" };

export const EMPTY_DRAFT: ComplaintDraft = {
  scenario: null,
  date: "",
  time: "",
  contactedVia: [],
  moneyLost: null,
  bankOrApp: "",
  payments: [{ ...EMPTY_PAYMENT }],
  suspectPhones: "",
  suspectUpiOrAccounts: "",
  suspectLinks: "",
  suspectOther: "",
  description: "",
};

export const DESCRIPTION_PROMPTS = [
  "How did it start? (who contacted whom, and what they said they were)",
  "What did they ask you to do, and what did you do?",
  "When did you realise it was a scam?",
  "Anything else: names they used, documents they showed, apps they asked you to install",
];

const label = (s: Scenario | null) => SCENARIOS.find((x) => x.value === s)?.label ?? "Not specified";
const or = (v: string, fallback = "Not provided") => (v.trim() ? v.trim() : fallback);

export function totalAmount(d: ComplaintDraft): number {
  return d.payments.reduce((sum, p) => sum + (Number(p.amount.replace(/[^\d.]/g, "")) || 0), 0);
}

/** Plain-text summary for copying into the portal, reading out on a 1930 call, or printing. */
export function buildSummary(d: ComplaintDraft): string {
  const lines: string[] = [];
  lines.push("CYBERCRIME COMPLAINT – PREPARED SUMMARY");
  lines.push("(Prepared with ChakraView. Not yet filed: report at 1930 / cybercrime.gov.in)");
  lines.push("");
  lines.push(`Type of incident: ${label(d.scenario)}`);
  lines.push(`Date and time: ${or(d.date)}${d.time ? ` at ${d.time}` : ""}`);
  lines.push(`How they contacted me: ${d.contactedVia.length ? d.contactedVia.join(", ") : "Not provided"}`);
  lines.push("");
  if (d.moneyLost) {
    const total = totalAmount(d);
    lines.push("MONEY LOST");
    lines.push(`My bank / app: ${or(d.bankOrApp)}`);
    if (total > 0) lines.push(`Total lost: ₹${total.toLocaleString("en-IN")}`);
    d.payments
      .filter((p) => p.amount || p.reference || p.method || p.when || p.toAccount)
      .forEach((p, i) => {
        lines.push(`  Transaction ${i + 1}: ₹${or(p.amount, "?")} via ${or(p.method, "?")} on ${or(p.when, "?")}`);
        lines.push(`    Reference / UTR: ${or(p.reference)}`);
        lines.push(`    Paid to (UPI ID / account): ${or(p.toAccount)}`);
      });
    lines.push("");
  } else if (d.moneyLost === false) {
    lines.push("Money lost: No");
    lines.push("");
  }
  lines.push("ABOUT THE SUSPECT");
  lines.push(`Phone numbers: ${or(d.suspectPhones)}`);
  lines.push(`UPI IDs / bank accounts: ${or(d.suspectUpiOrAccounts)}`);
  lines.push(`Websites, links, apps: ${or(d.suspectLinks)}`);
  lines.push(`Other (names, social media, email): ${or(d.suspectOther)}`);
  lines.push("");
  lines.push("WHAT HAPPENED");
  lines.push(or(d.description));
  return lines.join("\n");
}

export function evidenceChecklist(d: ComplaintDraft): string[] {
  const items = [
    "Screenshots of the chats, messages or emails (with the sender's number or name visible)",
    "The scammer's phone numbers, profile links or website addresses",
    "Your call log showing their calls (screenshot)",
  ];
  if (d.moneyLost) {
    items.unshift(
      "Transaction reference (UTR) numbers and screenshots of each payment",
      "Your bank statement or SMS alerts showing the debits",
    );
  }
  if (d.scenario === "account") items.push("Emails or SMS about password, number or login changes");
  if (d.scenario === "shopping") items.push("The order page, invoice and the shop's website or profile");
  items.push("A government photo ID (you may be asked to verify your identity)");
  return items;
}
