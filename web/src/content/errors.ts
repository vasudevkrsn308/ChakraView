import type { Lang } from "@/i18n/config";

/** 404 and error pages (UI_UPGRADE_PROMPT.md §11). */
export type ErrorText = { nfTitle: string; nfBody: string; errTitle: string; errBody: string; home: string; help: string; retry: string };

const T: Record<Lang, ErrorText> = {
  en: { nfTitle: "This page doesn't exist", nfBody: "The link may be old or mistyped. Nothing on your device was affected.", errTitle: "Something went wrong on our side", errBody: "Please try again. If you were in the middle of a check, nothing was saved or sent.", home: "Go home", help: "Get help now", retry: "Try again" },
  hi: { nfTitle: "यह पेज मौजूद नहीं है", nfBody: "लिंक पुराना या गलत लिखा हो सकता है। आपके डिवाइस पर कोई असर नहीं हुआ।", errTitle: "हमारी तरफ़ से कुछ गड़बड़ हुई", errBody: "कृपया फिर कोशिश करें। अगर आप जाँच कर रहे थे, तो कुछ भी सेव या भेजा नहीं गया।", home: "होम पर जाएँ", help: "अभी मदद लें", retry: "फिर कोशिश करें" },
  mr: { nfTitle: "हे पेज अस्तित्वात नाही", nfBody: "लिंक जुनी किंवा चुकीची असू शकते. तुमच्या डिव्हाइसवर काहीही परिणाम झाला नाही.", errTitle: "आमच्या बाजूने काहीतरी चुकले", errBody: "कृपया पुन्हा प्रयत्न करा. तुम्ही तपासणी करत असाल तर काहीही सेव्ह किंवा पाठवले गेले नाही.", home: "होमवर जा", help: "आत्ता मदत घ्या", retry: "पुन्हा प्रयत्न करा" },
  bn: { nfTitle: "এই পেজটি নেই", nfBody: "লিংকটি পুরোনো বা ভুল লেখা হতে পারে। আপনার ডিভাইসে কিছুই হয়নি।", errTitle: "আমাদের দিকে কিছু ভুল হয়েছে", errBody: "আবার চেষ্টা করুন। যাচাই চলাকালীন হলে কিছুই সেভ বা পাঠানো হয়নি।", home: "হোমে যান", help: "এখনই সাহায্য নিন", retry: "আবার চেষ্টা করুন" },
  ta: { nfTitle: "இந்தப் பக்கம் இல்லை", nfBody: "இணைப்பு பழையதாகவோ தவறாக எழுதப்பட்டதாகவோ இருக்கலாம். உங்கள் சாதனத்திற்கு எந்தப் பாதிப்பும் இல்லை.", errTitle: "எங்கள் பக்கம் ஏதோ தவறு நடந்தது", errBody: "மீண்டும் முயலவும். சரிபார்ப்பின் நடுவில் இருந்தால், எதுவும் சேமிக்கப்படவோ அனுப்பப்படவோ இல்லை.", home: "முகப்புக்குச் செல்", help: "இப்போதே உதவி பெறுங்கள்", retry: "மீண்டும் முயல்" },
  te: { nfTitle: "ఈ పేజీ లేదు", nfBody: "లింక్ పాతది లేదా తప్పుగా టైప్ చేసినది కావచ్చు. మీ పరికరంపై ఎలాంటి ప్రభావం లేదు.", errTitle: "మా వైపు ఏదో తప్పు జరిగింది", errBody: "దయచేసి మళ్లీ ప్రయత్నించండి. మీరు తనిఖీ మధ్యలో ఉంటే, ఏదీ సేవ్ చేయబడలేదు లేదా పంపబడలేదు.", home: "హోమ్‌కి వెళ్లండి", help: "ఇప్పుడే సహాయం పొందండి", retry: "మళ్లీ ప్రయత్నించండి" },
  gu: { nfTitle: "આ પેજ અસ્તિત્વમાં નથી", nfBody: "લિંક જૂની અથવા ખોટી લખેલી હોઈ શકે. તમારા ડિવાઇસ પર કોઈ અસર થઈ નથી.", errTitle: "અમારી બાજુએ કંઈક ખોટું થયું", errBody: "કૃપા કરીને ફરી પ્રયાસ કરો. જો તમે તપાસ કરી રહ્યા હતા, તો કંઈ સેવ કે મોકલાયું નથી.", home: "હોમ પર જાઓ", help: "હમણાં મદદ મેળવો", retry: "ફરી પ્રયાસ કરો" },
};

export function errorTextFor(lang: Lang): ErrorText {
  return T[lang];
}
