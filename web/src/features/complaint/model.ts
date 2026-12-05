import type { Dict } from "@/i18n/dict";

/**
 * Cyber Complaint Assistant (PRD feature 21, J9). Runs entirely in the browser: nothing typed
 * here is sent to ChakraView. It PREPARES a complaint; filing happens at 1930 / cybercrime.gov.in.
 */

export type Scenario = "money" | "account" | "call" | "shopping" | "job_investment" | "other";

export const SCENARIOS: Scenario[] = ["money", "call", "job_investment", "shopping", "account", "other"];

export const CONTACT_METHODS = ["phone", "video", "sms", "whatsapp", "telegram", "email", "web", "social", "other"] as const;
export type ContactMethod = (typeof CONTACT_METHODS)[number];

export type Payment = { amount: string; method: string; reference: string; when: string; toAccount: string };

export type ComplaintDraft = {
  scenario: Scenario | null;
  date: string;
  time: string;
  contactedVia: ContactMethod[];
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

type T = Dict["complaint"];

export function totalAmount(d: ComplaintDraft): number {
  return d.payments.reduce((sum, p) => sum + (Number(p.amount.replace(/[^\d.]/g, "")) || 0), 0);
}

/**
 * Plain-text summary for copying into the portal, reading out on a 1930 call, or printing.
 * Written in the page language (cybercrime.gov.in accepts complaints in English and Hindi).
 */
export function buildSummary(d: ComplaintDraft, t: T, locale: string): string {
  const s = t.summary;
  const or = (v: string, fallback = s.notProvided) => (v.trim() ? v.trim() : fallback);
  const lines: string[] = [];
  lines.push(s.heading);
  lines.push(s.notFiled);
  lines.push("");
  lines.push(`${s.type}: ${d.scenario ? t.scenarios[d.scenario].label : s.notSpecified}`);
  lines.push(`${s.dateTime}: ${or(d.date)}${d.time ? ` ${s.at} ${d.time}` : ""}`);
  lines.push(`${s.contacted}: ${d.contactedVia.length ? d.contactedVia.map((m) => t.contact[m]).join(", ") : s.notProvided}`);
  lines.push("");
  if (d.moneyLost) {
    const total = totalAmount(d);
    lines.push(s.moneyLost);
    lines.push(`${s.myBank}: ${or(d.bankOrApp)}`);
    if (total > 0) lines.push(`${s.totalLost}: ₹${total.toLocaleString(locale)}`);
    d.payments
      .filter((p) => p.amount || p.reference || p.method || p.when || p.toAccount)
      .forEach((p, i) => {
        lines.push(`  ${s.transaction(i + 1, or(p.amount, "?"), or(p.method, "?"), or(p.when, "?"))}`);
        lines.push(`    ${s.reference}: ${or(p.reference)}`);
        lines.push(`    ${s.paidTo}: ${or(p.toAccount)}`);
      });
    lines.push("");
  } else if (d.moneyLost === false) {
    lines.push(s.noMoney);
    lines.push("");
  }
  lines.push(s.suspect);
  lines.push(`${s.phones}: ${or(d.suspectPhones)}`);
  lines.push(`${s.upi}: ${or(d.suspectUpiOrAccounts)}`);
  lines.push(`${s.links}: ${or(d.suspectLinks)}`);
  lines.push(`${s.other}: ${or(d.suspectOther)}`);
  lines.push("");
  lines.push(s.what);
  lines.push(or(d.description));
  return lines.join("\n");
}

export function evidenceChecklist(d: ComplaintDraft, t: T): string[] {
  const e = t.evidence;
  const items = [e.chats, e.contacts, e.callLog];
  if (d.moneyLost) items.unshift(e.utr, e.statement);
  if (d.scenario === "account") items.push(e.account);
  if (d.scenario === "shopping") items.push(e.shopping);
  items.push(e.id);
  return items;
}
