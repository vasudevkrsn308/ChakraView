import type { Lang } from "@/i18n/config";

/** "Get started" screen between the intro video and the landing page (UI_UPGRADE_PROMPT.md §1). */
export type GetStartedText = { label: string; line: string; cta: string; detail: string; free: string };

const T: Record<Lang, GetStartedText> = {
  en: { label: "Welcome to ChakraView", line: "Check links, messages, QR codes and calls before they cost you.", cta: "Get started", detail: "Free checks. No sign-up needed.", free: "7 languages" },
  hi: { label: "ChakraView में आपका स्वागत है", line: "लिंक, मैसेज, QR कोड और कॉल को नुकसान से पहले जाँचें।", cta: "शुरू करें", detail: "मुफ़्त जाँच। साइन-अप की ज़रूरत नहीं।", free: "7 भाषाएँ" },
  mr: { label: "ChakraView मध्ये तुमचे स्वागत आहे", line: "लिंक, मेसेज, QR कोड आणि कॉल नुकसान होण्याआधी तपासा.", cta: "सुरू करा", detail: "मोफत तपासणी. साइन-अपची गरज नाही.", free: "7 भाषा" },
  bn: { label: "ChakraView-এ স্বাগতম", line: "ক্ষতি হওয়ার আগেই লিংক, মেসেজ, QR কোড ও কল যাচাই করুন।", cta: "শুরু করুন", detail: "বিনামূল্যে যাচাই। সাইন-আপ লাগবে না।", free: "7টি ভাষা" },
  ta: { label: "ChakraView-க்கு வரவேற்கிறோம்", line: "இழப்பு ஏற்படும் முன் இணைப்புகள், செய்திகள், QR குறியீடுகள், அழைப்புகளைச் சரிபாருங்கள்.", cta: "தொடங்குங்கள்", detail: "இலவச சரிபார்ப்பு. பதிவு தேவையில்லை.", free: "7 மொழிகள்" },
  te: { label: "ChakraViewకి స్వాగతం", line: "నష్టం జరగకముందే లింక్‌లు, మెసేజ్‌లు, QR కోడ్‌లు, కాల్‌లను తనిఖీ చేయండి.", cta: "ప్రారంభించండి", detail: "ఉచిత తనిఖీలు. సైన్-అప్ అవసరం లేదు.", free: "7 భాషలు" },
  gu: { label: "ChakraView માં આપનું સ્વાગત છે", line: "નુકસાન થાય તે પહેલાં લિંક, મેસેજ, QR કોડ અને કૉલ તપાસો.", cta: "શરૂ કરો", detail: "મફત તપાસ. સાઇન-અપની જરૂર નથી.", free: "7 ભાષાઓ" },
};

export function getStartedFor(lang: Lang): GetStartedText {
  return T[lang];
}
