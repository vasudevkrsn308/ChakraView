/**
 * Safety checkup questions (owner request 2026-12-05). Answered in the browser only; nothing is
 * sent or stored. Weights reflect how much each habit cuts the most common Indian scams
 * (UPI collect/QR, OTP and KYC fraud, WhatsApp takeover, "digital arrest", fake apps).
 * The score describes habits, never safety: no result says "safe" (AGENTS.md §1).
 */
export type CheckupAnswer = "yes" | "no" | "unsure";

export type CheckupQuestion = {
  id: string;
  group: string;
  question: string;
  weight: 1 | 2 | 3;
  /** Shown when the answer is "no" or "not sure". */
  tip: string;
  link?: { href: string; label: string };
};

export const CHECKUP: CheckupQuestion[] = [
  {
    id: "phone_lock",
    group: "Your phone",
    question: "Does your phone lock with a PIN, pattern or fingerprint?",
    weight: 3,
    tip: "Set a screen lock in your phone's Settings. A lost phone without one opens your WhatsApp, email and bank SMS to anyone.",
  },
  {
    id: "updates",
    group: "Your phone",
    question: "Do you install phone and app updates when they arrive?",
    weight: 2,
    tip: "Turn on automatic updates. Updates fix security holes that scam apps use.",
  },
  {
    id: "official_apps",
    group: "Your phone",
    question: "Do you install apps only from the Play Store or App Store?",
    weight: 2,
    tip: "Never install an app from a link, APK file or a caller's instructions. Screen-sharing and fake bank apps are a common way money is stolen.",
    link: { href: "/guides/banking", label: "Banking safety guide" },
  },
  {
    id: "whatsapp_2sv",
    group: "Accounts",
    question: "Is two-step verification turned on in WhatsApp?",
    weight: 3,
    tip: "In WhatsApp: Settings → Account → Two-step verification. It stops someone taking over your account with a stolen code.",
    link: { href: "/guides/whatsapp", label: "WhatsApp safety guide" },
  },
  {
    id: "email_2sv",
    group: "Accounts",
    question: "Is two-step login turned on for your main email?",
    weight: 3,
    tip: "Turn on two-step verification in your Google or email account settings. Your email can reset almost every other account.",
  },
  {
    id: "unique_password",
    group: "Accounts",
    question: "Is your email password different from every other password you use?",
    weight: 3,
    tip: "Give your email its own strong password. If any other site leaks a reused password, scammers try it on your email first.",
    link: { href: "/tools/password", label: "Make a strong password" },
  },
  {
    id: "txn_alerts",
    group: "Money & UPI",
    question: "Do you get an SMS or app alert for every bank and UPI payment?",
    weight: 2,
    tip: "Turn on transaction alerts with your bank. Spotting a payment you didn't make within minutes is what gets money held.",
    link: { href: "/guides/banking", label: "Banking safety guide" },
  },
  {
    id: "upi_receive",
    group: "Money & UPI",
    question: "Do you know that you never need to scan a QR code or enter your UPI PIN to receive money?",
    weight: 3,
    tip: "Entering your PIN or approving a 'collect request' always sends money out. Receiving money needs nothing from you.",
    link: { href: "/learn/upi-receiving-vs-paying", label: "2-minute lesson" },
  },
  {
    id: "otp_never",
    group: "Money & UPI",
    question: "Would you refuse to share an OTP, even with someone saying they're from your bank?",
    weight: 3,
    tip: "No bank, police officer or company ever needs your OTP, PIN or password. Anyone asking is a scammer.",
    link: { href: "/learn/otp-pin-password", label: "2-minute lesson" },
  },
  {
    id: "digital_arrest",
    group: "Calls & messages",
    question: "Would you hang up on a video call from 'police' or 'CBI' saying you're under arrest and must pay?",
    weight: 3,
    tip: "There is no such thing as a 'digital arrest'. Real police never demand money on a call. Hang up and call 1930.",
    link: { href: "/learn/fake-calls-digital-arrest", label: "2-minute lesson" },
  },
  {
    id: "check_links",
    group: "Calls & messages",
    question: "Do you check unexpected links (KYC, parcel, prize, job) before opening them?",
    weight: 2,
    tip: "Paste any unexpected link into ChakraView before you open it.",
    link: { href: "/check?mode=link", label: "Check a link" },
  },
  {
    id: "know_1930",
    group: "If something happens",
    question: "Do you and your family know to call 1930 straight away if money is lost?",
    weight: 2,
    tip: "Save 1930 in your phone and tell your family. Calling within the first hours gives the best chance of stopping the money.",
    link: { href: "/help", label: "What to do if it happens" },
  },
];

export const MAX_POINTS = CHECKUP.reduce((n, q) => n + q.weight, 0);

/** 0-100 from the answers: "yes" earns the question's weight; "no" and "not sure" earn nothing. */
export function scoreOf(answers: Record<string, CheckupAnswer>): number {
  const got = CHECKUP.reduce((n, q) => n + (answers[q.id] === "yes" ? q.weight : 0), 0);
  return Math.round((got / MAX_POINTS) * 100);
}

export type Band = { label: string; summary: string; tone: "good" | "fair" | "weak" };

/** Describes habits, not safety. */
export function bandOf(score: number): Band {
  if (score >= 85)
    return { label: "Strong habits", tone: "good", summary: "You've closed most of the doors scammers use. Keep it up, and share this with family." }; // prettier-ignore
  if (score >= 55)
    return { label: "Some gaps", tone: "fair", summary: "Good start. The tips below close the gaps that cause the most losses." }; // prettier-ignore
  return { label: "Several gaps", tone: "weak", summary: "A few quick settings would make you much harder to scam. Start with the first tip below." }; // prettier-ignore
}
