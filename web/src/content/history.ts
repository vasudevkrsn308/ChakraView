import type { Lang } from "@/i18n/config";

/** Check history page (UPGRADE_PLAN.md phase 7). Rows come from GET /scans. */
export type HistoryText = {
  title: string;
  subtitle: string;
  kind: string;
  risk: string;
  all: string;
  risky: string;
  clear: string;
  unsure: string;
  empty: string;
  emptyFiltered: string;
  checkNow: string;
  open: string;
  remove: string;
  confirm: string;
  cancel: string;
  removed: string;
  failed: string;
  limit: string;
};

const T: Record<Lang, HistoryText> = {
  en: {
    title: "Check history",
    subtitle: "Every link, message, QR code and call you checked while signed in. Only a short label is kept, never the full message.",
    kind: "Type", risk: "Result", all: "All", risky: "High or critical", clear: "No known threat", unsure: "Medium, low or unverified",
    empty: "No checks yet. Checks you run while signed in appear here.", emptyFiltered: "No checks match these filters.",
    checkNow: "Run a check", open: "Open report", remove: "Delete", confirm: "Delete this entry?", cancel: "Keep",
    removed: "Entry deleted.", failed: "Couldn't load your history. Try again in a moment.", limit: "Showing your latest 100 checks.",
  },
  hi: {
    title: "जाँच इतिहास",
    subtitle: "साइन इन रहते हुए आपने जो भी लिंक, मैसेज, QR कोड और कॉल जाँचे। सिर्फ़ एक छोटा लेबल रखा जाता है, पूरा मैसेज कभी नहीं।",
    kind: "प्रकार", risk: "नतीजा", all: "सभी", risky: "ज़्यादा या बहुत ज़्यादा खतरा", clear: "कोई जाना-पहचाना खतरा नहीं", unsure: "मध्यम, कम या जाँच नहीं हो सकी",
    empty: "अभी कोई जाँच नहीं। साइन इन रहते हुए की गई जाँचें यहाँ दिखेंगी।", emptyFiltered: "इन फ़िल्टर से कोई जाँच मेल नहीं खाती।",
    checkNow: "जाँच करें", open: "रिपोर्ट खोलें", remove: "हटाएँ", confirm: "यह एंट्री हटाएँ?", cancel: "रहने दें",
    removed: "एंट्री हटा दी गई।", failed: "आपका इतिहास लोड नहीं हो सका। थोड़ी देर में फिर कोशिश करें।", limit: "आपकी आख़िरी 100 जाँचें दिख रही हैं।",
  },
  mr: {
    title: "तपासणी इतिहास",
    subtitle: "साइन इन असताना तुम्ही तपासलेले प्रत्येक लिंक, मेसेज, QR कोड आणि कॉल. फक्त छोटे लेबल ठेवले जाते, पूर्ण मेसेज कधीच नाही.",
    kind: "प्रकार", risk: "निकाल", all: "सर्व", risky: "जास्त किंवा अत्यंत धोका", clear: "कोणताही ज्ञात धोका नाही", unsure: "मध्यम, कमी किंवा तपासता आले नाही",
    empty: "अजून कोणतीही तपासणी नाही. साइन इन असताना केलेल्या तपासण्या इथे दिसतील.", emptyFiltered: "या फिल्टरशी जुळणारी कोणतीही तपासणी नाही.",
    checkNow: "तपासणी करा", open: "अहवाल उघडा", remove: "हटवा", confirm: "ही नोंद हटवायची?", cancel: "राहू द्या",
    removed: "नोंद हटवली.", failed: "तुमचा इतिहास लोड झाला नाही. थोड्या वेळाने पुन्हा प्रयत्न करा.", limit: "तुमच्या शेवटच्या 100 तपासण्या दिसत आहेत.",
  },
  bn: {
    title: "যাচাইয়ের ইতিহাস",
    subtitle: "সাইন ইন থাকা অবস্থায় আপনি যে লিংক, মেসেজ, QR কোড ও কল যাচাই করেছেন। শুধু একটি ছোট লেবেল রাখা হয়, পুরো মেসেজ কখনও নয়।",
    kind: "ধরন", risk: "ফলাফল", all: "সব", risky: "বেশি বা গুরুতর ঝুঁকি", clear: "কোনো পরিচিত বিপদ নেই", unsure: "মাঝারি, কম বা যাচাই করা যায়নি",
    empty: "এখনও কোনো যাচাই নেই। সাইন ইন থাকা অবস্থায় করা যাচাই এখানে দেখা যাবে।", emptyFiltered: "এই ফিল্টারে কোনো যাচাই মেলেনি।",
    checkNow: "যাচাই করুন", open: "রিপোর্ট খুলুন", remove: "মুছুন", confirm: "এই এন্ট্রি মুছবেন?", cancel: "থাক",
    removed: "এন্ট্রি মুছে ফেলা হয়েছে।", failed: "আপনার ইতিহাস লোড করা যায়নি। একটু পরে আবার চেষ্টা করুন।", limit: "আপনার শেষ 100টি যাচাই দেখানো হচ্ছে।",
  },
  ta: {
    title: "சரிபார்ப்பு வரலாறு",
    subtitle: "உள்நுழைந்திருக்கும்போது நீங்கள் சரிபார்த்த இணைப்புகள், செய்திகள், QR குறியீடுகள், அழைப்புகள். ஒரு சிறிய குறிப்பு மட்டுமே சேமிக்கப்படும், முழுச் செய்தி ஒருபோதும் இல்லை.",
    kind: "வகை", risk: "முடிவு", all: "அனைத்தும்", risky: "அதிக அல்லது மிக அதிக ஆபத்து", clear: "அறியப்பட்ட அச்சுறுத்தல் இல்லை", unsure: "நடுத்தர, குறைவு அல்லது சரிபார்க்க முடியவில்லை",
    empty: "இன்னும் சரிபார்ப்பு இல்லை. உள்நுழைந்து செய்யும் சரிபார்ப்புகள் இங்கே தோன்றும்.", emptyFiltered: "இந்த வடிகட்டிகளுக்குப் பொருந்தும் சரிபார்ப்பு இல்லை.",
    checkNow: "சரிபார்க்கவும்", open: "அறிக்கையைத் திற", remove: "நீக்கு", confirm: "இந்தப் பதிவை நீக்கவா?", cancel: "வேண்டாம்",
    removed: "பதிவு நீக்கப்பட்டது.", failed: "உங்கள் வரலாற்றை ஏற்ற முடியவில்லை. சிறிது நேரம் கழித்து முயலவும்.", limit: "உங்கள் கடைசி 100 சரிபார்ப்புகள் காட்டப்படுகின்றன.",
  },
  te: {
    title: "తనిఖీల చరిత్ర",
    subtitle: "సైన్ ఇన్ అయి ఉన్నప్పుడు మీరు తనిఖీ చేసిన లింక్‌లు, మెసేజ్‌లు, QR కోడ్‌లు, కాల్‌లు. చిన్న లేబుల్ మాత్రమే ఉంచబడుతుంది, పూర్తి మెసేజ్ ఎప్పుడూ కాదు.",
    kind: "రకం", risk: "ఫలితం", all: "అన్నీ", risky: "ఎక్కువ లేదా తీవ్ర ప్రమాదం", clear: "తెలిసిన ప్రమాదం లేదు", unsure: "మధ్యస్థ, తక్కువ లేదా నిర్ధారించలేకపోయాం",
    empty: "ఇంకా తనిఖీలు లేవు. సైన్ ఇన్ అయి చేసిన తనిఖీలు ఇక్కడ కనిపిస్తాయి.", emptyFiltered: "ఈ ఫిల్టర్‌లకు సరిపడే తనిఖీలు లేవు.",
    checkNow: "తనిఖీ చేయండి", open: "రిపోర్ట్ తెరవండి", remove: "తొలగించు", confirm: "ఈ ఎంట్రీని తొలగించాలా?", cancel: "వద్దు",
    removed: "ఎంట్రీ తొలగించబడింది.", failed: "మీ చరిత్రను లోడ్ చేయలేకపోయాం. కొద్దిసేపటి తర్వాత మళ్లీ ప్రయత్నించండి.", limit: "మీ చివరి 100 తనిఖీలు చూపిస్తున్నాం.",
  },
  gu: {
    title: "તપાસ ઇતિહાસ",
    subtitle: "સાઇન ઇન હોય ત્યારે તમે તપાસેલી દરેક લિંક, મેસેજ, QR કોડ અને કૉલ. ફક્ત નાનું લેબલ રખાય છે, આખો મેસેજ ક્યારેય નહીં.",
    kind: "પ્રકાર", risk: "પરિણામ", all: "બધું", risky: "વધુ કે ગંભીર જોખમ", clear: "કોઈ જાણીતો ખતરો નથી", unsure: "મધ્યમ, ઓછું કે તપાસી શકાયું નહીં",
    empty: "હજી કોઈ તપાસ નથી. સાઇન ઇન હોય ત્યારે કરેલી તપાસ અહીં દેખાશે.", emptyFiltered: "આ ફિલ્ટર સાથે કોઈ તપાસ મેળ ખાતી નથી.",
    checkNow: "તપાસ કરો", open: "રિપોર્ટ ખોલો", remove: "કાઢી નાખો", confirm: "આ એન્ટ્રી કાઢી નાખવી છે?", cancel: "રહેવા દો",
    removed: "એન્ટ્રી કાઢી નાખી.", failed: "તમારો ઇતિહાસ લોડ ન થયો. થોડી વારમાં ફરી પ્રયાસ કરો.", limit: "તમારી છેલ્લી 100 તપાસ બતાવીએ છીએ.",
  },
};

export function historyFor(lang: Lang): HistoryText {
  return T[lang];
}
