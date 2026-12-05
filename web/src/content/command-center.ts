import type { Lang } from "@/i18n/config";

/** Command Center labels (UPGRADE_PLAN.md phase 6). Every number on that page comes from /me. */
export type CommandCenterText = {
  title: string;
  subtitle: string;
  runCheck: string;
  reviewAlerts: string;
  reports: string;
  source: string;
  metrics: { checks: string; risky: string; saved: string; lessons: string; last30: string; allTime: string; of: (m: number) => string };
  trend: { title: string; danger: string; caution: string; clear: string; unknown: string; empty: string; caption: string; day: string; total: string };
  kinds: { title: string; empty: string };
  alerts: { title: string; note: string; empty: string; item: string; severity: string; type: string; source: string; when: string; status: string; action: string; saved: string; notSaved: string; open: string; recheck: string };
  account: { title: string; empty: string; events: Record<string, string>; unknownDevice: string };
  habits: { title: string; body: string; cta: string };
  actions: { title: string; check: string; qr: string; password: string; help: string };
};

const EN: CommandCenterText = {
  title: "Security overview",
  subtitle: "Your checks and account activity. Only your own data, nothing estimated.",
  runCheck: "Run a check",
  reviewAlerts: "Review alerts",
  reports: "Saved reports",
  source: "Source: your checks on ChakraView",
  metrics: { checks: "Checks", risky: "High or critical", saved: "Saved reports", lessons: "Lessons done", last30: "last 30 days", allTime: "all time", of: (m) => `of ${m}` },
  trend: { title: "Checks over 30 days", danger: "High or critical", caution: "Medium or low", clear: "No known threat", unknown: "Couldn't verify", empty: "Your daily checks will appear here.", caption: "Checks per day, last 30 days", day: "Day", total: "Total" },
  kinds: { title: "What you checked", empty: "No checks in the last 30 days." },
  alerts: { title: "Alerts", note: "High and critical results from the last 90 days", empty: "No high or critical results in the last 90 days.", item: "Item", severity: "Severity", type: "Type", source: "Came from", when: "When", status: "Status", action: "Action", saved: "Saved", notSaved: "Not saved", open: "Open report", recheck: "Check again" },
  account: {
    title: "Account activity",
    empty: "No account activity yet.",
    events: { "auth.register": "Account created", "auth.login.success": "Signed in", "auth.login.failure": "Failed sign-in attempt", "auth.logout": "Signed out", "auth.password.changed": "Password changed", "auth.password.reset": "Password reset", "auth.verify.confirmed": "Email confirmed", "session.revoked": "A device was signed out" },
    unknownDevice: "Unknown device",
  },
  habits: { title: "Your safety habits", body: "Answer 12 quick questions to see where you're strong and what to fix first. Answers stay on this device.", cta: "Take the checkup" },
  actions: { title: "Quick actions", check: "Check a link or message", qr: "Check a QR code", password: "Make a strong password", help: "Lost money? Get help" },
};

