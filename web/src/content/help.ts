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
  mr: [
  {
    id: "money-lost",
    title: "माझ्या खात्यातून पैसे गेले (UPI, कार्ड किंवा बँक ट्रान्सफर)",
    now: [
      "लगेच 1930 (राष्ट्रीय सायबर गुन्हे हेल्पलाइन) वर कॉल करा. पहिल्या काही तासांत तक्रार केल्याने पैसे थांबण्याची शक्यता सर्वाधिक असते.",
      "तुमच्या कार्ड, पासबुक किंवा बँकेच्या अधिकृत ॲपवरील नंबरवर बँकेला कॉल करा आणि कार्ड किंवा UPI ब्लॉक करून फसवणुकीची तक्रार नोंदवा.",
      "पैसे 'परत' किंवा 'रिकव्हर' करून देण्याचे वचन देणाऱ्या कोणालाही आणखी पैसे पाठवू नका. तो दुसरा स्कॅम आहे.",
    ],
    day: [
      "1930 कडून मिळालेल्या तक्रार क्रमांकासह cybercrime.gov.in वर पूर्ण तक्रार दाखल करा.",
      "वेळ, रक्कम, ज्या UPI ID किंवा खात्यात पैसे गेले ते, आणि ट्रान्झॅक्शन रेफरन्स नंबर लिहून ठेवा.",
    ],
    keep: ["मेसेज आणि पेमेंट स्क्रीनचे स्क्रीनशॉट", "ट्रान्झॅक्शन रेफरन्स (UTR) नंबर", "फसवणूक करणाऱ्याचे फोन नंबर, UPI ID आणि लिंक"],
  },
  {
    id: "otp-shared",
    title: "मी OTP, PIN किंवा कार्डची माहिती सांगितली",
    now: [
      "लगेच बँकेला कॉल करा आणि ज्या कार्ड, UPI किंवा नेट बँकिंगचा कोड होता ते ब्लॉक करा.",
      "तुमचा UPI PIN आणि नेट बँकिंग पासवर्ड तुमच्या स्वतःच्या ॲपमधून बदला (पाठवलेल्या कोणत्याही लिंकवरून नाही).",
      "काही पैसे आधीच गेले असतील, तर आत्ताच 1930 वर कॉल करा.",
    ],
    day: ["तुमच्या बँक स्टेटमेंट आणि SMS अलर्टमध्ये तुम्ही न केलेली पेमेंट्स पाहा.", "पैसे गेले असतील किंवा कोणी प्रयत्न केला असेल, तर cybercrime.gov.in वर तक्रार करा."],
    keep: ["मेसेज किंवा कॉलची माहिती", "तुम्ही कोड कोणत्या वेळी सांगितला"],
  },
  {
    id: "remote-app",
    title: "कोणाच्या सांगण्यावरून मी एखादे ॲप टाकले",
    now: [
      "फ्लाइट मोड सुरू करा किंवा मोबाइल डेटा आणि Wi-Fi बंद करा, म्हणजे फसवणूक करणाऱ्याचे कनेक्शन तुटेल.",
      "ते ॲप काढून टाका (AnyDesk, TeamViewer, QuickSupport, किंवा फाइल/लिंकवरून पाठवलेले कोणतेही ॲप).",
      "दुसऱ्या फोनवरून बँकेला कॉल करा आणि नेट बँकिंग, UPI आणि कार्ड ब्लॉक करा.",
    ],
    day: [
      "विश्वासू डिव्हाइसवरून बँकिंग, ईमेल आणि UPI ॲप्सचे पासवर्ड बदला.",
      "पैसे गेले असतील, तर 1930 वर कॉल करा आणि cybercrime.gov.in वर तक्रार करा.",
      "ॲप .apk फाइलवरून आले असेल, तर फोटोंचा बॅकअप घेऊन फोन रीसेट करण्याचा विचार करा.",
    ],
    keep: ["ॲपचे नाव", "कॉल करणाऱ्याचा नंबर", "संभाषणाचे स्क्रीनशॉट"],
  },
  {
    id: "account-taken",
    title: "माझे WhatsApp, ईमेल किंवा सोशल मीडिया अकाउंट कोणी घेतले",
    now: [
      "साइन इन करून 'Forgot password' वापरा, किंवा (WhatsApp साठी) तुमचा नंबर पुन्हा रजिस्टर करा, म्हणजे फसवणूक करणारा बाहेर जाईल.",
      "तुमच्या कॉन्टॅक्ट्सना सांगा की 'तुमच्या' नावाने आलेल्या मेसेजवर पैसे किंवा कोड पाठवू नका. फसवणूक करणारे मित्रांना मदतीच्या नावाखाली मेसेज करतात.",
    ],
    day: [
      "अकाउंट परत मिळताच प्रत्येक अकाउंटवर टू-स्टेप व्हेरिफिकेशन सुरू करा.",
      "साइन इन होत नसेल, तर त्या प्लॅटफॉर्मच्या अधिकृत 'hacked account' मदत पेजवरून अकाउंट परत मिळवा.",
      "तुमच्या कॉन्टॅक्ट्सकडे पैसे मागितले गेले असतील, तर cybercrime.gov.in वर तुमच्या नावाच्या गैरवापराची तक्रार करा.",
    ],
    keep: ["तुमच्या अकाउंटवरून पाठवलेले मेसेज", "पासवर्ड किंवा नंबर बदलल्याचे ईमेल"],
  },
  {
    id: "digital-arrest",
    title: "कोणीतरी स्वतःला पोलीस, CBI किंवा कस्टम्स सांगून मला धमकावत आहे",
    now: [
      "फोन किंवा व्हिडिओ कॉल ठेवा. खरे पोलीस व्हिडिओ कॉलवर अटक करत नाहीत आणि केस बंद करण्यासाठी पैसे मागत नाहीत.",
      "पैसे देऊ नका, आधार किंवा बँकेची माहिती देऊ नका, आणि कॉलवर थांबू नका, कितीही भीतीदायक वाटले तरी.",
      "लगेच कुटुंबातील व्यक्तीशी किंवा विश्वासू व्यक्तीशी बोला. फसवणूक करणाऱ्यांना वाटते की तुम्ही एकटे राहावे आणि कोणालाही सांगू नये.",
    ],
    day: ["त्या नंबरची तक्रार cybercrime.gov.in वर करा.", "तुम्ही काहीही पैसे दिले असतील, तर लगेच 1930 वर कॉल करा."],
    keep: ["फोन नंबर आणि त्यांनी दाखवलेली कोणतीही ID किंवा कागदपत्रे", "असल्यास स्क्रीनशॉट किंवा रेकॉर्डिंग"],
  },
  {
    id: "lost-phone",
    title: "माझा फोन हरवला किंवा चोरीला गेला",
    now: [
      "तुमच्या मोबाइल कंपनीला कॉल करून SIM ब्लॉक करा, म्हणजे कोणालाही तुमचे OTP मिळणार नाहीत.",
      "त्या नंबरशी जोडलेले UPI आणि मोबाइल बँकिंग ब्लॉक करण्यासाठी बँकेला कॉल करा.",
      "फोन बनवणाऱ्या कंपनीच्या 'find my device' सेवेने फोन लॉक करा किंवा त्यातील डेटा पुसून टाका.",
    ],
    day: ["पोलिसांत तक्रार नोंदवा: नवीन SIM आणि विम्यासाठी तिची गरज लागेल.", "दुसऱ्या डिव्हाइसवरून ईमेल आणि बँकिंगचे पासवर्ड बदला."],
    keep: ["फोनचा IMEI नंबर (डब्यावर किंवा बिलावर)", "पोलीस तक्रारीचा क्रमांक"],
  },
],
  bn: [
  {
    id: "money-lost",
    title: "আমার অ্যাকাউন্ট থেকে টাকা চলে গেছে (UPI, কার্ড বা ব্যাংক ট্রান্সফার)",
    now: [
      "সঙ্গে সঙ্গে 1930 (জাতীয় সাইবার অপরাধ হেল্পলাইন)-এ কল করুন। প্রথম কয়েক ঘণ্টায় অভিযোগ করলে টাকা আটকানোর সম্ভাবনা সবচেয়ে বেশি।",
      "আপনার কার্ড, পাসবই বা ব্যাংকের সরকারি অ্যাপে লেখা নম্বরে ব্যাংককে কল করুন আর কার্ড বা UPI ব্লক করিয়ে প্রতারণার অভিযোগ নথিভুক্ত করুন।",
      "যে টাকা 'ফেরত' বা 'উদ্ধার' করে দেওয়ার প্রতিশ্রুতি দেয়, তাকে আর টাকা পাঠাবেন না। সেটা দ্বিতীয় স্ক্যাম।",
    ],
    day: [
      "1930 থেকে পাওয়া অভিযোগ নম্বর দিয়ে cybercrime.gov.in-এ পুরো অভিযোগ দায়ের করুন।",
      "সময়, পরিমাণ, যে UPI ID বা অ্যাকাউন্টে টাকা গেছে, আর ট্রানজ্যাকশন রেফারেন্স নম্বর লিখে রাখুন।",
    ],
    keep: ["মেসেজ আর পেমেন্ট স্ক্রিনের স্ক্রিনশট", "ট্রানজ্যাকশন রেফারেন্স (UTR) নম্বর", "প্রতারকের ফোন নম্বর, UPI ID আর লিংক"],
  },
  {
    id: "otp-shared",
    title: "আমি OTP, PIN বা কার্ডের তথ্য বলে দিয়েছি",
    now: [
      "সঙ্গে সঙ্গে ব্যাংককে কল করুন আর যে কার্ড, UPI বা নেট ব্যাংকিংয়ের কোড ছিল তা ব্লক করান।",
      "আপনার UPI PIN আর নেট ব্যাংকিং পাসওয়ার্ড নিজের অ্যাপ থেকেই বদলান (পাঠানো কোনো লিংক থেকে নয়)।",
      "কিছু টাকা চলে গিয়ে থাকলে এখনই 1930-এ কল করুন।",
    ],
    day: ["আপনার ব্যাংক স্টেটমেন্ট আর SMS অ্যালার্টে এমন পেমেন্ট দেখুন যা আপনি করেননি।", "টাকা গেলে বা কেউ চেষ্টা করলে cybercrime.gov.in-এ অভিযোগ করুন।"],
    keep: ["মেসেজ বা কলের তথ্য", "আপনি কোন সময়ে কোড বলেছিলেন"],
  },
  {
    id: "remote-app",
    title: "কারও কথায় আমি একটা অ্যাপ ইনস্টল করেছি",
    now: [
      "ফ্লাইট মোড চালু করুন বা মোবাইল ডেটা আর Wi-Fi বন্ধ করুন, যাতে প্রতারকের সংযোগ কেটে যায়।",
      "অ্যাপটা মুছে ফেলুন (AnyDesk, TeamViewer, QuickSupport, বা ফাইল/লিংক দিয়ে পাঠানো যেকোনো অ্যাপ)।",
      "অন্য একটা ফোন থেকে ব্যাংককে কল করুন আর নেট ব্যাংকিং, UPI আর কার্ড ব্লক করান।",
    ],
    day: [
      "বিশ্বস্ত ডিভাইস থেকে ব্যাংকিং, ইমেল আর UPI অ্যাপের পাসওয়ার্ড বদলান।",
      "টাকা গিয়ে থাকলে 1930-এ কল করুন আর cybercrime.gov.in-এ অভিযোগ করুন।",
      "অ্যাপটা .apk ফাইল থেকে এসে থাকলে, ছবির ব্যাকআপ নিয়ে ফোন রিসেট করার কথা ভাবুন।",
    ],
    keep: ["অ্যাপের নাম", "কলারের নম্বর", "কথোপকথনের স্ক্রিনশট"],
  },
  {
    id: "account-taken",
    title: "আমার WhatsApp, ইমেল বা সোশ্যাল মিডিয়া অ্যাকাউন্ট কেউ নিয়ে নিয়েছে",
    now: [
      "সাইন ইন করে 'Forgot password' ব্যবহার করুন, বা (WhatsApp-এর জন্য) আপনার নম্বর আবার রেজিস্টার করুন, যাতে প্রতারক বেরিয়ে যায়।",
      "আপনার কনট্যাক্টদের বলুন 'আপনার' নামে আসা মেসেজে টাকা বা কোড পাঠাবেন না। প্রতারকেরা সাহায্যের নামে বন্ধুদের মেসেজ করে।",
    ],
    day: [
      "অ্যাকাউন্ট ফেরত পেলেই প্রতিটি অ্যাকাউন্টে টু-স্টেপ ভেরিফিকেশন চালু করুন।",
      "সাইন ইন করতে না পারলে, সেই প্ল্যাটফর্মের সরকারি 'hacked account' সাহায্য পেজ থেকে অ্যাকাউন্ট ফেরত নিন।",
      "আপনার কনট্যাক্টদের কাছে টাকা চাওয়া হলে, cybercrime.gov.in-এ আপনার নামের অপব্যবহারের অভিযোগ করুন।",
    ],
    keep: ["আপনার অ্যাকাউন্ট থেকে পাঠানো মেসেজ", "পাসওয়ার্ড বা নম্বর বদলের ইমেল"],
  },
  {
    id: "digital-arrest",
    title: "কেউ নিজেকে পুলিশ, CBI বা কাস্টমস বলে আমাকে হুমকি দিচ্ছে",
    now: [
      "ফোন বা ভিডিও কল কেটে দিন। আসল পুলিশ ভিডিও কলে গ্রেফতার করে না আর মামলা বন্ধ করতে টাকা চায় না।",
      "টাকা দেবেন না, আধার বা ব্যাংকের তথ্য দেবেন না, আর কলে থাকবেন না, যত ভয়ই লাগুক।",
      "সঙ্গে সঙ্গে পরিবারের কারও বা বিশ্বস্ত কারও সঙ্গে কথা বলুন। প্রতারকেরা চায় আপনি একা থাকুন আর কাউকে না বলুন।",
    ],
    day: ["নম্বরটার বিরুদ্ধে cybercrime.gov.in-এ অভিযোগ করুন।", "কিছু টাকা দিয়ে থাকলে সঙ্গে সঙ্গে 1930-এ কল করুন।"],
    keep: ["ফোন নম্বর আর তাদের দেখানো যেকোনো ID বা কাগজপত্র", "থাকলে স্ক্রিনশট বা রেকর্ডিং"],
  },
  {
    id: "lost-phone",
    title: "আমার ফোন হারিয়েছে বা চুরি হয়েছে",
    now: [
      "আপনার মোবাইল কোম্পানিকে কল করে SIM ব্লক করান, যাতে কেউ আপনার OTP না পায়।",
      "ওই নম্বরের সঙ্গে যুক্ত UPI আর মোবাইল ব্যাংকিং ব্লক করাতে ব্যাংককে কল করুন।",
      "ফোন কোম্পানির 'find my device' পরিষেবা দিয়ে ফোন লক করুন বা তার ডেটা মুছে ফেলুন।",
    ],
    day: ["পুলিশে রিপোর্ট করুন: নতুন SIM আর বিমার জন্য এটা লাগবে।", "অন্য ডিভাইস থেকে ইমেল আর ব্যাংকিংয়ের পাসওয়ার্ড বদলান।"],
    keep: ["ফোনের IMEI নম্বর (বাক্সে বা বিলে)", "পুলিশ রিপোর্টের নম্বর"],
  },
],
};

export function scenariosFor(lang: Lang): Scenario[] {
  return SCENARIOS[lang];
}
