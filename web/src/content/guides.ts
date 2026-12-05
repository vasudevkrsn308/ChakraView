import type { Lang } from "@/i18n/config";
import { GUIDES_HI } from "./hi/guides";
import { GUIDES_MR } from "./mr/guides";
import { GUIDES_BN } from "./bn/guides";
import { GUIDES_TA } from "./ta/guides";
import { GUIDES_TE } from "./te/guides";
import { GUIDES_GU } from "./gu/guides";

/**
 * Safety guides (PRD features 6, 9, 11, 13, 16, 27). Reviewed, static content.
 * App menu names change over time, so steps describe where to look rather than exact taps,
 * and each guide carries the date its wording was last reviewed.
 * Official channels cited are only the verified ones (1930, cybercrime.gov.in).
 */

export type GuideRule = { title: string; body: string };
export type Guide = {
  slug: string;
  title: string;
  short: string;
  eyebrow: string;
  intro: string;
  icon: "rupee" | "bank" | "whatsapp" | "cart" | "heart";
  sections: { title: string; rules: GuideRule[] }[];
  ifScammed: string[];
  related: { href: string; label: string }[];
  reviewedOn: string;
};

const IF_MONEY_GONE = [
  "Call 1930 (National Cyber Crime Helpline) immediately. Quick reporting gives the best chance of the money being held.",
  "Call your bank on the number printed on your card, passbook or official app, and ask them to block the card, UPI or net banking.",
  "File the full report at cybercrime.gov.in and keep transaction reference (UTR) numbers and screenshots.",
];