const HI: CommandCenterText = {
  title: "सुरक्षा सार",
  subtitle: "आपकी जाँचें और अकाउंट गतिविधि। सिर्फ़ आपका अपना डेटा, कुछ भी अनुमान नहीं।",
  runCheck: "जाँच करें",
  reviewAlerts: "चेतावनियाँ देखें",
  reports: "सेव की हुई रिपोर्ट",
  source: "स्रोत: ChakraView पर आपकी जाँचें",
  metrics: { checks: "जाँचें", risky: "ज़्यादा या बहुत ज़्यादा खतरा", saved: "सेव की हुई रिपोर्ट", lessons: "पूरे पाठ", last30: "पिछले 30 दिन", allTime: "अब तक", of: (m) => `${m} में से` },
  trend: { title: "30 दिनों की जाँचें", danger: "ज़्यादा या बहुत ज़्यादा खतरा", caution: "मध्यम या कम खतरा", clear: "कोई जाना-पहचाना खतरा नहीं", unknown: "जाँच नहीं हो सकी", empty: "आपकी रोज़ की जाँचें यहाँ दिखेंगी।", caption: "हर दिन की जाँचें, पिछले 30 दिन", day: "दिन", total: "कुल" },
  kinds: { title: "आपने क्या जाँचा", empty: "पिछले 30 दिनों में कोई जाँच नहीं।" },
  alerts: { title: "चेतावनियाँ", note: "पिछले 90 दिनों के ज़्यादा और बहुत ज़्यादा खतरे वाले नतीजे", empty: "पिछले 90 दिनों में ज़्यादा या बहुत ज़्यादा खतरे वाला कोई नतीजा नहीं।", item: "चीज़", severity: "गंभीरता", type: "प्रकार", source: "कहाँ से आया", when: "कब", status: "स्थिति", action: "कार्रवाई", saved: "सेव", notSaved: "सेव नहीं", open: "रिपोर्ट खोलें", recheck: "फिर से जाँचें" },
  account: {
    title: "अकाउंट गतिविधि",
    empty: "अभी कोई अकाउंट गतिविधि नहीं।",
    events: { "auth.register": "अकाउंट बना", "auth.login.success": "साइन इन किया", "auth.login.failure": "साइन इन की असफल कोशिश", "auth.logout": "साइन आउट किया", "auth.password.changed": "पासवर्ड बदला", "auth.password.reset": "पासवर्ड रीसेट हुआ", "auth.verify.confirmed": "ईमेल पुष्ट हुआ", "session.revoked": "एक डिवाइस से साइन आउट किया गया" },
    unknownDevice: "अनजान डिवाइस",
  },
  habits: { title: "आपकी सुरक्षा आदतें", body: "12 छोटे सवालों के जवाब दें और देखें कि आप कहाँ मज़बूत हैं और पहले क्या सुधारना है। जवाब इसी डिवाइस पर रहते हैं।", cta: "सुरक्षा जाँच करें" },
  actions: { title: "जल्दी के काम", check: "लिंक या मैसेज जाँचें", qr: "QR कोड जाँचें", password: "मज़बूत पासवर्ड बनाएँ", help: "पैसे गए? मदद लें" },
};

const MR: CommandCenterText = {
  title: "सुरक्षा आढावा",
  subtitle: "तुमच्या तपासण्या आणि अकाउंट हालचाली. फक्त तुमचा स्वतःचा डेटा, काहीही अंदाज नाही.",
  runCheck: "तपासणी करा",
  reviewAlerts: "इशारे पाहा",
  reports: "सेव्ह केलेले अहवाल",
  source: "स्रोत: ChakraView वरील तुमच्या तपासण्या",
  metrics: { checks: "तपासण्या", risky: "जास्त किंवा अत्यंत धोका", saved: "सेव्ह केलेले अहवाल", lessons: "पूर्ण धडे", last30: "गेले 30 दिवस", allTime: "आतापर्यंत", of: (m) => `${m} पैकी` },
  trend: { title: "30 दिवसांतील तपासण्या", danger: "जास्त किंवा अत्यंत धोका", caution: "मध्यम किंवा कमी धोका", clear: "कोणताही ज्ञात धोका नाही", unknown: "तपासता आले नाही", empty: "तुमच्या रोजच्या तपासण्या इथे दिसतील.", caption: "दररोजच्या तपासण्या, गेले 30 दिवस", day: "दिवस", total: "एकूण" },
  kinds: { title: "तुम्ही काय तपासले", empty: "गेल्या 30 दिवसांत कोणतीही तपासणी नाही." },
  alerts: { title: "इशारे", note: "गेल्या 90 दिवसांतील जास्त आणि अत्यंत धोक्याचे निकाल", empty: "गेल्या 90 दिवसांत जास्त किंवा अत्यंत धोक्याचा कोणताही निकाल नाही.", item: "बाब", severity: "गंभीरता", type: "प्रकार", source: "कुठून आले", when: "केव्हा", status: "स्थिती", action: "कृती", saved: "सेव्ह", notSaved: "सेव्ह नाही", open: "अहवाल उघडा", recheck: "पुन्हा तपासा" },
  account: {
    title: "अकाउंट हालचाली",
    empty: "अजून कोणतीही अकाउंट हालचाल नाही.",
    events: { "auth.register": "अकाउंट तयार झाले", "auth.login.success": "साइन इन केले", "auth.login.failure": "साइन इनचा अयशस्वी प्रयत्न", "auth.logout": "साइन आउट केले", "auth.password.changed": "पासवर्ड बदलला", "auth.password.reset": "पासवर्ड रीसेट झाला", "auth.verify.confirmed": "ईमेल पुष्ट झाला", "session.revoked": "एका डिव्हाइसवरून साइन आउट केले" },
    unknownDevice: "अनोळखी डिव्हाइस",
  },
  habits: { title: "तुमच्या सुरक्षा सवयी", body: "12 छोट्या प्रश्नांची उत्तरे द्या आणि पाहा की तुम्ही कुठे मजबूत आहात आणि आधी काय सुधारायचे. उत्तरे याच डिव्हाइसवर राहतात.", cta: "सुरक्षा तपासणी करा" },
  actions: { title: "झटपट कामे", check: "लिंक किंवा मेसेज तपासा", qr: "QR कोड तपासा", password: "मजबूत पासवर्ड बनवा", help: "पैसे गेले? मदत घ्या" },
};

