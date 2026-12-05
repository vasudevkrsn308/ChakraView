import type { Lang } from "@/i18n/config";

/** Emergency steps on /help, per language. Scenario ids are stable (used as page anchors). */
export type Scenario = {
  id: string;
  title: string;
  now: string[];
  day: string[];
  keep: string[];
};

const SCENARIOS: Record<Lang, Scenario[]> = {
  en: [
  {
    id: "money-lost",
    title: "Money left my account (UPI, card or bank transfer)",
    now: [
      "Call 1930 (National Cyber Crime Helpline) immediately. Reporting within the first hours gives the best chance of the money being held.",
      "Call your bank on the number printed on your card, passbook or official app and ask them to block the card or UPI and raise a fraud complaint.",
      "Don't send more money to anyone who promises to 'reverse' or 'recover' it. That is a second scam.",
    ],
    day: [
      "File the full complaint at cybercrime.gov.in, using the acknowledgement number you get from 1930.",
      "Write down the time, amount, UPI ID or account it went to, and the transaction reference number.",
    ],
    keep: ["Screenshots of messages and payment screens", "Transaction reference (UTR) numbers", "Phone numbers, UPI IDs and links used by the scammer"],
  },
  {
    id: "otp-shared",
    title: "I shared an OTP, PIN or card details",
    now: [
      "Call your bank right away and ask them to block the card, UPI or net banking that the code was for.",
      "Change your UPI PIN and net-banking password from your own app (not from any link you were sent).",
      "If any money has already gone, call 1930 now.",
    ],
    day: ["Check your bank statement and SMS alerts for payments you didn't make.", "Report at cybercrime.gov.in if money was taken or someone tried to."],
    keep: ["The message or call details", "The time you shared the code"],
  },
  {
    id: "remote-app",
    title: "I installed an app because someone asked me to",
    now: [
      "Turn on flight mode or switch off mobile data and Wi-Fi to cut the scammer's connection.",
      "Uninstall the app (AnyDesk, TeamViewer, QuickSupport, or any app sent as a file/link).",
      "From a different phone, call your bank and ask them to block net banking, UPI and cards.",
    ],
    day: [
      "Change passwords for banking, email and UPI apps, from a device you trust.",
      "If money was taken, call 1930 and report at cybercrime.gov.in.",
      "If the app came as an .apk file, consider resetting the phone after backing up photos.",
    ],
    keep: ["The app's name", "The caller's number", "Screenshots of the conversation"],
  },
  {
    id: "account-taken",
    title: "My WhatsApp, email or social media account was taken over",
    now: [
      "Try to sign in and use 'Forgot password' or re-register your number (for WhatsApp) to kick the scammer out.",
      "Tell your contacts not to send money or codes to 'you'. Scammers message friends asking for help.",
    ],
    day: [
      "Turn on two-step verification on every account once you're back in.",
      "Use the platform's official 'hacked account' help page to recover it if you can't sign in.",
      "Report impersonation at cybercrime.gov.in if money was requested from your contacts.",
    ],
    keep: ["Messages sent from your account", "Emails about password or number changes"],
  },
  {
    id: "digital-arrest",
    title: "Someone claiming to be police, CBI or customs is threatening me",
    now: [
      "Hang up, or end the video call. Real police don't arrest people over video calls or ask for money to close a case.",
      "Don't pay, don't share Aadhaar or bank details, and don't stay on the call however frightening it sounds.",
      "Talk to a family member or someone you trust straight away. Scammers depend on you staying alone and secret.",
    ],
    day: ["Report the number at cybercrime.gov.in.", "If you paid anything, call 1930 immediately."],
    keep: ["The phone number and any IDs or documents they showed", "Screenshots or recordings if you have them"],
  },
  {
    id: "lost-phone",
    title: "My phone was lost or stolen",
    now: [
      "Call your mobile operator to block the SIM so nobody can receive your OTPs.",
      "Call your bank to block UPI and mobile banking linked to that number.",
      "Use your phone maker's 'find my device' service to lock or erase the phone.",
    ],
    day: ["File a police report: you'll need it for a replacement SIM and insurance.", "Change passwords for email and banking from another device."],
    keep: ["The phone's IMEI number (on the box or bill)", "The police report number"],
  },
],
  hi: [
  {
    id: "money-lost",
    title: "मेरे खाते से पैसे चले गए (UPI, कार्ड या बैंक ट्रांसफ़र)",
    now: [
      "तुरंत 1930 (राष्ट्रीय साइबर अपराध हेल्पलाइन) पर कॉल करें। शुरुआती कुछ घंटों में शिकायत करने से पैसे रुकने की उम्मीद सबसे ज़्यादा होती है।",
      "अपने कार्ड, पासबुक या बैंक के आधिकारिक ऐप पर लिखे नंबर पर बैंक को कॉल करें और कार्ड या UPI ब्लॉक करवाकर धोखाधड़ी की शिकायत दर्ज करवाएँ।",
      "जो कोई पैसे 'वापस' या 'रिकवर' करवाने का वादा करे, उसे और पैसे न भेजें। वह दूसरा स्कैम है।",
    ],
    day: [
      "1930 से मिले शिकायत नंबर के साथ cybercrime.gov.in पर पूरी शिकायत दर्ज करें।",
      "समय, रकम, जिस UPI ID या खाते में पैसे गए, और ट्रांज़ैक्शन रेफ़रेंस नंबर लिख लें।",
    ],
    keep: ["मैसेज और पेमेंट स्क्रीन के स्क्रीनशॉट", "ट्रांज़ैक्शन रेफ़रेंस (UTR) नंबर", "ठग के फ़ोन नंबर, UPI ID और लिंक"],
  },
  {
    id: "otp-shared",
    title: "मैंने OTP, PIN या कार्ड की जानकारी बता दी",
    now: [
      "तुरंत बैंक को कॉल करें और जिस कार्ड, UPI या नेट बैंकिंग का कोड था, उसे ब्लॉक करवाएँ।",
      "अपना UPI PIN और नेट बैंकिंग पासवर्ड अपने ही ऐप से बदलें (किसी भेजे गए लिंक से नहीं)।",
      "अगर कुछ पैसे जा चुके हैं, तो अभी 1930 पर कॉल करें।",
    ],
    day: ["अपने बैंक स्टेटमेंट और SMS अलर्ट में वे पेमेंट देखें जो आपने नहीं किए।", "अगर पैसे गए या किसी ने कोशिश की, तो cybercrime.gov.in पर शिकायत करें।"],
    keep: ["मैसेज या कॉल की जानकारी", "आपने कोड किस समय बताया"],
  },
  {
    id: "remote-app",
    title: "किसी के कहने पर मैंने कोई ऐप डाल लिया",
    now: [
      "फ़्लाइट मोड चालू करें या मोबाइल डेटा और Wi-Fi बंद करें, ताकि ठग का कनेक्शन कट जाए।",
      "वह ऐप हटा दें (AnyDesk, TeamViewer, QuickSupport, या फ़ाइल/लिंक से भेजा गया कोई भी ऐप)।",
      "किसी दूसरे फ़ोन से बैंक को कॉल करें और नेट बैंकिंग, UPI और कार्ड ब्लॉक करवाएँ।",
    ],
    day: [
      "किसी भरोसेमंद डिवाइस से बैंकिंग, ईमेल और UPI ऐप के पासवर्ड बदलें।",
      "अगर पैसे गए हैं, तो 1930 पर कॉल करें और cybercrime.gov.in पर शिकायत करें।",
      "अगर ऐप .apk फ़ाइल से आया था, तो फ़ोटो का बैकअप लेकर फ़ोन रीसेट करने के बारे में सोचें।",
    ],
    keep: ["ऐप का नाम", "कॉल करने वाले का नंबर", "बातचीत के स्क्रीनशॉट"],
  },
  {
    id: "account-taken",
    title: "मेरा WhatsApp, ईमेल या सोशल मीडिया अकाउंट किसी ने ले लिया",
    now: [
      "साइन इन करके 'Forgot password' इस्तेमाल करें, या (WhatsApp के लिए) अपना नंबर दोबारा रजिस्टर करें, ताकि ठग बाहर हो जाए।",
      "अपने कॉन्टैक्ट्स को बताएँ कि 'आपके' नाम से आए मैसेज पर पैसे या कोड न भेजें। ठग दोस्तों को मदद के नाम पर मैसेज करते हैं।",
    ],
    day: [
      "अकाउंट वापस मिलते ही हर अकाउंट पर टू-स्टेप वेरिफ़िकेशन चालू करें।",
      "अगर साइन इन नहीं हो पा रहा, तो उस प्लेटफ़ॉर्म के आधिकारिक 'hacked account' मदद पेज से अकाउंट वापस पाएँ।",
      "अगर आपके कॉन्टैक्ट्स से पैसे माँगे गए, तो cybercrime.gov.in पर आपके नाम के गलत इस्तेमाल की शिकायत करें।",
    ],
    keep: ["आपके अकाउंट से भेजे गए मैसेज", "पासवर्ड या नंबर बदलने वाले ईमेल"],
  },
  {
    id: "digital-arrest",
    title: "कोई खुद को पुलिस, CBI या कस्टम बताकर मुझे धमका रहा है",
    now: [
      "फ़ोन या वीडियो कॉल काट दें। असली पुलिस वीडियो कॉल पर गिरफ़्तार नहीं करती और केस बंद करने के लिए पैसे नहीं माँगती।",
      "पैसे न दें, आधार या बैंक की जानकारी न दें, और कॉल पर न रुकें, चाहे वह कितना भी डरावना लगे।",
      "तुरंत परिवार के किसी सदस्य या भरोसेमंद व्यक्ति से बात करें। ठग चाहते हैं कि आप अकेले रहें और किसी को न बताएँ।",
    ],
    day: ["उस नंबर की शिकायत cybercrime.gov.in पर करें।", "अगर आपने कुछ भी भुगतान किया है, तो तुरंत 1930 पर कॉल करें।"],
    keep: ["फ़ोन नंबर और उन्होंने जो भी ID या दस्तावेज़ दिखाए", "अगर हों तो स्क्रीनशॉट या रिकॉर्डिंग"],
  },
  {
    id: "lost-phone",
    title: "मेरा फ़ोन खो गया या चोरी हो गया",
    now: [
      "अपनी मोबाइल कंपनी को कॉल करके SIM ब्लॉक करवाएँ, ताकि कोई आपके OTP न पा सके।",
      "उस नंबर से जुड़े UPI और मोबाइल बैंकिंग को ब्लॉक करवाने के लिए बैंक को कॉल करें।",
      "फ़ोन बनाने वाली कंपनी की 'find my device' सेवा से फ़ोन लॉक करें या उसका डेटा मिटा दें।",
    ],
    day: ["पुलिस में रिपोर्ट दर्ज करें: नया SIM और बीमा के लिए इसकी ज़रूरत पड़ेगी।", "किसी दूसरे डिवाइस से ईमेल और बैंकिंग के पासवर्ड बदलें।"],
    keep: ["फ़ोन का IMEI नंबर (डिब्बे या बिल पर)", "पुलिस रिपोर्ट का नंबर"],
  },
],
};

export function scenariosFor(lang: Lang): Scenario[] {
  return SCENARIOS[lang];
}