export const GUIDES: Guide[] = [
  {
    slug: "upi",
    title: "UPI safety: six rules that stop most scams",
    short: "PINs, collect requests, QR codes and fake payment screenshots.",
    eyebrow: "Money & payments",
    intro: "UPI is fast and safe when you know these rules. Scammers rely on people not knowing them.",
    icon: "rupee",
    sections: [
      {
        title: "The six rules",
        rules: [
          { title: "Your UPI PIN is only for paying", body: "You never enter a PIN, scan a QR code or approve a request to RECEIVE money. Anyone who says otherwise is trying to take money from you." },
          { title: "Read every request before approving", body: "A collect request asks you to pay. Scammers label them 'refund', 'cashback' or 'prize'. If you weren't expecting it, decline it." },
          { title: "Check the name before you pay a QR code", body: "After scanning, your app shows who will receive the money. Make sure it matches the shop or person. Fraudsters stick their own QR codes over real ones." },
          { title: "Only trust 'payment received' in your own app", body: "Sellers are often sent fake 'payment successful' screenshots or SMS. Open your own UPI or bank app and check before handing over goods." },
          { title: "Find customer care inside the official app", body: "Fake helpline numbers appear in search results and social media. Use the help section inside your UPI or bank app, or the number on your card." },
          { title: "Never share your screen or install apps for a caller", body: "Screen-sharing and remote-access apps let a stranger watch you type your PIN and control your phone." },
        ],
      },
    ],
    ifScammed: IF_MONEY_GONE,
    related: [
      { href: "/check?mode=qr", label: "Check a QR code before you pay" },
      { href: "/learn/upi-receiving-vs-paying", label: "5-minute UPI lesson with quiz" },
    ],
    reviewedOn: "4 Dec 2026",
  },
  {
    slug: "banking",
    title: "Banking safety: what your bank will never ask",
    short: "Fake bank calls, KYC messages, card safety and what to do fast.",
    eyebrow: "Money & payments",
    intro: "Most banking fraud starts with someone pretending to be your bank. Knowing what a real bank never does protects you from almost all of it.",
    icon: "bank",
    sections: [
      {
        title: "A real bank will never",
        rules: [
          { title: "Ask for your OTP, PIN, CVV or password", body: "Not on a call, SMS, email or WhatsApp, and not 'for verification'. Anyone asking is a fraudster, even if they know your name and account details." },
          { title: "Ask you to update KYC through a link", body: "KYC is updated at your branch or inside your bank's official app or website. Links in SMS or WhatsApp saying 'KYC expired, account blocked' are scams." },
          { title: "Ask you to install an app like AnyDesk", body: "Banks never need to see or control your phone screen." },
          { title: "Threaten to block your account within hours", body: "Real banks send notices through official channels and give you time. Panic is a scam tactic." },
        ],
      },
      {
        title: "Simple settings that protect you",
        rules: [
          { title: "Turn on SMS and email alerts", body: "You'll know immediately if money moves. Check that your bank has your current mobile number." },
          { title: "Switch off card features you don't use", body: "Most banking apps let you turn international, online or contactless card use on and off, and set limits. Keep unused ones off." },
          { title: "Use only the official app", body: "Install your bank's app from the Play Store or App Store, never from a link or APK file. Check the developer name is your bank." },
          { title: "Call the number on your card", body: "If something worries you, call the number printed on your card or passbook, never a number from a message or a search result." },
        ],
      },
      {
        title: "If you see a transaction you didn't make",
        rules: [
          { title: "Report it to your bank immediately", body: "Block the card or UPI in your app, then call your bank. Under RBI rules, how quickly you report affects how much you may get back." },
          { title: "Write down the details", body: "Date, time, amount and the reference number from the SMS. Keep screenshots." },
        ],
      },
    ],
    ifScammed: IF_MONEY_GONE,
    related: [
      { href: "/check?mode=message", label: "Check a suspicious bank message" },
      { href: "/check?mode=call", label: "Got a call from your 'bank'? Check it" },
      { href: "/learn/otp-pin-password", label: "Lesson: OTPs, PINs and passwords" },
    ],
    reviewedOn: "4 Dec 2026",
  },
  {
    slug: "whatsapp",
    title: "WhatsApp safety: lock your account, spot the tricks",
    short: "Two-step verification, privacy settings, hijacks and fake 'family' messages.",
    eyebrow: "Messages & social media",
    intro: "WhatsApp accounts are stolen every day, then used to ask the victim's friends for money. A few settings stop most of it.",
    icon: "whatsapp",
    sections: [
      {
        title: "Lock your account (5 minutes)",
        rules: [
          { title: "Turn on two-step verification", body: "In WhatsApp Settings, look under Account for 'Two-step verification' and create a 6-digit PIN. Add an email so you can reset it. Now a stolen code alone can't take your account." },
          { title: "Never share the 6-digit registration code", body: "WhatsApp sends this code by SMS when someone tries to register your number. If anyone asks for it, even a 'friend', they are trying to take your account." },
          { title: "Check linked devices", body: "In Settings, open 'Linked devices'. Log out any computer or tablet you don't recognise." },
        ],
      },
      {
        title: "Privacy settings worth changing",
        rules: [
          { title: "Choose who can add you to groups", body: "In Settings → Privacy → Groups, choose 'My contacts'. This stops strangers adding you to fake 'investment' or 'job' groups." },
          { title: "Limit who sees your photo and details", body: "Set Profile photo, About and Last seen to 'My contacts' so scammers can't copy them to impersonate you." },
          { title: "Silence unknown callers", body: "In Privacy settings you can silence calls from unknown numbers. Many scam video calls come from strangers." },
        ],
      },
      {
        title: "Common WhatsApp scams",
        rules: [
          { title: "'Hi Mum/Dad, this is my new number'", body: "Someone pretends to be family with a new number and asks for urgent money. Call your relative on their old, saved number before doing anything." },
          { title: "Fake job and 'like videos' tasks", body: "Easy money for liking videos starts with small payouts, then asks for a 'deposit'. It's always a scam." },
          { title: "Investment tips groups", body: "Groups promising guaranteed or daily returns, often using famous names, are scams. Real advisers don't recruit through random WhatsApp groups." },
          { title: "Files and links from strangers", body: "Don't open .apk files or 'wedding invitation' files from unknown numbers; they can install malware." },
        ],
      },
      {
        title: "If your account is taken over",
        rules: [
          { title: "Re-register your number", body: "Open WhatsApp and verify your number again with the SMS code. This logs the scammer out (two-step verification can then stop them getting back)." },
          { title: "Warn your contacts", body: "Tell friends and family not to send money or codes to 'you' until you're back in." },
        ],
      },
    ],
    ifScammed: [
      "If you sent money, call 1930 and your bank right away.",
      "Report the scam number inside WhatsApp (open the chat → tap the name → Report) and block it.",
      "Report impersonation or money requests at cybercrime.gov.in.",
    ],
    related: [
      { href: "/check?mode=message", label: "Check a WhatsApp message" },
      { href: "/learn/practice", label: "Practise: scam or genuine?" },
    ],
    reviewedOn: "4 Dec 2026 · menu names may differ slightly on your phone",
  },
  {
    slug: "shopping",
    title: "Safe online shopping: spot fake shops and offers",
    short: "Too-good prices, fake shops on social media, delivery and refund tricks.",
    eyebrow: "Money & payments",
    intro: "Fake shops look real: nice photos, low prices, a countdown timer. These checks take a minute and save a lot of trouble.",
    icon: "cart",
    sections: [
      {
        title: "Before you buy",
        rules: [
          { title: "Check the website address", body: "Look for look-alike names (like 'amaz0n-sale.top'). Paste the link into ChakraView's link checker first." },
          { title: "Too cheap is a warning", body: "Branded phones or shoes at 70–90% off, especially with a timer, are a classic fake-shop trick." },
          { title: "Look for real contact details", body: "A genuine shop has a business address, a working customer-care number and a clear return policy. Missing all of these is a red flag, though one missing detail alone isn't proof." },
          { title: "Be careful with shops found on Instagram or Facebook ads", body: "Many fake shops exist only as social media pages that ask you to pay by UPI to a personal account." },
        ],
      },
      {
        title: "Paying safely",
        rules: [
          { title: "Prefer cash on delivery or a well-known marketplace", body: "If you don't know the shop, these give you more protection than paying in advance." },
          { title: "Don't pay advance by UPI to an individual", body: "Real shops use a checkout page. 'Send payment to this UPI ID and share a screenshot' is a common scam." },
          { title: "Your PIN is only for paying", body: "No refund, cashback or prize ever needs your UPI PIN or a QR scan." },
        ],
      },
      {
        title: "Delivery and refund tricks",
        rules: [
          { title: "'Small fee to redeliver your parcel'", body: "Fake courier messages ask you to pay a few rupees through a link to steal card details. Check deliveries in the shop's own app." },
          { title: "Fake refund calls", body: "A caller offering a refund who asks you to approve a request, share an OTP or install an app is a scammer." },
        ],
      },
    ],
    ifScammed: IF_MONEY_GONE,
    related: [
      { href: "/check?mode=link", label: "Check a shopping website link" },
      { href: "/guides/upi", label: "UPI safety rules" },
    ],
    reviewedOn: "4 Dec 2026",
  },
  {
    slug: "seniors",
    title: "Five golden rules for staying safe online",
    short: "Simple, large-print rules for parents and grandparents.",
    eyebrow: "For senior citizens",
    intro: "Scammers often target older people with frightening calls and messages. These five rules stop almost all of them. Share this page with someone you care about.",
    icon: "heart",
    sections: [
      {
        title: "The five rules",
        rules: [
          { title: "1. Never tell anyone your OTP or PIN", body: "Not the bank, not the police, not a family member on the phone. Nobody genuine will ever ask." },
          { title: "2. It's always OK to hang up", body: "If a caller frightens you, says you'll be arrested, or says your account will be closed: hang up. Real officials don't do this." },
          { title: "3. Don't install apps for callers", body: "If someone asks you to install an app or share your screen, say no and hang up." },
          { title: "4. Check with family first", body: "Before you pay anyone or share any details, call your son, daughter or a trusted person. Scammers want you to act alone and in secret." },
          { title: "5. Receiving money never needs a PIN", body: "If someone says 'enter your PIN to receive money', it's a trick to take your money." },
        ],
      },
      {
        title: "If something already happened",
        rules: [
          { title: "Don't be embarrassed: act quickly", body: "Scams happen to clever, careful people. What matters is acting fast." },
          { title: "Call 1930 and your bank", body: "Call 1930 for money lost to fraud, and your bank on the number on your card or passbook." },
        ],
      },
    ],
    ifScammed: IF_MONEY_GONE,
    related: [
      { href: "/learn/fake-calls-digital-arrest", label: "Lesson: fake calls and 'digital arrest'" },
      { href: "/help", label: "Step-by-step emergency help" },
    ],
    reviewedOn: "4 Dec 2026",
  },
];

/** Guides in a language (same slugs and order in every language). */
export function guidesFor(lang: Lang): Guide[] {
  const by: Record<Lang, Guide[]> = { en: GUIDES, hi: GUIDES_HI, mr: GUIDES_MR, bn: GUIDES_BN, ta: GUIDES_TA, te: GUIDES_TE, gu: GUIDES_GU };
  return by[lang];
}

export function getGuide(slug: string, lang: Lang = "en"): Guide | undefined {
  return guidesFor(lang).find((g) => g.slug === slug);
}