const BN: CommandCenterText = {
  title: "নিরাপত্তা সারসংক্ষেপ",
  subtitle: "আপনার যাচাই আর অ্যাকাউন্টের কার্যকলাপ। শুধু আপনার নিজের ডেটা, কিছুই আন্দাজ নয়।",
  runCheck: "যাচাই করুন",
  reviewAlerts: "সতর্কতা দেখুন",
  reports: "সেভ করা রিপোর্ট",
  source: "উৎস: ChakraView-এ আপনার যাচাই",
  metrics: { checks: "যাচাই", risky: "বেশি বা অত্যন্ত ঝুঁকি", saved: "সেভ করা রিপোর্ট", lessons: "শেষ করা পাঠ", last30: "গত 30 দিন", allTime: "এখন পর্যন্ত", of: (m) => `${m}টির মধ্যে` },
  trend: { title: "30 দিনের যাচাই", danger: "বেশি বা অত্যন্ত ঝুঁকি", caution: "মাঝারি বা কম ঝুঁকি", clear: "কোনো জানা বিপদ নেই", unknown: "যাচাই করা যায়নি", empty: "আপনার প্রতিদিনের যাচাই এখানে দেখা যাবে।", caption: "প্রতিদিনের যাচাই, গত 30 দিন", day: "দিন", total: "মোট" },
  kinds: { title: "আপনি কী যাচাই করেছেন", empty: "গত 30 দিনে কোনো যাচাই নেই।" },
  alerts: { title: "সতর্কতা", note: "গত 90 দিনের বেশি ও অত্যন্ত ঝুঁকির ফলাফল", empty: "গত 90 দিনে বেশি বা অত্যন্ত ঝুঁকির কোনো ফলাফল নেই।", item: "বিষয়", severity: "গুরুত্ব", type: "ধরন", source: "কোথা থেকে এসেছে", when: "কখন", status: "অবস্থা", action: "পদক্ষেপ", saved: "সেভ করা", notSaved: "সেভ করা নয়", open: "রিপোর্ট খুলুন", recheck: "আবার যাচাই করুন" },
  account: {
    title: "অ্যাকাউন্টের কার্যকলাপ",
    empty: "এখনো কোনো অ্যাকাউন্ট কার্যকলাপ নেই।",
    events: { "auth.register": "অ্যাকাউন্ট তৈরি হয়েছে", "auth.login.success": "সাইন ইন করেছেন", "auth.login.failure": "সাইন ইনের ব্যর্থ চেষ্টা", "auth.logout": "সাইন আউট করেছেন", "auth.password.changed": "পাসওয়ার্ড বদলানো হয়েছে", "auth.password.reset": "পাসওয়ার্ড রিসেট হয়েছে", "auth.verify.confirmed": "ইমেল নিশ্চিত হয়েছে", "session.revoked": "একটি ডিভাইস থেকে সাইন আউট করা হয়েছে" },
    unknownDevice: "অচেনা ডিভাইস",
  },
  habits: { title: "আপনার নিরাপত্তার অভ্যাস", body: "12টি ছোট প্রশ্নের উত্তর দিন আর দেখুন আপনি কোথায় মজবুত আর আগে কী ঠিক করতে হবে। উত্তর এই ডিভাইসেই থাকে।", cta: "নিরাপত্তা চেকআপ করুন" },
  actions: { title: "দ্রুত কাজ", check: "লিংক বা মেসেজ যাচাই করুন", qr: "QR কোড যাচাই করুন", password: "শক্ত পাসওয়ার্ড বানান", help: "টাকা গেছে? সাহায্য নিন" },
};

