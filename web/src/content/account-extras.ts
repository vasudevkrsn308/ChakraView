import type { Lang } from "@/i18n/config";

/** Profile name + in-app notifications (UPGRADE_PLAN.md phase 8). */
export type AccountExtrasText = {
  profile: { title: string; label: string; hint: string; save: string; saved: string; failed: string };
  notif: { open: (n: number) => string; title: string; empty: string; risky: (label: string) => string; markAll: string; viewAll: string; fresh: (n: number) => string; catResult: string; catSecurity: string; failedLogin: string; pwChanged: string; pwReset: string; deviceOut: string; note: string };
};

const T: Record<Lang, AccountExtrasText> = {
  en: {
    profile: { title: "Profile", label: "Display name", hint: "Optional. Shown only to you, in your workspace.", save: "Save name", saved: "Name saved.", failed: "Couldn't save your name." },
    notif: { open: (n) => (n ? `Notifications, ${n} new` : "Notifications"), title: "Notifications", empty: "Nothing new. We'll tell you here about risky results and important account changes.", risky: (l) => `High-risk result: ${l}`, markAll: "Mark all as read", viewAll: "View all alerts", fresh: (n) => `${n} new`, catResult: "Check result", catSecurity: "Security", failedLogin: "Someone tried to sign in with a wrong password", pwChanged: "Your password was changed", pwReset: "Your password was reset", deviceOut: "A device was signed out", note: "Not you? Change your password in Settings." },
  },
  hi: {
    profile: { title: "प्रोफ़ाइल", label: "दिखने वाला नाम", hint: "ज़रूरी नहीं। सिर्फ़ आपको, आपके वर्कस्पेस में दिखता है।", save: "नाम सेव करें", saved: "नाम सेव हो गया।", failed: "नाम सेव नहीं हो सका।" },
    notif: { open: (n) => (n ? `सूचनाएँ, ${n} नई` : "सूचनाएँ"), title: "सूचनाएँ", empty: "कुछ नया नहीं। खतरे वाले नतीजों और अकाउंट के ज़रूरी बदलावों के बारे में हम यहाँ बताएँगे।", risky: (l) => `ज़्यादा खतरे वाला नतीजा: ${l}`, markAll: "सब पढ़ा हुआ करें", viewAll: "सभी चेतावनियाँ देखें", fresh: (n) => `${n} नई`, catResult: "जाँच का नतीजा", catSecurity: "सुरक्षा", failedLogin: "किसी ने गलत पासवर्ड से साइन इन करने की कोशिश की", pwChanged: "आपका पासवर्ड बदला गया", pwReset: "आपका पासवर्ड रीसेट हुआ", deviceOut: "एक डिवाइस से साइन आउट किया गया", note: "आप नहीं थे? सेटिंग्स में पासवर्ड बदलें।" },
  },
  mr: {
    profile: { title: "प्रोफाइल", label: "दिसणारे नाव", hint: "ऐच्छिक. फक्त तुम्हाला, तुमच्या वर्कस्पेसमध्ये दिसते.", save: "नाव सेव्ह करा", saved: "नाव सेव्ह झाले.", failed: "नाव सेव्ह झाले नाही." },
    notif: { open: (n) => (n ? `सूचना, ${n} नवीन` : "सूचना"), title: "सूचना", empty: "काही नवीन नाही. धोकादायक निकाल आणि अकाउंटमधील महत्त्वाचे बदल आम्ही इथे सांगू.", risky: (l) => `जास्त धोक्याचा निकाल: ${l}`, markAll: "सर्व वाचले म्हणून खूण करा", viewAll: "सर्व इशारे पाहा", fresh: (n) => `${n} नवीन`, catResult: "तपासणी निकाल", catSecurity: "सुरक्षा", failedLogin: "कोणीतरी चुकीच्या पासवर्डने साइन इन करण्याचा प्रयत्न केला", pwChanged: "तुमचा पासवर्ड बदलला", pwReset: "तुमचा पासवर्ड रीसेट झाला", deviceOut: "एका डिव्हाइसवरून साइन आउट केले", note: "तुम्ही नव्हता? सेटिंग्जमध्ये पासवर्ड बदला." },
  },
  bn: {
    profile: { title: "প্রোফাইল", label: "দেখানো নাম", hint: "ঐচ্ছিক। শুধু আপনাকে, আপনার ওয়ার্কস্পেসে দেখানো হয়।", save: "নাম সেভ করুন", saved: "নাম সেভ হয়েছে।", failed: "নাম সেভ করা যায়নি।" },
    notif: { open: (n) => (n ? `বিজ্ঞপ্তি, ${n}টি নতুন` : "বিজ্ঞপ্তি"), title: "বিজ্ঞপ্তি", empty: "নতুন কিছু নেই। ঝুঁকিপূর্ণ ফলাফল ও অ্যাকাউন্টের গুরুত্বপূর্ণ পরিবর্তন এখানে জানাব।", risky: (l) => `বেশি ঝুঁকির ফলাফল: ${l}`, markAll: "সব পড়া হয়েছে", viewAll: "সব সতর্কতা দেখুন", fresh: (n) => `${n} নতুন`, catResult: "যাচাইয়ের ফল", catSecurity: "নিরাপত্তা", failedLogin: "কেউ ভুল পাসওয়ার্ড দিয়ে সাইন ইন করার চেষ্টা করেছে", pwChanged: "আপনার পাসওয়ার্ড বদলানো হয়েছে", pwReset: "আপনার পাসওয়ার্ড রিসেট হয়েছে", deviceOut: "একটি ডিভাইস থেকে সাইন আউট করা হয়েছে", note: "আপনি নন? সেটিংসে পাসওয়ার্ড বদলান।" },
  },
  ta: {
    profile: { title: "சுயவிவரம்", label: "காட்டும் பெயர்", hint: "விருப்பமானது. உங்கள் பணியிடத்தில் உங்களுக்கு மட்டும் தெரியும்.", save: "பெயரைச் சேமி", saved: "பெயர் சேமிக்கப்பட்டது.", failed: "பெயரைச் சேமிக்க முடியவில்லை." },
    notif: { open: (n) => (n ? `அறிவிப்புகள், ${n} புதியவை` : "அறிவிப்புகள்"), title: "அறிவிப்புகள்", empty: "புதிதாக எதுவும் இல்லை. ஆபத்தான முடிவுகள், முக்கிய கணக்கு மாற்றங்கள் பற்றி இங்கே சொல்வோம்.", risky: (l) => `அதிக ஆபத்து முடிவு: ${l}`, markAll: "அனைத்தையும் படித்ததாகக் குறி", viewAll: "அனைத்து எச்சரிக்கைகளும்", fresh: (n) => `${n} புதியவை`, catResult: "சரிபார்ப்பு முடிவு", catSecurity: "பாதுகாப்பு", failedLogin: "யாரோ தவறான கடவுச்சொல்லுடன் உள்நுழைய முயன்றனர்", pwChanged: "உங்கள் கடவுச்சொல் மாற்றப்பட்டது", pwReset: "உங்கள் கடவுச்சொல் மீட்டமைக்கப்பட்டது", deviceOut: "ஒரு சாதனம் வெளியேற்றப்பட்டது", note: "நீங்கள் இல்லையா? அமைப்புகளில் கடவுச்சொல்லை மாற்றவும்." },
  },
  te: {
    profile: { title: "ప్రొఫైల్", label: "చూపించే పేరు", hint: "ఐచ్ఛికం. మీ వర్క్‌స్పేస్‌లో మీకు మాత్రమే కనిపిస్తుంది.", save: "పేరు సేవ్ చేయండి", saved: "పేరు సేవ్ అయింది.", failed: "పేరు సేవ్ చేయలేకపోయాం." },
    notif: { open: (n) => (n ? `నోటిఫికేషన్లు, ${n} కొత్తవి` : "నోటిఫికేషన్లు"), title: "నోటిఫికేషన్లు", empty: "కొత్తది ఏమీ లేదు. ప్రమాదకర ఫలితాలు, ముఖ్యమైన ఖాతా మార్పుల గురించి ఇక్కడ చెబుతాం.", risky: (l) => `ఎక్కువ ప్రమాద ఫలితం: ${l}`, markAll: "అన్నీ చదివినట్లు గుర్తించు", viewAll: "అన్ని హెచ్చరికలు చూడండి", fresh: (n) => `${n} కొత్తవి`, catResult: "తనిఖీ ఫలితం", catSecurity: "భద్రత", failedLogin: "ఎవరో తప్పు పాస్‌వర్డ్‌తో సైన్ ఇన్ చేయడానికి ప్రయత్నించారు", pwChanged: "మీ పాస్‌వర్డ్ మార్చబడింది", pwReset: "మీ పాస్‌వర్డ్ రీసెట్ అయింది", deviceOut: "ఒక పరికరం సైన్ అవుట్ చేయబడింది", note: "మీరు కాదా? సెట్టింగ్‌లలో పాస్‌వర్డ్ మార్చండి." },
  },
  gu: {
    profile: { title: "પ્રોફાઇલ", label: "દેખાતું નામ", hint: "વૈકલ્પિક. ફક્ત તમને, તમારા વર્કસ્પેસમાં દેખાય છે.", save: "નામ સેવ કરો", saved: "નામ સેવ થયું.", failed: "નામ સેવ ન થયું." },
    notif: { open: (n) => (n ? `સૂચનાઓ, ${n} નવી` : "સૂચનાઓ"), title: "સૂચનાઓ", empty: "કંઈ નવું નથી. જોખમી પરિણામો અને એકાઉન્ટના મહત્વના ફેરફારો વિશે અહીં જણાવીશું.", risky: (l) => `વધુ જોખમી પરિણામ: ${l}`, markAll: "બધું વાંચ્યું તરીકે ચિહ્નિત કરો", viewAll: "બધી ચેતવણીઓ જુઓ", fresh: (n) => `${n} નવી`, catResult: "તપાસનું પરિણામ", catSecurity: "સુરક્ષા", failedLogin: "કોઈએ ખોટા પાસવર્ડથી સાઇન ઇન કરવાનો પ્રયાસ કર્યો", pwChanged: "તમારો પાસવર્ડ બદલાયો", pwReset: "તમારો પાસવર્ડ રીસેટ થયો", deviceOut: "એક ડિવાઇસમાંથી સાઇન આઉટ કરાયું", note: "તમે નહોતા? સેટિંગ્સમાં પાસવર્ડ બદલો." },
  },
};

export function accountExtrasFor(lang: Lang): AccountExtrasText {
  return T[lang];
}
