import type { Lang } from "@/i18n/config";

/**
 * Safety checkup questions (owner request 2026-12-05). Answered in the browser only; nothing is
 * sent or stored. Weights reflect how much each habit cuts the most common Indian scams
 * (UPI collect/QR, OTP and KYC fraud, WhatsApp takeover, "digital arrest", fake apps).
 * The score describes habits, never safety: no result says "safe" (AGENTS.md §1).
 */
export type CheckupAnswer = "yes" | "no" | "unsure";

type GroupId = "phone" | "accounts" | "money" | "calls" | "happened";
type QuestionId =
  | "phone_lock" | "updates" | "official_apps" | "whatsapp_2sv" | "email_2sv" | "unique_password"
  | "txn_alerts" | "upi_receive" | "otp_never" | "digital_arrest" | "check_links" | "know_1930"; // prettier-ignore

const BASE: { id: QuestionId; group: GroupId; weight: 1 | 2 | 3; href?: string }[] = [
  { id: "phone_lock", group: "phone", weight: 3 },
  { id: "updates", group: "phone", weight: 2 },
  { id: "official_apps", group: "phone", weight: 2, href: "/guides/banking" },
  { id: "whatsapp_2sv", group: "accounts", weight: 3, href: "/guides/whatsapp" },
  { id: "email_2sv", group: "accounts", weight: 3 },
  { id: "unique_password", group: "accounts", weight: 3, href: "/tools/password" },
  { id: "txn_alerts", group: "money", weight: 2, href: "/guides/banking" },
  { id: "upi_receive", group: "money", weight: 3, href: "/learn/upi-receiving-vs-paying" },
  { id: "otp_never", group: "money", weight: 3, href: "/learn/otp-pin-password" },
  { id: "digital_arrest", group: "calls", weight: 3, href: "/learn/fake-calls-digital-arrest" },
  { id: "check_links", group: "calls", weight: 2, href: "/check?mode=link" },
  { id: "know_1930", group: "happened", weight: 2, href: "/help" },
];

type QText = { question: string; tip: string; linkLabel?: string };
type Texts = { groups: Record<GroupId, string>; questions: Record<QuestionId, QText> };