const TA: CommandCenterText = {
  title: "பாதுகாப்பு மேலோட்டம்",
  subtitle: "உங்கள் சரிபார்ப்புகள், கணக்குச் செயல்பாடுகள். உங்கள் சொந்தத் தரவு மட்டும், எதுவும் ஊகம் அல்ல.",
  runCheck: "சரிபாருங்கள்",
  reviewAlerts: "எச்சரிக்கைகளைப் பாருங்கள்",
  reports: "சேமித்த அறிக்கைகள்",
  source: "மூலம்: ChakraView-ல் உங்கள் சரிபார்ப்புகள்",
  metrics: { checks: "சரிபார்ப்புகள்", risky: "அதிக அல்லது மிக அதிக அபாயம்", saved: "சேமித்த அறிக்கைகள்", lessons: "முடித்த பாடங்கள்", last30: "கடந்த 30 நாட்கள்", allTime: "இதுவரை", of: (m) => `${m}-இல்` },
  trend: { title: "30 நாட்களின் சரிபார்ப்புகள்", danger: "அதிக அல்லது மிக அதிக அபாயம்", caution: "நடுத்தர அல்லது குறைந்த அபாயம்", clear: "அறியப்பட்ட ஆபத்து இல்லை", unknown: "சரிபார்க்க முடியவில்லை", empty: "உங்கள் தினசரிச் சரிபார்ப்புகள் இங்கே தெரியும்.", caption: "தினசரிச் சரிபார்ப்புகள், கடந்த 30 நாட்கள்", day: "நாள்", total: "மொத்தம்" },
  kinds: { title: "நீங்கள் சரிபார்த்தவை", empty: "கடந்த 30 நாட்களில் சரிபார்ப்பு இல்லை." },
  alerts: { title: "எச்சரிக்கைகள்", note: "கடந்த 90 நாட்களின் அதிக, மிக அதிக அபாய முடிவுகள்", empty: "கடந்த 90 நாட்களில் அதிக அல்லது மிக அதிக அபாய முடிவு இல்லை.", item: "பொருள்", severity: "தீவிரம்", type: "வகை", source: "எங்கிருந்து வந்தது", when: "எப்போது", status: "நிலை", action: "செயல்", saved: "சேமிக்கப்பட்டது", notSaved: "சேமிக்கப்படவில்லை", open: "அறிக்கையைத் திற", recheck: "மீண்டும் சரிபார்" },
  account: {
    title: "கணக்குச் செயல்பாடுகள்",
    empty: "இன்னும் கணக்குச் செயல்பாடு இல்லை.",
    events: { "auth.register": "கணக்கு உருவாக்கப்பட்டது", "auth.login.success": "உள்நுழைந்தீர்கள்", "auth.login.failure": "தோல்வியுற்ற உள்நுழைவு முயற்சி", "auth.logout": "வெளியேறினீர்கள்", "auth.password.changed": "கடவுச்சொல் மாற்றப்பட்டது", "auth.password.reset": "கடவுச்சொல் மீட்டமைக்கப்பட்டது", "auth.verify.confirmed": "மின்னஞ்சல் உறுதிப்படுத்தப்பட்டது", "session.revoked": "ஒரு சாதனத்திலிருந்து வெளியேற்றப்பட்டது" },
    unknownDevice: "தெரியாத சாதனம்",
  },
  habits: { title: "உங்கள் பாதுகாப்புப் பழக்கங்கள்", body: "12 சிறு கேள்விகளுக்குப் பதிலளித்து, நீங்கள் எங்கே வலுவாக உள்ளீர்கள், முதலில் எதைச் சரிசெய்வது என்று பாருங்கள். பதில்கள் இந்தச் சாதனத்திலேயே இருக்கும்.", cta: "பாதுகாப்புச் சோதனை செய்யுங்கள்" },
  actions: { title: "விரைவுச் செயல்கள்", check: "லிங்க் அல்லது மெசேஜைச் சரிபாருங்கள்", qr: "QR கோடைச் சரிபாருங்கள்", password: "வலிமையான கடவுச்சொல் உருவாக்குங்கள்", help: "பணம் போனதா? உதவி பெறுங்கள்" },
};

