import type { Lang } from "@/i18n/config";

/** Safety tips for the moving ribbon on the landing page (UI_UPGRADE_PROMPT.md §2). */
const T: Record<Lang, string> = {
  en: "Check before you click ✦ Never share an OTP ✦ Banks never ask for your PIN ✦ Lost money? Call 1930",
  hi: "क्लिक से पहले जाँचें ✦ OTP कभी न बताएँ ✦ बैंक कभी PIN नहीं माँगता ✦ पैसे गए? 1930 पर कॉल करें",
  mr: "क्लिक करण्याआधी तपासा ✦ OTP कधीही सांगू नका ✦ बँक कधीच PIN मागत नाही ✦ पैसे गेले? 1930 वर कॉल करा",
  bn: "ক্লিকের আগে যাচাই করুন ✦ কখনও OTP জানাবেন না ✦ ব্যাংক কখনও PIN চায় না ✦ টাকা গেছে? 1930-এ কল করুন",
  ta: "கிளிக் செய்யும் முன் சரிபாருங்கள் ✦ OTP-ஐ ஒருபோதும் பகிராதீர்கள் ✦ வங்கி PIN கேட்காது ✦ பணம் இழந்தீர்களா? 1930",
  te: "క్లిక్ చేసే ముందు తనిఖీ చేయండి ✦ OTP ఎప్పుడూ చెప్పకండి ✦ బ్యాంక్ PIN అడగదు ✦ డబ్బు పోయిందా? 1930కి కాల్ చేయండి",
  gu: "ક્લિક પહેલાં તપાસો ✦ OTP ક્યારેય ન આપો ✦ બેંક ક્યારેય PIN માગતી નથી ✦ પૈસા ગયા? 1930 પર કૉલ કરો",
};

export function ribbonFor(lang: Lang): string {
  return T[lang];
}