const TEXT: Record<Lang, Texts> = {
  en: {
    groups: { phone: "Your phone", accounts: "Accounts", money: "Money & UPI", calls: "Calls & messages", happened: "If something happens" },
    questions: {
      phone_lock: {
        question: "Does your phone lock with a PIN, pattern or fingerprint?",
        tip: "Set a screen lock in your phone's Settings. A lost phone without one opens your WhatsApp, email and bank SMS to anyone.",
      },
      updates: {
        question: "Do you install phone and app updates when they arrive?",
        tip: "Turn on automatic updates. Updates fix security holes that scam apps use.",
      },
      official_apps: {
        question: "Do you install apps only from the Play Store or App Store?",
        tip: "Never install an app from a link, APK file or a caller's instructions. Screen-sharing and fake bank apps are a common way money is stolen.",
        linkLabel: "Banking safety guide",
      },
      whatsapp_2sv: {
        question: "Is two-step verification turned on in WhatsApp?",
        tip: "In WhatsApp: Settings → Account → Two-step verification. It stops someone taking over your account with a stolen code.",
        linkLabel: "WhatsApp safety guide",
      },
      email_2sv: {
        question: "Is two-step login turned on for your main email?",
        tip: "Turn on two-step verification in your Google or email account settings. Your email can reset almost every other account.",
      },
      unique_password: {
        question: "Is your email password different from every other password you use?",
        tip: "Give your email its own strong password. If any other site leaks a reused password, scammers try it on your email first.",
        linkLabel: "Make a strong password",
      },
      txn_alerts: {
        question: "Do you get an SMS or app alert for every bank and UPI payment?",
        tip: "Turn on transaction alerts with your bank. Spotting a payment you didn't make within minutes is what gets money held.",
        linkLabel: "Banking safety guide",
      },
      upi_receive: {
        question: "Do you know that you never need to scan a QR code or enter your UPI PIN to receive money?",
        tip: "Entering your PIN or approving a 'collect request' always sends money out. Receiving money needs nothing from you.",
        linkLabel: "2-minute lesson",
      },
      otp_never: {
        question: "Would you refuse to share an OTP, even with someone saying they're from your bank?",
        tip: "No bank, police officer or company ever needs your OTP, PIN or password. Anyone asking is a scammer.",
        linkLabel: "2-minute lesson",
      },
      digital_arrest: {
        question: "Would you hang up on a video call from 'police' or 'CBI' saying you're under arrest and must pay?",
        tip: "There is no such thing as a 'digital arrest'. Real police never demand money on a call. Hang up and call 1930.",
        linkLabel: "2-minute lesson",
      },
      check_links: {
        question: "Do you check unexpected links (KYC, parcel, prize, job) before opening them?",
        tip: "Paste any unexpected link into ChakraView before you open it.",
        linkLabel: "Check a link",
      },
      know_1930: {
        question: "Do you and your family know to call 1930 straight away if money is lost?",
        tip: "Save 1930 in your phone and tell your family. Calling within the first hours gives the best chance of stopping the money.",
        linkLabel: "What to do if it happens",
      },
    },
  },
  hi: {
    groups: { phone: "आपका फ़ोन", accounts: "अकाउंट", money: "पैसा और UPI", calls: "कॉल और मैसेज", happened: "अगर कुछ हो जाए" },
    questions: {
      phone_lock: {
        question: "क्या आपका फ़ोन PIN, पैटर्न या फ़िंगरप्रिंट से लॉक होता है?",
        tip: "फ़ोन की सेटिंग में स्क्रीन लॉक लगाएँ। बिना लॉक का फ़ोन खो जाए, तो आपका WhatsApp, ईमेल और बैंक के SMS कोई भी देख सकता है।",
      },
      updates: {
        question: "क्या आप फ़ोन और ऐप के अपडेट आते ही डाल लेते हैं?",
        tip: "ऑटोमैटिक अपडेट चालू करें। अपडेट उन सुरक्षा कमियों को ठीक करते हैं जिनका फ़ायदा स्कैम वाले ऐप उठाते हैं।",
      },
      official_apps: {
        question: "क्या आप ऐप सिर्फ़ Play Store या App Store से ही डालते हैं?",
        tip: "किसी लिंक, APK फ़ाइल या कॉल करने वाले के कहने पर कभी कोई ऐप न डालें। स्क्रीन शेयर करने वाले और नकली बैंक ऐप पैसे चुराने का आम तरीका हैं।",
        linkLabel: "बैंकिंग सुरक्षा गाइड",
      },
      whatsapp_2sv: {
        question: "क्या WhatsApp में टू-स्टेप वेरिफ़िकेशन चालू है?",
        tip: "WhatsApp में: Settings → Account → Two-step verification। इससे कोई चुराए हुए कोड से आपका अकाउंट नहीं ले सकता।",
        linkLabel: "WhatsApp सुरक्षा गाइड",
      },
      email_2sv: {
        question: "क्या आपके मुख्य ईमेल पर टू-स्टेप लॉगिन चालू है?",
        tip: "अपने Google या ईमेल अकाउंट की सेटिंग में टू-स्टेप वेरिफ़िकेशन चालू करें। ईमेल से लगभग हर दूसरे अकाउंट का पासवर्ड बदला जा सकता है।",
      },
      unique_password: {
        question: "क्या आपके ईमेल का पासवर्ड आपके बाकी सभी पासवर्ड से अलग है?",
        tip: "ईमेल का अपना अलग, मज़बूत पासवर्ड रखें। अगर किसी दूसरी साइट से वही पासवर्ड लीक हुआ, तो ठग सबसे पहले उसे आपके ईमेल पर आज़माते हैं।",
        linkLabel: "मज़बूत पासवर्ड बनाएँ",
      },
      txn_alerts: {
        question: "क्या आपको हर बैंक और UPI पेमेंट का SMS या ऐप अलर्ट आता है?",
        tip: "अपने बैंक के साथ ट्रांज़ैक्शन अलर्ट चालू करें। जो पेमेंट आपने नहीं किया, उसे कुछ मिनटों में पकड़ लेने से ही पैसे रुक पाते हैं।",
        linkLabel: "बैंकिंग सुरक्षा गाइड",
      },
      upi_receive: {
        question: "क्या आप जानते हैं कि पैसे पाने के लिए कभी QR कोड स्कैन करने या UPI PIN डालने की ज़रूरत नहीं होती?",
        tip: "PIN डालने या 'collect request' मंज़ूर करने से हमेशा पैसे जाते हैं। पैसे पाने के लिए आपको कुछ नहीं करना पड़ता।",
        linkLabel: "2 मिनट का पाठ",
      },
      otp_never: {
        question: "क्या आप OTP बताने से मना कर देंगे, चाहे सामने वाला खुद को बैंक से बताए?",
        tip: "किसी बैंक, पुलिस अधिकारी या कंपनी को कभी आपका OTP, PIN या पासवर्ड नहीं चाहिए। जो माँगे, वह ठग है।",
        linkLabel: "2 मिनट का पाठ",
      },
      digital_arrest: {
        question: "अगर 'पुलिस' या 'CBI' वीडियो कॉल पर कहे कि आप गिरफ़्तार हैं और पैसे भरने होंगे, तो क्या आप फ़ोन काट देंगे?",
        tip: "'डिजिटल अरेस्ट' जैसी कोई चीज़ नहीं होती। असली पुलिस कभी कॉल पर पैसे नहीं माँगती। फ़ोन काटें और 1930 पर कॉल करें।",
        linkLabel: "2 मिनट का पाठ",
      },
      check_links: {
        question: "क्या आप अनचाहे लिंक (KYC, पार्सल, इनाम, नौकरी) खोलने से पहले उनकी जाँच करते हैं?",
        tip: "कोई भी अनचाहा लिंक खोलने से पहले उसे ChakraView में चिपकाकर जाँचें।",
        linkLabel: "लिंक जाँचें",
      },
      know_1930: {
        question: "क्या आप और आपका परिवार जानते हैं कि पैसे जाने पर तुरंत 1930 पर कॉल करना है?",
        tip: "1930 अपने फ़ोन में सेव करें और परिवार को बताएँ। शुरुआती कुछ घंटों में कॉल करने से पैसे रुकने की उम्मीद सबसे ज़्यादा होती है।",
        linkLabel: "अगर ऐसा हो जाए तो क्या करें",
      },
    },
  },
};