const TE: CommandCenterText = {
  title: "భద్రతా సారాంశం",
  subtitle: "మీ తనిఖీలు, ఖాతా కార్యకలాపాలు. మీ సొంత డేటా మాత్రమే, ఏదీ అంచనా కాదు.",
  runCheck: "తనిఖీ చేయండి",
  reviewAlerts: "హెచ్చరికలు చూడండి",
  reports: "సేవ్ చేసిన నివేదికలు",
  source: "మూలం: ChakraViewలో మీ తనిఖీలు",
  metrics: { checks: "తనిఖీలు", risky: "అధిక లేదా అత్యంత ప్రమాదం", saved: "సేవ్ చేసిన నివేదికలు", lessons: "పూర్తయిన పాఠాలు", last30: "గత 30 రోజులు", allTime: "ఇప్పటివరకు", of: (m) => `${m}లో` },
  trend: { title: "30 రోజుల తనిఖీలు", danger: "అధిక లేదా అత్యంత ప్రమాదం", caution: "మధ్యస్థ లేదా తక్కువ ప్రమాదం", clear: "తెలిసిన ప్రమాదం లేదు", unknown: "తనిఖీ చేయలేకపోయాం", empty: "మీ రోజువారీ తనిఖీలు ఇక్కడ కనిపిస్తాయి.", caption: "రోజువారీ తనిఖీలు, గత 30 రోజులు", day: "రోజు", total: "మొత్తం" },
  kinds: { title: "మీరు ఏం తనిఖీ చేశారు", empty: "గత 30 రోజుల్లో తనిఖీలు లేవు." },
  alerts: { title: "హెచ్చరికలు", note: "గత 90 రోజుల అధిక, అత్యంత ప్రమాద ఫలితాలు", empty: "గత 90 రోజుల్లో అధిక లేదా అత్యంత ప్రమాద ఫలితం లేదు.", item: "అంశం", severity: "తీవ్రత", type: "రకం", source: "ఎక్కడి నుండి వచ్చింది", when: "ఎప్పుడు", status: "స్థితి", action: "చర్య", saved: "సేవ్ అయింది", notSaved: "సేవ్ కాలేదు", open: "నివేదిక తెరవండి", recheck: "మళ్ళీ తనిఖీ చేయండి" },
  account: {
    title: "ఖాతా కార్యకలాపాలు",
    empty: "ఇంకా ఖాతా కార్యకలాపాలు లేవు.",
    events: { "auth.register": "ఖాతా సృష్టించబడింది", "auth.login.success": "సైన్ ఇన్ అయ్యారు", "auth.login.failure": "విఫలమైన సైన్ ఇన్ ప్రయత్నం", "auth.logout": "సైన్ అవుట్ అయ్యారు", "auth.password.changed": "పాస్‌వర్డ్ మార్చబడింది", "auth.password.reset": "పాస్‌వర్డ్ రీసెట్ అయింది", "auth.verify.confirmed": "ఈమెయిల్ నిర్ధారించబడింది", "session.revoked": "ఒక పరికరం నుండి సైన్ అవుట్ చేయబడింది" },
    unknownDevice: "తెలియని పరికరం",
  },
  habits: { title: "మీ భద్రతా అలవాట్లు", body: "12 చిన్న ప్రశ్నలకు జవాబిచ్చి మీరు ఎక్కడ బలంగా ఉన్నారో, ముందుగా ఏం సరిచేయాలో చూడండి. జవాబులు ఈ పరికరంలోనే ఉంటాయి.", cta: "భద్రతా తనిఖీ చేయండి" },
  actions: { title: "త్వరిత చర్యలు", check: "లింక్ లేదా మెసేజ్ తనిఖీ చేయండి", qr: "QR కోడ్ తనిఖీ చేయండి", password: "బలమైన పాస్‌వర్డ్ తయారు చేయండి", help: "డబ్బు పోయిందా? సహాయం పొందండి" },
};

