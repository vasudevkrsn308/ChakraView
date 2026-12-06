import type { Lang } from "@/i18n/config";

/** Global search groups (UI repair brief §3). */
export type SearchText = { pages: string; checks: string; reports: string; guides: string; lessons: string; hint: string; loading: string };

const T: Record<Lang, SearchText> = {
  en: { pages: "Pages and tools", checks: "Your checks", reports: "Saved reports", guides: "Safety guides", lessons: "Lessons", hint: "↑ ↓ to move, Enter to open", loading: "Searching your records…" },
  hi: { pages: "पेज और टूल", checks: "आपकी जाँचें", reports: "सेव की हुई रिपोर्ट", guides: "सुरक्षा गाइड", lessons: "पाठ", hint: "↑ ↓ से चुनें, Enter से खोलें", loading: "आपके रिकॉर्ड खोजे जा रहे हैं…" },
  mr: { pages: "पेजेस आणि टूल्स", checks: "तुमच्या तपासण्या", reports: "सेव्ह केलेले अहवाल", guides: "सुरक्षा मार्गदर्शक", lessons: "धडे", hint: "↑ ↓ ने निवडा, Enter ने उघडा", loading: "तुमच्या नोंदी शोधत आहोत…" },
  bn: { pages: "পেজ ও টুল", checks: "আপনার যাচাই", reports: "সেভ করা রিপোর্ট", guides: "নিরাপত্তা গাইড", lessons: "পাঠ", hint: "↑ ↓ দিয়ে বাছুন, Enter দিয়ে খুলুন", loading: "আপনার রেকর্ড খোঁজা হচ্ছে…" },
  ta: { pages: "பக்கங்கள், கருவிகள்", checks: "உங்கள் சரிபார்ப்புகள்", reports: "சேமித்த அறிக்கைகள்", guides: "பாதுகாப்பு வழிகாட்டிகள்", lessons: "பாடங்கள்", hint: "↑ ↓ நகர்த்த, Enter திறக்க", loading: "உங்கள் பதிவுகளைத் தேடுகிறோம்…" },
  te: { pages: "పేజీలు, టూల్స్", checks: "మీ తనిఖీలు", reports: "సేవ్ చేసిన రిపోర్ట్‌లు", guides: "భద్రతా గైడ్‌లు", lessons: "పాఠాలు", hint: "↑ ↓ కదలడానికి, Enter తెరవడానికి", loading: "మీ రికార్డులు వెతుకుతున్నాం…" },
  gu: { pages: "પેજ અને ટૂલ", checks: "તમારી તપાસ", reports: "સેવ કરેલા રિપોર્ટ", guides: "સુરક્ષા માર્ગદર્શિકા", lessons: "પાઠ", hint: "↑ ↓ થી ખસો, Enter થી ખોલો", loading: "તમારા રેકોર્ડ શોધી રહ્યા છીએ…" },
};

export function searchFor(lang: Lang): SearchText {
  return T[lang];
}