export type CheckupQuestion = {
  id: QuestionId;
  group: string;
  question: string;
  weight: 1 | 2 | 3;
  /** Shown when the answer is "no" or "not sure". */
  tip: string;
  link?: { href: string; label: string };
};

export function checkupFor(lang: Lang): CheckupQuestion[] {
  const t = TEXT[lang];
  return BASE.map((b) => {
    const q = t.questions[b.id];
    return {
      id: b.id,
      group: t.groups[b.group],
      question: q.question,
      weight: b.weight,
      tip: q.tip,
      ...(b.href && q.linkLabel ? { link: { href: b.href, label: q.linkLabel } } : {}),
    };
  });
}

export const QUESTION_COUNT = BASE.length;
export const MAX_POINTS = BASE.reduce((n, q) => n + q.weight, 0);

/** 0-100 from the answers: "yes" earns the question's weight; "no" and "not sure" earn nothing. */
export function scoreOf(answers: Record<string, CheckupAnswer>): number {
  const got = BASE.reduce((n, q) => n + (answers[q.id] === "yes" ? q.weight : 0), 0);
  return Math.round((got / MAX_POINTS) * 100);
}

/** Describes habits, not safety. Labels live in the dictionaries (checkup.bands). */
export function bandOf(score: number): "good" | "fair" | "weak" {
  return score >= 85 ? "good" : score >= 55 ? "fair" : "weak";
}