const GU: CommandCenterText = {
  title: "સુરક્ષા સારાંશ",
  subtitle: "તમારી તપાસો અને એકાઉન્ટ પ્રવૃત્તિ. ફક્ત તમારો પોતાનો ડેટા, કંઈ અંદાજિત નહીં.",
  runCheck: "તપાસ કરો",
  reviewAlerts: "ચેતવણીઓ જુઓ",
  reports: "સેવ કરેલા અહેવાલો",
  source: "સ્રોત: ChakraView પર તમારી તપાસો",
  metrics: { checks: "તપાસો", risky: "ઊંચું કે અત્યંત જોખમ", saved: "સેવ કરેલા અહેવાલો", lessons: "પૂરા કરેલા પાઠ", last30: "છેલ્લા 30 દિવસ", allTime: "અત્યાર સુધી", of: (m) => `${m}માંથી` },
  trend: { title: "30 દિવસની તપાસો", danger: "ઊંચું કે અત્યંત જોખમ", caution: "મધ્યમ કે ઓછું જોખમ", clear: "કોઈ જાણીતું જોખમ નથી", unknown: "તપાસી શકાયું નહીં", empty: "તમારી રોજની તપાસો અહીં દેખાશે.", caption: "રોજની તપાસો, છેલ્લા 30 દિવસ", day: "દિવસ", total: "કુલ" },
  kinds: { title: "તમે શું તપાસ્યું", empty: "છેલ્લા 30 દિવસમાં કોઈ તપાસ નથી." },
  alerts: { title: "ચેતવણીઓ", note: "છેલ્લા 90 દિવસનાં ઊંચા અને અત્યંત જોખમવાળાં પરિણામો", empty: "છેલ્લા 90 દિવસમાં ઊંચા કે અત્યંત જોખમવાળું કોઈ પરિણામ નથી.", item: "વસ્તુ", severity: "ગંભીરતા", type: "પ્રકાર", source: "ક્યાંથી આવ્યું", when: "ક્યારે", status: "સ્થિતિ", action: "પગલું", saved: "સેવ કરેલું", notSaved: "સેવ નથી", open: "અહેવાલ ખોલો", recheck: "ફરી તપાસો" },
  account: {
    title: "એકાઉન્ટ પ્રવૃત્તિ",
    empty: "હજી કોઈ એકાઉન્ટ પ્રવૃત્તિ નથી.",
    events: { "auth.register": "એકાઉન્ટ બન્યું", "auth.login.success": "સાઇન ઇન કર્યું", "auth.login.failure": "સાઇન ઇનનો નિષ્ફળ પ્રયાસ", "auth.logout": "સાઇન આઉટ કર્યું", "auth.password.changed": "પાસવર્ડ બદલાયો", "auth.password.reset": "પાસવર્ડ રીસેટ થયો", "auth.verify.confirmed": "ઇમેઇલ પુષ્ટ થયો", "session.revoked": "એક ઉપકરણમાંથી સાઇન આઉટ કરાયું" },
    unknownDevice: "અજાણ્યું ઉપકરણ",
  },
  habits: { title: "તમારી સુરક્ષા આદતો", body: "12 ટૂંકા પ્રશ્નોના જવાબ આપો અને જુઓ કે તમે ક્યાં મજબૂત છો અને પહેલાં શું સુધારવું. જવાબો આ ઉપકરણ પર જ રહે છે.", cta: "સુરક્ષા તપાસ કરો" },
  actions: { title: "ઝડપી કામ", check: "લિંક કે મેસેજ તપાસો", qr: "QR કોડ તપાસો", password: "મજબૂત પાસવર્ડ બનાવો", help: "પૈસા ગયા? મદદ મેળવો" },
};

const BY_LANG: Record<Lang, CommandCenterText> = { en: EN, hi: HI, mr: MR, bn: BN, ta: TA, te: TE, gu: GU };

export function commandCenterFor(lang: Lang): CommandCenterText {
  return BY_LANG[lang];
}
