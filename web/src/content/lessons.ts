import type { Lang } from "@/i18n/config";
import { LESSONS_HI } from "./hi/lessons";
import { LESSONS_MR } from "./mr/lessons";
import { LESSONS_BN } from "./bn/lessons";
import { LESSONS_TA } from "./ta/lessons";
import { LESSONS_TE } from "./te/lessons";
import { LESSONS_GU } from "./gu/lessons";

/**
 * Learning Academy lessons (PRD feature 24; DESIGN.md §12 Learning Academy).
 * Each lesson: objective, explanation, a FICTIONAL example, practical takeaway, knowledge check.
 * Reviewed content, not generated at runtime. Example names/numbers/links are invented.
 */

export type QuizQuestion = {
  id: string;
  question: string;
  options: string[];
  answer: number; // index into options
  explanation: string;
};

export type Lesson = {
  slug: string;
  title: string;
  summary: string;
  level: "Beginner" | "Intermediate";
  minutes: number;
  category: "Phishing awareness" | "Financial fraud awareness" | "Account protection" | "Phone scams";
  objective: string;
  sections: { heading: string; body: string[] }[];
  example: { label: string; message: string; signs: string[] };
  takeaway: string[];
  quiz: QuizQuestion[];
};

export const LESSONS: Lesson[] = [
  {
    slug: "spot-a-phishing-message",
    title: "Spot a phishing message in 30 seconds",
    summary: "The four signs that give away most fake bank, delivery and KYC messages.",
    level: "Beginner",
    minutes: 5,
    category: "Phishing awareness",
    objective: "Recognise the common signs of a fake message before you tap anything.",
    sections: [
      {
        heading: "What phishing is",
        body: [
          "Phishing is a fake message that pretends to come from someone you trust, such as your bank, a delivery company or a government office, to make you click a link, share details or pay.",
          "It arrives by SMS, WhatsApp, email or social media. The message is designed to make you act fast, before you think.",
        ],
      },
      {
        heading: "The four giveaways",
        body: [
          "Panic: 'your account will be blocked today', 'KYC expired', 'final notice'.",
          "A request for secrets: OTP, UPI PIN, card number, CVV, passwords or ID documents.",
          "A link that doesn't match the real website: look-alike spellings, extra words, strange endings like .top or .xyz, or a short link that hides the destination.",
          "Something you didn't ask for: a prize, refund, job or parcel you weren't expecting.",
        ],
      },
      {
        heading: "Check without clicking",
        body: [
          "Don't use the link or phone number in the message. Open the official app, or type the website address yourself, or call the number printed on your card.",
          "If you're unsure, paste the message into ChakraView's checker before acting on it.",
        ],
      },
    ],
    example: {
      label: "Fictional example",
      message:
        "Dear Customer, your bank KYC has expired. Your account will be BLOCKED within 24 hours. Update now: http://kyc-update-bank.example-alerts.test",
      signs: [
        "Panic and a deadline (“BLOCKED within 24 hours”)",
        "The link's real website is example-alerts.test, not your bank's site",
        "Banks don't ask you to update KYC through a link in an SMS",
      ],
    },
    takeaway: [
      "Pause when a message creates panic.",
      "Never share OTPs, PINs or passwords: no genuine organisation asks.",
      "Go to the official app or website yourself instead of using the link.",
    ],
    quiz: [
      {
        id: "p1",
        question: "A message says your bank account will be blocked today unless you click a link. What should you do first?",
        options: ["Click quickly before it's blocked", "Open your bank's official app or call the number on your card", "Reply asking if it's real"],
        answer: 1,
        explanation: "Check through a channel you already trust. Replying or clicking only helps the scammer.",
      },
      {
        id: "p2",
        question: "Which link is most likely fake for a bank called ExampleBank (examplebank.com)?",
        options: ["https://www.examplebank.com/login", "https://examplebank.com.verify-account.example.test", "https://examplebank.com/help"],
        answer: 1,
        explanation: "The real website is the part just before the ending: here it's example.test, not examplebank.com. Brand names placed earlier in the address are a classic trick.",
      },
      {
        id: "p3",
        question: "Which of these will a genuine bank NEVER ask for?",
        options: ["Your OTP", "Your registered email address when you call them", "Your branch name"],
        answer: 0,
        explanation: "An OTP is a one-time key that approves something. Whoever has it can use it. No genuine organisation will ask you to share it.",
      },
    ],
  },
  {
    slug: "upi-receiving-vs-paying",
    title: "UPI: receiving money never needs your PIN",
    summary: "The one rule that stops most UPI scams, plus collect requests and QR codes explained.",
    level: "Beginner",
    minutes: 5,
    category: "Financial fraud awareness",
    objective: "Know exactly when your UPI PIN is needed, and when it's a trap.",
    sections: [
      {
        heading: "The golden rule",
        body: [
          "Your UPI PIN is only for sending money out of your account (or checking your balance in your own app). You never need it to receive money.",
          "If anyone asks you to enter your PIN or scan a QR code to 'receive' a payment, refund, prize or cashback, it is a scam: doing it sends your money to them.",
        ],
      },
      {
        heading: "Collect requests",
        body: [
          "A collect request is someone asking you to pay them. Your UPI app shows it as a request to pay, sometimes with a reassuring note like 'refund' or 'cashback'.",
          "Approving it with your PIN pays them. Decline requests you don't recognise.",
        ],
      },
      {
        heading: "QR codes",
        body: [
          "Scanning a QR code with a UPI app is for paying. Before you enter your PIN, read the name of who you're paying and the amount on screen.",
          "Shop QR stickers can be covered with a fraudster's sticker. Check the name shown matches the shop.",
        ],
      },
    ],
    example: {
      label: "Fictional example",
      message:
        "Hello, I am buying your old sofa from the listing. I have sent a QR code. Please scan it and enter your UPI PIN to receive ₹12,000 advance.",
      signs: [
        "Asks you to enter your PIN to 'receive' money: impossible, this sends money instead",
        "A buyer who 'pays' through a QR code they made",
        "Pressure to act quickly on an online marketplace deal",
      ],
    },
    takeaway: [
      "Receiving money never needs your PIN or a QR scan.",
      "Read who you're paying and the amount before entering your PIN.",
      "Decline collect requests you didn't expect.",
    ],
    quiz: [
      {
        id: "u1",
        question: "Someone says they've sent you a refund and you must enter your UPI PIN to receive it. Is this genuine?",
        options: ["Yes, refunds sometimes need a PIN", "No, entering the PIN would send money out"],
        answer: 1,
        explanation: "Money comes in automatically. A PIN is only needed to send money, so this is a scam.",
      },
      {
        id: "u2",
        question: "Your UPI app shows a request: 'Pay ₹4,999 to Cashback Desk'. You weren't expecting it. What do you do?",
        options: ["Approve it to get the cashback", "Decline it"],
        answer: 1,
        explanation: "It's a request for you to pay. The word 'cashback' is there to confuse you.",
      },
      {
        id: "u3",
        question: "You're paying at a shop by QR code. What should you check before entering your PIN?",
        options: ["Nothing, QR codes are always safe", "The name of who you're paying and the amount"],
        answer: 1,
        explanation: "Fraudsters sometimes stick their own QR code over the shop's. The name on screen tells you who really gets the money.",
      },
    ],
  },
  {
    slug: "otp-pin-password",
    title: "OTPs, PINs and passwords: what to never share",
    summary: "Why these codes are the keys to your money, and simple habits that keep them safe.",
    level: "Beginner",
    minutes: 4,
    category: "Account protection",
    objective: "Understand what each secret protects, and build habits that keep accounts safe.",
    sections: [
      {
        heading: "What each one does",
        body: [
          "OTP (one-time password): a short code that approves one action, like a payment or a login. Whoever has it can complete that action.",
          "PIN: your secret number for UPI, ATM or banking apps.",
          "Password: the key to your email, social media and banking. Your email password is especially important because it can reset all your other passwords.",
        ],
      },
      {
        heading: "Read the OTP message",
        body: [
          "Real OTP messages say what they're for, such as 'OTP for payment of ₹9,500 to …'. If someone asks you to share a code for a 'refund' or 'verification', read the message: it often reveals it's actually approving a payment.",
        ],
      },
      {
        heading: "Habits that protect you",
        body: [
          "Use a different password for each important account, and save them in your phone's password manager.",
          "Turn on two-step verification for email, WhatsApp and social media.",
          "Never share codes or PINs over calls, chats or screen-sharing, with anyone.",
        ],
      },
    ],
    example: {
      label: "Fictional example",
      message: "Hi, this is the delivery team. We sent you a 6-digit code to confirm your address. Please tell me the code so I can deliver your parcel.",
      signs: [
        "Asks you to share a code someone else triggered",
        "Delivery staff never need your OTP",
        "The code could be for logging into your WhatsApp or approving a payment",
      ],
    },
    takeaway: [
      "OTPs, PINs and passwords are for you only.",
      "Read what an OTP is for before you use it.",
      "Use different passwords and turn on two-step verification.",
    ],
    quiz: [
      {
        id: "o1",
        question: "A caller from 'customer care' asks for the OTP you just received to cancel an order. Should you share it?",
        options: ["Yes, they're from customer care", "No, never share an OTP"],
        answer: 1,
        explanation: "Anyone who has your OTP can complete whatever it was sent for: often a payment or a login.",
      },
      {
        id: "o2",
        question: "Which password matters most to protect?",
        options: ["Your email password", "A shopping site you used once"],
        answer: 0,
        explanation: "Your email can reset your other accounts' passwords, so it's the master key.",
      },
      {
        id: "o3",
        question: "What does two-step verification do?",
        options: ["Makes your password shorter", "Asks for a second proof, like a code on your phone, when someone signs in"],
        answer: 1,
        explanation: "Even if someone learns your password, they also need your phone.",
      },
    ],
  },
  {
    slug: "fake-calls-digital-arrest",
    title: "Fake calls and “digital arrest”",
    summary: "How phone and video-call scams use fear and authority, and how to end them safely.",
    level: "Intermediate",
    minutes: 6,
    category: "Phone scams",
    objective: "Recognise impersonation calls and know the safe way to respond.",
    sections: [
      {
        heading: "How these calls work",
        body: [
          "Callers pretend to be from a bank, courier, telecom company, police, CBI, customs or another authority. They say your parcel had drugs, your SIM will be blocked, or your bank account is linked to a crime.",
          "In a 'digital arrest' scam they keep you on a video call, sometimes in fake uniforms or offices, tell you not to tell anyone, and demand money to 'clear your name'.",
        ],
      },
      {
        heading: "Signs it's a scam",
        body: [
          "Threats of arrest or blocking, plus a demand for money or personal details.",
          "Being told to stay on the call, join a video call, or keep it secret from family.",
          "Asking you to install an app like AnyDesk or to share your screen.",
        ],
      },
      {
        heading: "The safe response",
        body: [
          "Hang up. You are allowed to end any call, whoever the caller claims to be.",
          "Call the organisation back on its official number from its website, or visit in person. Talk to someone you trust.",
          "If you paid or shared details, call 1930 and your bank immediately, then report at cybercrime.gov.in.",
        ],
      },
    ],
    example: {
      label: "Fictional example",
      message:
        "Caller: “This is the Cyber Crime Department. A parcel in your name with illegal items was seized. You are under digital arrest. Stay on this video call and do not tell your family. Transfer ₹50,000 for verification.”",
      signs: [
        "Threat of arrest over a call",
        "Demand for secrecy and to stay on the call",
        "Money demanded to 'verify' or 'clear' you",
      ],
    },
    takeaway: [
      "Real agencies don't arrest people over video calls or ask for money to close a case.",
      "Hang up, then verify through an official number.",
      "Tell someone you trust. Secrecy is what the scammer needs.",
    ],
    quiz: [
      {
        id: "c1",
        question: "A video caller in a police uniform says you're under 'digital arrest' and must pay to avoid jail. What is the right move?",
        options: ["Pay to be safe", "Hang up and tell someone you trust"],
        answer: 1,
        explanation: "'Digital arrest' is not a real legal process. Ending the call is always allowed.",
      },
      {
        id: "c2",
        question: "A 'bank' caller asks you to install AnyDesk to fix a problem. What could happen if you do?",
        options: ["They can see and control your phone, including your bank apps", "Nothing, it's only a support app"],
        answer: 0,
        explanation: "Screen-sharing apps give the caller control of your device. Banks never ask you to install them.",
      },
      {
        id: "c3",
        question: "You already paid a caller like this. What should you do first?",
        options: ["Wait a day to see if they call back", "Call 1930 and your bank right away"],
        answer: 1,
        explanation: "Reporting quickly gives the best chance of stopping the money from moving on.",
      },
    ],
  },
];

/** Lessons in a language (same slugs, quiz ids and answers in every language). */
export function lessonsFor(lang: Lang): Lesson[] {
  const by: Record<Lang, Lesson[]> = { en: LESSONS, hi: LESSONS_HI, mr: LESSONS_MR, bn: LESSONS_BN, ta: LESSONS_TA, te: LESSONS_TE, gu: LESSONS_GU };
  return by[lang];
}

export function getLesson(slug: string, lang: Lang = "en"): Lesson | undefined {
  return lessonsFor(lang).find((l) => l.slug === slug);
}
