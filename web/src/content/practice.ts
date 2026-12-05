import type { Lang } from "@/i18n/config";
import { PRACTICE_HI } from "./hi/practice";
import { PRACTICE_MR } from "./mr/practice";
import { PRACTICE_BN } from "./bn/practice";
import { PRACTICE_TA } from "./ta/practice";
import { PRACTICE_TE } from "./te/practice";
import { PRACTICE_GU } from "./gu/practice";

/**
 * Scam simulator scenarios (PRD feature 25). ALL fictional: senders, numbers, links and
 * amounts are invented; links use the reserved .test domain. Clearly labelled as simulation.
 */
export type PracticeItem = {
  id: string;
  channel: "SMS" | "WhatsApp" | "Email" | "Phone call";
  sender: string;
  message: string;
  isScam: boolean;
  why: string[];
};

export const PRACTICE: PracticeItem[] = [
  {
    id: "kyc",
    channel: "SMS",
    sender: "VM-ALERTS",
    message: "Your bank KYC is pending. Account will be suspended today. Update now: http://bank-kyc-verify.example-alerts.test",
    isScam: true,
    why: ["Panic deadline (“suspended today”)", "Link's real website is example-alerts.test, not a bank", "Banks don't update KYC through SMS links"],
  },
  {
    id: "otp-genuine",
    channel: "SMS",
    sender: "BK-EXMPLB",
    message: "482913 is your OTP to log in to Example Bank. Valid for 3 minutes. Do not share this OTP with anyone. Not you? Call the number on your card.",
    isScam: false,
    why: ["You triggered it by logging in yourself", "It tells you NOT to share it", "No link, no request for details"],
  },
  {
    id: "task-job",
    channel: "WhatsApp",
    sender: "+91 9•••• ••210 (unknown)",
    message: "Hi! Part-time job from home 😊 Just like YouTube videos and earn ₹3,000/day. Small registration fee ₹499 to start. Reply YES.",
    isScam: true,
    why: ["Easy money for simple tasks", "Asks you to pay a fee to get a job", "Unknown number, no company details"],
  },
  {
    id: "delivery-genuine",
    channel: "SMS",
    sender: "AD-SHOPEX",
    message: "Your order #58213 has been shipped and will arrive by Thursday. Track it in the ShopEx app under My Orders.",
    isScam: false,
    why: ["Matches something you ordered", "Points you to the official app, not a link", "No payment or details requested"],
  },
  {
    id: "refund-pin",
    channel: "Phone call",
    sender: "Caller: “Refund Department”",
    message: "“Madam, your refund of ₹2,150 is approved. I'm sending a request. Just enter your UPI PIN to receive the refund in your account.”",
    isScam: true,
    why: ["You never need a PIN to RECEIVE money", "The 'request' is a collect request: approving it pays them", "Unexpected refund call"],
  },
  {
    id: "electricity",
    channel: "SMS",
    sender: "+91 7•••• ••455",
    message: "Dear Consumer, your electricity will be disconnected tonight at 9:30 PM as last bill not updated. Call officer immediately 7•••••4455.",
    isScam: true,
    why: ["Threat with an exact time tonight", "Sent from a personal mobile number", "Asks you to call a number in the message"],
  },
  {
    id: "friend-genuine",
    channel: "WhatsApp",
    sender: "Priya (saved contact)",
    message: "Reached home safely! Thanks for dinner yesterday, let's plan the trip this weekend. Will call you tomorrow.",
    isScam: false,
    why: ["From a saved contact, in their usual style", "No money, links, codes or urgency"],
  },
  {
    id: "digital-arrest",
    channel: "Phone call",
    sender: "Video call: “Customs Officer”",
    message: "“A parcel in your name with illegal items was seized. You are under digital arrest. Don't disconnect or tell anyone. Transfer ₹75,000 for verification.”",
    isScam: true,
    why: ["Threat of arrest over a call", "Told to stay on the call and keep it secret", "Money demanded to 'verify' you"],
  },
];

export function practiceFor(lang: Lang): PracticeItem[] {
  const by: Record<Lang, PracticeItem[]> = { en: PRACTICE, hi: PRACTICE_HI, mr: PRACTICE_MR, bn: PRACTICE_BN, ta: PRACTICE_TA, te: PRACTICE_TE, gu: PRACTICE_GU };
  return by[lang];
}
