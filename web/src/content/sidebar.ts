import type { Lang } from "@/i18n/config";

/** Public sidebar labels (UI_UPGRADE_PROMPT.md §3): Home + Dashboard, features revealed under Dashboard. */
export type SidebarText = { home: string; dashboard: string; show: string; hide: string; signInHint: string };

const T: Record<Lang, SidebarText> = {
  en: { home: "Home", dashboard: "Dashboard", show: "Show features", hide: "Hide features", signInHint: "Sign in for your overview, history and settings" },
  hi: { home: "होम", dashboard: "डैशबोर्ड", show: "फ़ीचर दिखाएँ", hide: "फ़ीचर छिपाएँ", signInHint: "अपना सार, इतिहास और सेटिंग्स देखने के लिए साइन इन करें" },
  mr: { home: "होम", dashboard: "डॅशबोर्ड", show: "फीचर दाखवा", hide: "फीचर लपवा", signInHint: "तुमचा आढावा, इतिहास आणि सेटिंग्जसाठी साइन इन करा" },
  bn: { home: "হোম", dashboard: "ড্যাশবোর্ড", show: "ফিচার দেখান", hide: "ফিচার লুকান", signInHint: "আপনার সারসংক্ষেপ, ইতিহাস ও সেটিংসের জন্য সাইন ইন করুন" },
  ta: { home: "முகப்பு", dashboard: "டாஷ்போர்டு", show: "அம்சங்களைக் காட்டு", hide: "அம்சங்களை மறை", signInHint: "உங்கள் மேலோட்டம், வரலாறு, அமைப்புகளுக்கு உள்நுழையவும்" },
  te: { home: "హోమ్", dashboard: "డాష్‌బోర్డ్", show: "ఫీచర్లు చూపించు", hide: "ఫీచర్లు దాచు", signInHint: "మీ సారాంశం, చరిత్ర, సెట్టింగ్‌ల కోసం సైన్ ఇన్ చేయండి" },
  gu: { home: "હોમ", dashboard: "ડેશબોર્ડ", show: "ફીચર બતાવો", hide: "ફીચર છુપાવો", signInHint: "તમારો સારાંશ, ઇતિહાસ અને સેટિંગ્સ માટે સાઇન ઇન કરો" },
};

export function sidebarFor(lang: Lang): SidebarText {
  return T[lang];
}
