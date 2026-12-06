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
  mr: {
    groups: { phone: "तुमचा फोन", accounts: "अकाउंट", money: "पैसे आणि UPI", calls: "कॉल आणि मेसेज", happened: "काही घडले तर" },
    questions: {
      phone_lock: {
        question: "तुमचा फोन PIN, पॅटर्न किंवा फिंगरप्रिंटने लॉक होतो का?",
        tip: "फोनच्या सेटिंग्जमध्ये स्क्रीन लॉक लावा. लॉक नसलेला फोन हरवला, तर तुमचे WhatsApp, ईमेल आणि बँकेचे SMS कोणीही पाहू शकते.",
      },
      updates: {
        question: "फोन आणि ॲप्सचे अपडेट आल्यावर तुम्ही ते लगेच टाकता का?",
        tip: "ऑटोमॅटिक अपडेट सुरू करा. अपडेट त्या सुरक्षा त्रुटी दूर करतात ज्यांचा फायदा स्कॅम ॲप्स घेतात.",
      },
      official_apps: {
        question: "तुम्ही ॲप्स फक्त Play Store किंवा App Store वरूनच टाकता का?",
        tip: "लिंक, APK फाइल किंवा कॉल करणाऱ्याच्या सांगण्यावरून कधीही ॲप टाकू नका. स्क्रीन शेअर करणारी आणि बनावट बँक ॲप्स हा पैसे चोरण्याचा सामान्य मार्ग आहे.",
        linkLabel: "बँकिंग सुरक्षा मार्गदर्शक",
      },
      whatsapp_2sv: {
        question: "WhatsApp मध्ये टू-स्टेप व्हेरिफिकेशन सुरू आहे का?",
        tip: "WhatsApp मध्ये: Settings → Account → Two-step verification. यामुळे कोणीही चोरलेल्या कोडने तुमचे अकाउंट घेऊ शकत नाही.",
        linkLabel: "WhatsApp सुरक्षा मार्गदर्शक",
      },
      email_2sv: {
        question: "तुमच्या मुख्य ईमेलवर टू-स्टेप लॉगिन सुरू आहे का?",
        tip: "तुमच्या Google किंवा ईमेल अकाउंटच्या सेटिंग्जमध्ये टू-स्टेप व्हेरिफिकेशन सुरू करा. ईमेलद्वारे जवळजवळ प्रत्येक इतर अकाउंटचा पासवर्ड बदलता येतो.",
      },
      unique_password: {
        question: "तुमच्या ईमेलचा पासवर्ड तुमच्या इतर सर्व पासवर्डपेक्षा वेगळा आहे का?",
        tip: "ईमेलसाठी स्वतंत्र, मजबूत पासवर्ड ठेवा. दुसऱ्या साइटवरून तोच पासवर्ड लीक झाला, तर फसवणूक करणारे तो सर्वात आधी तुमच्या ईमेलवर वापरून पाहतात.",
        linkLabel: "मजबूत पासवर्ड बनवा",
      },
      txn_alerts: {
        question: "प्रत्येक बँक आणि UPI पेमेंटचा SMS किंवा ॲप अलर्ट तुम्हाला येतो का?",
        tip: "तुमच्या बँकेकडे ट्रान्झॅक्शन अलर्ट सुरू करा. तुम्ही न केलेले पेमेंट काही मिनिटांत लक्षात आले तरच पैसे थांबवता येतात.",
        linkLabel: "बँकिंग सुरक्षा मार्गदर्शक",
      },
      upi_receive: {
        question: "पैसे मिळवण्यासाठी कधीच QR कोड स्कॅन करावा लागत नाही किंवा UPI PIN टाकावा लागत नाही, हे तुम्हाला माहीत आहे का?",
        tip: "PIN टाकल्याने किंवा 'collect request' मंजूर केल्याने नेहमी पैसे जातात. पैसे मिळवण्यासाठी तुम्हाला काहीच करावे लागत नाही.",
        linkLabel: "2 मिनिटांचा धडा",
      },
      otp_never: {
        question: "समोरची व्यक्ती स्वतःला बँकेतून सांगत असली तरी तुम्ही OTP सांगायला नकार द्याल का?",
        tip: "कोणत्याही बँकेला, पोलीस अधिकाऱ्याला किंवा कंपनीला कधीच तुमचा OTP, PIN किंवा पासवर्ड लागत नाही. जो मागतो तो फसवणूक करणारा आहे.",
        linkLabel: "2 मिनिटांचा धडा",
      },
      digital_arrest: {
        question: "'पोलीस' किंवा 'CBI' ने व्हिडिओ कॉलवर तुम्हाला अटक झाली आहे आणि पैसे भरावे लागतील असे सांगितले, तर तुम्ही फोन ठेवाल का?",
        tip: "'डिजिटल अरेस्ट' असे काहीही नसते. खरे पोलीस कधीच कॉलवर पैसे मागत नाहीत. फोन ठेवा आणि 1930 वर कॉल करा.",
        linkLabel: "2 मिनिटांचा धडा",
      },
      check_links: {
        question: "अनपेक्षित लिंक (KYC, पार्सल, बक्षीस, नोकरी) उघडण्यापूर्वी तुम्ही ते तपासता का?",
        tip: "कोणताही अनपेक्षित लिंक उघडण्यापूर्वी तो ChakraView मध्ये पेस्ट करून तपासा.",
        linkLabel: "लिंक तपासा",
      },
      know_1930: {
        question: "पैसे गेल्यास लगेच 1930 वर कॉल करायचा हे तुम्हाला आणि तुमच्या कुटुंबाला माहीत आहे का?",
        tip: "1930 तुमच्या फोनमध्ये सेव्ह करा आणि कुटुंबाला सांगा. पहिल्या काही तासांत कॉल केल्याने पैसे थांबण्याची शक्यता सर्वाधिक असते.",
        linkLabel: "असे घडल्यास काय करावे",
      },
    },
  },
  bn: {
    groups: { phone: "আপনার ফোন", accounts: "অ্যাকাউন্ট", money: "টাকা ও UPI", calls: "কল ও মেসেজ", happened: "কিছু ঘটলে" },
    questions: {
      phone_lock: {
        question: "আপনার ফোন কি PIN, প্যাটার্ন বা ফিঙ্গারপ্রিন্ট দিয়ে লক হয়?",
        tip: "ফোনের সেটিংসে স্ক্রিন লক দিন। লক ছাড়া ফোন হারালে আপনার WhatsApp, ইমেল আর ব্যাংকের SMS যে কেউ দেখতে পারে।",
      },
      updates: {
        question: "ফোন আর অ্যাপের আপডেট এলেই কি আপনি ইনস্টল করেন?",
        tip: "অটোমেটিক আপডেট চালু করুন। আপডেট সেই নিরাপত্তার ফাঁক বন্ধ করে যা স্ক্যাম অ্যাপ কাজে লাগায়।",
      },
      official_apps: {
        question: "আপনি কি অ্যাপ শুধু Play Store বা App Store থেকেই ইনস্টল করেন?",
        tip: "লিংক, APK ফাইল বা কলারের কথায় কখনো অ্যাপ ইনস্টল করবেন না। স্ক্রিন শেয়ারিং আর ভুয়া ব্যাংক অ্যাপ টাকা চুরির একটি সাধারণ পথ।",
        linkLabel: "ব্যাংকিং নিরাপত্তা গাইড",
      },
      whatsapp_2sv: {
        question: "WhatsApp-এ কি টু-স্টেপ ভেরিফিকেশন চালু আছে?",
        tip: "WhatsApp-এ: Settings → Account → Two-step verification। এতে চুরি করা কোড দিয়ে কেউ আপনার অ্যাকাউন্ট নিতে পারবে না।",
        linkLabel: "WhatsApp নিরাপত্তা গাইড",
      },
      email_2sv: {
        question: "আপনার প্রধান ইমেলে কি টু-স্টেপ লগইন চালু আছে?",
        tip: "আপনার Google বা ইমেল অ্যাকাউন্টের সেটিংসে টু-স্টেপ ভেরিফিকেশন চালু করুন। ইমেল দিয়ে প্রায় প্রতিটি অন্য অ্যাকাউন্টের পাসওয়ার্ড বদলানো যায়।",
      },
      unique_password: {
        question: "আপনার ইমেলের পাসওয়ার্ড কি আপনার বাকি সব পাসওয়ার্ড থেকে আলাদা?",
        tip: "ইমেলের জন্য আলাদা, শক্ত পাসওয়ার্ড রাখুন। অন্য কোনো সাইট থেকে একই পাসওয়ার্ড ফাঁস হলে প্রতারকেরা সবার আগে তা আপনার ইমেলে চেষ্টা করে।",
        linkLabel: "শক্ত পাসওয়ার্ড বানান",
      },
      txn_alerts: {
        question: "প্রতিটি ব্যাংক আর UPI পেমেন্টের SMS বা অ্যাপ অ্যালার্ট কি আপনি পান?",
        tip: "আপনার ব্যাংকে ট্রানজ্যাকশন অ্যালার্ট চালু করুন। যে পেমেন্ট আপনি করেননি তা কয়েক মিনিটে ধরা পড়লেই টাকা আটকানো যায়।",
        linkLabel: "ব্যাংকিং নিরাপত্তা গাইড",
      },
      upi_receive: {
        question: "আপনি কি জানেন যে টাকা পেতে কখনো QR কোড স্ক্যান করতে বা UPI PIN দিতে হয় না?",
        tip: "PIN দিলে বা 'collect request' মঞ্জুর করলে সবসময় টাকা বেরিয়ে যায়। টাকা পেতে আপনাকে কিছুই করতে হয় না।",
        linkLabel: "2 মিনিটের পাঠ",
      },
      otp_never: {
        question: "সামনের জন নিজেকে ব্যাংক থেকে বললেও কি আপনি OTP বলতে অস্বীকার করবেন?",
        tip: "কোনো ব্যাংক, পুলিশ অফিসার বা কোম্পানির কখনো আপনার OTP, PIN বা পাসওয়ার্ড লাগে না। যে চায় সে প্রতারক।",
        linkLabel: "2 মিনিটের পাঠ",
      },
      digital_arrest: {
        question: "'পুলিশ' বা 'CBI' ভিডিও কলে বললে যে আপনি গ্রেফতার আর টাকা দিতে হবে, আপনি কি ফোন কেটে দেবেন?",
        tip: "'ডিজিটাল অ্যারেস্ট' বলে কিছু নেই। আসল পুলিশ কখনো কলে টাকা চায় না। ফোন কাটুন আর 1930-এ কল করুন।",
        linkLabel: "2 মিনিটের পাঠ",
      },
      check_links: {
        question: "অপ্রত্যাশিত লিংক (KYC, পার্সেল, পুরস্কার, চাকরি) খোলার আগে কি আপনি যাচাই করেন?",
        tip: "যেকোনো অপ্রত্যাশিত লিংক খোলার আগে তা ChakraView-এ পেস্ট করে যাচাই করুন।",
        linkLabel: "লিংক যাচাই করুন",
      },
      know_1930: {
        question: "টাকা গেলে সঙ্গে সঙ্গে 1930-এ কল করতে হবে, তা কি আপনি আর আপনার পরিবার জানেন?",
        tip: "1930 আপনার ফোনে সেভ করুন আর পরিবারকে জানান। প্রথম কয়েক ঘণ্টায় কল করলে টাকা আটকানোর সম্ভাবনা সবচেয়ে বেশি।",
        linkLabel: "এমন হলে কী করবেন",
      },
    },
  },
  ta: {
    groups: { phone: "உங்கள் தொலைபேசி", accounts: "கணக்குகள்", money: "பணம் மற்றும் UPI", calls: "அழைப்புகள் மற்றும் மெசேஜ்கள்", happened: "ஏதாவது நடந்தால்" },
    questions: {
      phone_lock: {
        question: "உங்கள் தொலைபேசி PIN, பேட்டர்ன் அல்லது கைரேகையால் பூட்டப்படுகிறதா?",
        tip: "தொலைபேசி அமைப்புகளில் திரைப் பூட்டை அமையுங்கள். பூட்டில்லாத தொலைபேசி தொலைந்தால் உங்கள் WhatsApp, மின்னஞ்சல் மற்றும் வங்கி SMS-ஐ யார் வேண்டுமானாலும் பார்க்கலாம்.",
      },
      updates: {
        question: "தொலைபேசி மற்றும் ஆப் புதுப்பிப்புகள் வந்தவுடன் நிறுவுகிறீர்களா?",
        tip: "தானியங்கிப் புதுப்பிப்புகளை இயக்குங்கள். மோசடி ஆப்கள் பயன்படுத்தும் பாதுகாப்பு ஓட்டைகளைப் புதுப்பிப்புகள் சரிசெய்கின்றன.",
      },
      official_apps: {
        question: "ஆப்களை Play Store அல்லது App Store-லிருந்து மட்டுமே நிறுவுகிறீர்களா?",
        tip: "லிங்க், APK கோப்பு அல்லது அழைப்பவரின் சொல்லால் ஒருபோதும் ஆப் நிறுவாதீர்கள். திரைப் பகிர்வு மற்றும் போலி வங்கி ஆப்கள் பணம் திருடப்படும் பொதுவான வழி.",
        linkLabel: "வங்கிப் பாதுகாப்பு வழிகாட்டி",
      },
      whatsapp_2sv: {
        question: "WhatsApp-ல் இரண்டு-படிச் சரிபார்ப்பு இயக்கத்தில் உள்ளதா?",
        tip: "WhatsApp-ல்: Settings → Account → Two-step verification. திருடப்பட்ட கோடு மூலம் யாரும் உங்கள் கணக்கை எடுப்பதை இது தடுக்கும்.",
        linkLabel: "WhatsApp பாதுகாப்பு வழிகாட்டி",
      },
      email_2sv: {
        question: "உங்கள் முதன்மை மின்னஞ்சலில் இரண்டு-படி உள்நுழைவு இயக்கத்தில் உள்ளதா?",
        tip: "உங்கள் Google அல்லது மின்னஞ்சல் கணக்கு அமைப்புகளில் இரண்டு-படிச் சரிபார்ப்பை இயக்குங்கள். உங்கள் மின்னஞ்சல் மூலம் கிட்டத்தட்ட மற்ற எல்லாக் கணக்குகளையும் மீட்டமைக்கலாம்.",
      },
      unique_password: {
        question: "உங்கள் மின்னஞ்சல் கடவுச்சொல் நீங்கள் பயன்படுத்தும் மற்ற எல்லாக் கடவுச்சொற்களிலிருந்தும் வேறுபட்டதா?",
        tip: "மின்னஞ்சலுக்குத் தனி வலிமையான கடவுச்சொல் வையுங்கள். வேறு தளத்திலிருந்து அதே கடவுச்சொல் கசிந்தால், மோசடிக்காரர்கள் முதலில் அதை உங்கள் மின்னஞ்சலில் முயல்வார்கள்.",
        linkLabel: "வலிமையான கடவுச்சொல்லை உருவாக்குங்கள்",
      },
      txn_alerts: {
        question: "ஒவ்வொரு வங்கி மற்றும் UPI பணம் செலுத்தலுக்கும் SMS அல்லது ஆப் எச்சரிக்கை வருகிறதா?",
        tip: "உங்கள் வங்கியிடம் பரிவர்த்தனை எச்சரிக்கைகளை இயக்குங்கள். நீங்கள் செய்யாத பணம் செலுத்தலைச் சில நிமிடங்களில் கண்டால்தான் பணத்தை நிறுத்த முடியும்.",
        linkLabel: "வங்கிப் பாதுகாப்பு வழிகாட்டி",
      },
      upi_receive: {
        question: "பணம் பெற QR கோடை ஸ்கேன் செய்யவோ UPI PIN உள்ளிடவோ ஒருபோதும் தேவையில்லை என்று தெரியுமா?",
        tip: "PIN உள்ளிடுவது அல்லது 'collect request'-ஐ அனுமதிப்பது எப்போதும் பணத்தை வெளியே அனுப்பும். பணம் பெற நீங்கள் எதுவும் செய்ய வேண்டியதில்லை.",
        linkLabel: "2 நிமிடப் பாடம்",
      },
      otp_never: {
        question: "உங்கள் வங்கியிலிருந்து என்று சொல்பவரிடம் கூட OTP-ஐப் பகிர மறுப்பீர்களா?",
        tip: "எந்த வங்கிக்கும், காவல் அதிகாரிக்கும், நிறுவனத்துக்கும் உங்கள் OTP, PIN அல்லது கடவுச்சொல் ஒருபோதும் தேவையில்லை. கேட்பவர் மோசடிக்காரர்.",
        linkLabel: "2 நிமிடப் பாடம்",
      },
      digital_arrest: {
        question: "'காவல்துறை' அல்லது 'CBI' வீடியோ அழைப்பில் நீங்கள் கைதாகியுள்ளீர்கள், பணம் கட்ட வேண்டும் என்றால் துண்டிப்பீர்களா?",
        tip: "'டிஜிட்டல் அரெஸ்ட்' என்று எதுவும் இல்லை. உண்மையான காவல்துறை அழைப்பில் ஒருபோதும் பணம் கேட்பதில்லை. துண்டித்து 1930-ஐ அழையுங்கள்.",
        linkLabel: "2 நிமிடப் பாடம்",
      },
      check_links: {
        question: "எதிர்பாராத லிங்குகளை (KYC, பார்சல், பரிசு, வேலை) திறப்பதற்கு முன் சரிபார்க்கிறீர்களா?",
        tip: "எந்த எதிர்பாராத லிங்கையும் திறப்பதற்கு முன் ChakraView-ல் ஒட்டிச் சரிபாருங்கள்.",
        linkLabel: "லிங்கைச் சரிபாருங்கள்",
      },
      know_1930: {
        question: "பணம் போனால் உடனே 1930-ஐ அழைக்க வேண்டும் என்று உங்களுக்கும் குடும்பத்துக்கும் தெரியுமா?",
        tip: "1930-ஐ உங்கள் தொலைபேசியில் சேமித்துக் குடும்பத்திடம் சொல்லுங்கள். முதல் சில மணி நேரத்தில் அழைத்தால் பணத்தை நிறுத்தும் வாய்ப்பு அதிகம்.",
        linkLabel: "நடந்தால் என்ன செய்வது",
      },
    },
  },
  te: {
    groups: { phone: "మీ ఫోన్", accounts: "ఖాతాలు", money: "డబ్బు మరియు UPI", calls: "కాల్‌లు మరియు మెసేజ్‌లు", happened: "ఏదైనా జరిగితే" },
    questions: {
      phone_lock: {
        question: "మీ ఫోన్ PIN, ప్యాటర్న్ లేదా వేలిముద్రతో లాక్ అవుతుందా?",
        tip: "ఫోన్ సెట్టింగ్‌లలో స్క్రీన్ లాక్ పెట్టండి. లాక్ లేని ఫోన్ పోతే మీ WhatsApp, ఈమెయిల్, బ్యాంక్ SMSలు ఎవరైనా చూడవచ్చు.",
      },
      updates: {
        question: "ఫోన్, యాప్ అప్‌డేట్‌లు రాగానే ఇన్‌స్టాల్ చేస్తారా?",
        tip: "ఆటోమేటిక్ అప్‌డేట్‌లు ఆన్ చేయండి. మోసపు యాప్‌లు వాడుకునే భద్రతా లోపాలను అప్‌డేట్‌లు సరిచేస్తాయి.",
      },
      official_apps: {
        question: "యాప్‌లను Play Store లేదా App Store నుండి మాత్రమే ఇన్‌స్టాల్ చేస్తారా?",
        tip: "లింక్, APK ఫైల్ లేదా కాలర్ చెప్పినందుకు ఎప్పుడూ యాప్ ఇన్‌స్టాల్ చేయకండి. స్క్రీన్ షేరింగ్, నకిలీ బ్యాంక్ యాప్‌లు డబ్బు దొంగిలించే సాధారణ మార్గం.",
        linkLabel: "బ్యాంకింగ్ భద్రతా గైడ్",
      },
      whatsapp_2sv: {
        question: "WhatsAppలో టూ-స్టెప్ వెరిఫికేషన్ ఆన్‌లో ఉందా?",
        tip: "WhatsAppలో: Settings → Account → Two-step verification. దొంగిలించిన కోడ్‌తో ఎవరూ మీ ఖాతా తీసుకోకుండా ఇది ఆపుతుంది.",
        linkLabel: "WhatsApp భద్రతా గైడ్",
      },
      email_2sv: {
        question: "మీ ప్రధాన ఈమెయిల్‌కి టూ-స్టెప్ లాగిన్ ఆన్‌లో ఉందా?",
        tip: "మీ Google లేదా ఈమెయిల్ ఖాతా సెట్టింగ్‌లలో టూ-స్టెప్ వెరిఫికేషన్ ఆన్ చేయండి. మీ ఈమెయిల్‌తో దాదాపు మిగతా అన్ని ఖాతాలను రీసెట్ చేయవచ్చు.",
      },
      unique_password: {
        question: "మీ ఈమెయిల్ పాస్‌వర్డ్ మీరు వాడే మిగతా అన్ని పాస్‌వర్డ్‌ల కంటే వేరుగా ఉందా?",
        tip: "ఈమెయిల్‌కి సొంత బలమైన పాస్‌వర్డ్ పెట్టండి. వేరే సైట్ నుండి అదే పాస్‌వర్డ్ లీక్ అయితే, మోసగాళ్ళు ముందుగా దాన్ని మీ ఈమెయిల్‌పై ప్రయత్నిస్తారు.",
        linkLabel: "బలమైన పాస్‌వర్డ్ తయారు చేయండి",
      },
      txn_alerts: {
        question: "ప్రతి బ్యాంక్, UPI చెల్లింపుకి SMS లేదా యాప్ అలర్ట్ వస్తుందా?",
        tip: "మీ బ్యాంక్‌తో లావాదేవీ అలర్ట్‌లు ఆన్ చేయండి. మీరు చేయని చెల్లింపును కొన్ని నిమిషాల్లో గమనిస్తేనే డబ్బు ఆపగలరు.",
        linkLabel: "బ్యాంకింగ్ భద్రతా గైడ్",
      },
      upi_receive: {
        question: "డబ్బు పొందడానికి ఎప్పుడూ QR కోడ్ స్కాన్ చేయాల్సిన, UPI PIN ఎంటర్ చేయాల్సిన అవసరం లేదని మీకు తెలుసా?",
        tip: "PIN ఎంటర్ చేయడం లేదా 'collect request' ఆమోదించడం ఎప్పుడూ డబ్బును బయటకు పంపుతుంది. డబ్బు పొందడానికి మీరు ఏమీ చేయనవసరం లేదు.",
        linkLabel: "2 నిమిషాల పాఠం",
      },
      otp_never: {
        question: "మీ బ్యాంక్ నుండి అని చెప్పుకునేవారికి కూడా OTP చెప్పడానికి నిరాకరిస్తారా?",
        tip: "ఏ బ్యాంక్‌కీ, పోలీస్ అధికారికీ, కంపెనీకీ మీ OTP, PIN లేదా పాస్‌వర్డ్ ఎప్పుడూ అవసరం లేదు. అడిగేవారు మోసగాళ్ళు.",
        linkLabel: "2 నిమిషాల పాఠం",
      },
      digital_arrest: {
        question: "'పోలీస్' లేదా 'CBI' వీడియో కాల్‌లో మీరు అరెస్ట్ అయ్యారని, డబ్బు కట్టాలని చెబితే ఫోన్ పెట్టేస్తారా?",
        tip: "'డిజిటల్ అరెస్ట్' అనేది ఏదీ లేదు. నిజమైన పోలీసులు కాల్‌లో ఎప్పుడూ డబ్బు అడగరు. ఫోన్ పెట్టేసి 1930కి కాల్ చేయండి.",
        linkLabel: "2 నిమిషాల పాఠం",
      },
      check_links: {
        question: "అనుకోని లింక్‌లను (KYC, పార్సిల్, బహుమతి, ఉద్యోగం) తెరిచే ముందు తనిఖీ చేస్తారా?",
        tip: "ఏ అనుకోని లింక్‌నైనా తెరిచే ముందు ChakraViewలో పేస్ట్ చేసి తనిఖీ చేయండి.",
        linkLabel: "లింక్ తనిఖీ చేయండి",
      },
      know_1930: {
        question: "డబ్బు పోతే వెంటనే 1930కి కాల్ చేయాలని మీకు, మీ కుటుంబానికి తెలుసా?",
        tip: "1930ని మీ ఫోన్‌లో సేవ్ చేసి కుటుంబానికి చెప్పండి. మొదటి కొన్ని గంటల్లో కాల్ చేస్తే డబ్బు ఆపే అవకాశం ఎక్కువ.",
        linkLabel: "జరిగితే ఏం చేయాలి",
      },
    },
  },
  gu: {
    groups: { phone: "તમારો ફોન", accounts: "એકાઉન્ટ", money: "પૈસા અને UPI", calls: "કૉલ અને મેસેજ", happened: "કંઈક બને તો" },
    questions: {
      phone_lock: {
        question: "તમારો ફોન PIN, પેટર્ન કે ફિંગરપ્રિન્ટથી લૉક થાય છે?",
        tip: "ફોનની સેટિંગ્સમાં સ્ક્રીન લૉક રાખો. લૉક વગરનો ફોન ખોવાય તો તમારું WhatsApp, ઇમેઇલ અને બેંકના SMS કોઈ પણ જોઈ શકે.",
      },
      updates: {
        question: "ફોન અને એપનાં અપડેટ આવે ત્યારે તમે તરત નાખો છો?",
        tip: "ઓટોમેટિક અપડેટ ચાલુ કરો. અપડેટ એ સુરક્ષા ખામીઓ દૂર કરે છે જેનો ફાયદો કૌભાંડી એપ ઉઠાવે છે.",
      },
      official_apps: {
        question: "તમે એપ ફક્ત Play Store કે App Store પરથી જ નાખો છો?",
        tip: "લિંક, APK ફાઇલ કે કૉલ કરનારના કહેવાથી ક્યારેય એપ ન નાખો. સ્ક્રીન શેરિંગ અને નકલી બેંક એપ પૈસા ચોરવાની સામાન્ય રીત છે.",
        linkLabel: "બેંકિંગ સુરક્ષા માર્ગદર્શિકા",
      },
      whatsapp_2sv: {
        question: "WhatsAppમાં ટુ-સ્ટેપ વેરિફિકેશન ચાલુ છે?",
        tip: "WhatsAppમાં: Settings → Account → Two-step verification. આથી કોઈ ચોરાયેલા કોડથી તમારું એકાઉન્ટ લઈ શકતું નથી.",
        linkLabel: "WhatsApp સુરક્ષા માર્ગદર્શિકા",
      },
      email_2sv: {
        question: "તમારા મુખ્ય ઇમેઇલ પર ટુ-સ્ટેપ લૉગિન ચાલુ છે?",
        tip: "તમારા Google કે ઇમેઇલ એકાઉન્ટની સેટિંગ્સમાં ટુ-સ્ટેપ વેરિફિકેશન ચાલુ કરો. તમારા ઇમેઇલથી લગભગ બીજાં બધાં એકાઉન્ટ રીસેટ થઈ શકે છે.",
      },
      unique_password: {
        question: "તમારા ઇમેઇલનો પાસવર્ડ તમે વાપરો છો તે બીજા બધા પાસવર્ડથી અલગ છે?",
        tip: "ઇમેઇલ માટે અલગ, મજબૂત પાસવર્ડ રાખો. બીજી સાઇટ પરથી એ જ પાસવર્ડ લીક થાય, તો છેતરનારા સૌથી પહેલાં તે તમારા ઇમેઇલ પર અજમાવે છે.",
        linkLabel: "મજબૂત પાસવર્ડ બનાવો",
      },
      txn_alerts: {
        question: "દરેક બેંક અને UPI પેમેન્ટનો SMS કે એપ એલર્ટ તમને આવે છે?",
        tip: "તમારી બેંક સાથે ટ્રાન્ઝેક્શન એલર્ટ ચાલુ કરો. તમે ન કરેલું પેમેન્ટ થોડી મિનિટોમાં પકડાય તો જ પૈસા રોકી શકાય છે.",
        linkLabel: "બેંકિંગ સુરક્ષા માર્ગદર્શિકા",
      },
      upi_receive: {
        question: "શું તમે જાણો છો કે પૈસા મેળવવા ક્યારેય QR કોડ સ્કેન કરવો કે UPI PIN નાખવો પડતો નથી?",
        tip: "PIN નાખવાથી કે 'collect request' મંજૂર કરવાથી હંમેશા પૈસા બહાર જાય છે. પૈસા મેળવવા તમારે કંઈ કરવું પડતું નથી.",
        linkLabel: "2 મિનિટનો પાઠ",
      },
      otp_never: {
        question: "સામેવાળો પોતાને તમારી બેંકમાંથી ગણાવે તો પણ તમે OTP કહેવાની ના પાડશો?",
        tip: "કોઈ બેંક, પોલીસ અધિકારી કે કંપનીને ક્યારેય તમારો OTP, PIN કે પાસવર્ડ જોઈતો નથી. જે માંગે તે છેતરનાર છે.",
        linkLabel: "2 મિનિટનો પાઠ",
      },
      digital_arrest: {
        question: "'પોલીસ' કે 'CBI' વીડિયો કૉલ પર કહે કે તમારી ધરપકડ થઈ છે અને પૈસા ભરવા પડશે, તો તમે ફોન મૂકી દેશો?",
        tip: "'ડિજિટલ અરેસ્ટ' જેવું કંઈ હોતું નથી. સાચી પોલીસ ક્યારેય કૉલ પર પૈસા માંગતી નથી. ફોન મૂકો અને 1930 પર કૉલ કરો.",
        linkLabel: "2 મિનિટનો પાઠ",
      },
      check_links: {
        question: "અણધારી લિંક (KYC, પાર્સલ, ઇનામ, નોકરી) ખોલતા પહેલાં તમે તેને તપાસો છો?",
        tip: "કોઈ પણ અણધારી લિંક ખોલતા પહેલાં તેને ChakraViewમાં પેસ્ટ કરીને તપાસો.",
        linkLabel: "લિંક તપાસો",
      },
      know_1930: {
        question: "પૈસા જાય તો તરત 1930 પર કૉલ કરવાનો છે, તે તમને અને તમારા પરિવારને ખબર છે?",
        tip: "1930 તમારા ફોનમાં સેવ કરો અને પરિવારને કહો. પહેલા થોડા કલાકમાં કૉલ કરવાથી પૈસા રોકાવાની શક્યતા સૌથી વધુ રહે છે.",
        linkLabel: "આવું બને તો શું કરવું",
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

export const CHECKUP_GROUPS: GroupId[] = ["phone", "accounts", "money", "calls", "happened"];
export type CheckupGroup = GroupId;

/** Per-area habit scores 0–100, same weighting as scoreOf. */
export function groupScoresOf(answers: Record<string, CheckupAnswer>): Record<GroupId, number> {
  const out = {} as Record<GroupId, number>;
  for (const g of CHECKUP_GROUPS) {
    const qs = BASE.filter((q) => q.group === g);
    const max = qs.reduce((n, q) => n + q.weight, 0);
    const got = qs.reduce((n, q) => n + (answers[q.id] === "yes" ? q.weight : 0), 0);
    out[g] = max ? Math.round((got / max) * 100) : 0;
  }
  return out;
}

/** Area names in each language, for charts. */
export function groupNamesFor(lang: Lang): Record<GroupId, string> {
  return TEXT[lang].groups;
}

/**
 * The last checkup result, kept on this device only (owner rule: answers never leave the device).
 * Only the scores are stored, never the individual answers.
 */
export const CHECKUP_RESULT_KEY = "cv.checkup.result";
export type CheckupResult = { score: number; groups: Record<GroupId, number>; at: string };
