import type { Lang } from "@/i18n/config";

/** Profile page (UI_UPGRADE_PROMPT.md §7). */
export type ProfileText = {
  title: string; nav: string; memberSince: (d: string) => string; verified: string; notVerified: string;
  choose: string; chooseHint: string; initials: string; saved: string; failed: string; settings: string; onDevice: string; avatarN: (n: number) => string;
};

const T: Record<Lang, ProfileText> = {
  en: { title: "Your profile", nav: "Profile", memberSince: (d) => `Member since ${d}`, verified: "Email confirmed", notVerified: "Email not confirmed yet", choose: "Choose your avatar", chooseHint: "Pick a robot. Only you see it, in your workspace.", initials: "Use my initials", saved: "Avatar saved.", failed: "Couldn't save your avatar.", settings: "Settings", onDevice: "Kept on this device only.", avatarN: (n) => `Robot ${n}` },
  hi: { title: "आपकी प्रोफ़ाइल", nav: "प्रोफ़ाइल", memberSince: (d) => `${d} से सदस्य`, verified: "ईमेल पुष्ट है", notVerified: "ईमेल अभी पुष्ट नहीं", choose: "अपना अवतार चुनें", chooseHint: "एक रोबोट चुनें। सिर्फ़ आपको, आपके वर्कस्पेस में दिखेगा।", initials: "मेरे नाम के अक्षर दिखाएँ", saved: "अवतार सेव हो गया।", failed: "अवतार सेव नहीं हो सका।", settings: "अकाउंट और सुरक्षा सेटिंग्स", onDevice: "सिर्फ़ इसी डिवाइस पर रखा जाता है।", avatarN: (n) => `रोबोट ${n}` },
  mr: { title: "तुमची प्रोफाइल", nav: "प्रोफाइल", memberSince: (d) => `${d} पासून सदस्य`, verified: "ईमेल पुष्ट आहे", notVerified: "ईमेल अजून पुष्ट नाही", choose: "तुमचा अवतार निवडा", chooseHint: "एक रोबोट निवडा. फक्त तुम्हाला, तुमच्या वर्कस्पेसमध्ये दिसेल.", initials: "माझी आद्याक्षरे वापरा", saved: "अवतार सेव्ह झाला.", failed: "अवतार सेव्ह झाला नाही.", settings: "अकाउंट आणि सुरक्षा सेटिंग्ज", onDevice: "फक्त याच डिव्हाइसवर ठेवले जाते.", avatarN: (n) => `रोबोट ${n}` },
  bn: { title: "আপনার প্রোফাইল", nav: "প্রোফাইল", memberSince: (d) => `${d} থেকে সদস্য`, verified: "ইমেল নিশ্চিত", notVerified: "ইমেল এখনও নিশ্চিত নয়", choose: "আপনার অবতার বেছে নিন", chooseHint: "একটি রোবট বেছে নিন। শুধু আপনি, আপনার ওয়ার্কস্পেসে দেখবেন।", initials: "আমার নামের আদ্যক্ষর", saved: "অবতার সেভ হয়েছে।", failed: "অবতার সেভ করা যায়নি।", settings: "অ্যাকাউন্ট ও নিরাপত্তা সেটিংস", onDevice: "শুধু এই ডিভাইসেই রাখা হয়।", avatarN: (n) => `রোবট ${n}` },
  ta: { title: "உங்கள் சுயவிவரம்", nav: "சுயவிவரம்", memberSince: (d) => `${d} முதல் உறுப்பினர்`, verified: "மின்னஞ்சல் உறுதிசெய்யப்பட்டது", notVerified: "மின்னஞ்சல் இன்னும் உறுதிசெய்யப்படவில்லை", choose: "உங்கள் அவதாரத்தைத் தேர்ந்தெடுங்கள்", chooseHint: "ஒரு ரோபோவைத் தேர்ந்தெடுங்கள். உங்கள் பணியிடத்தில் உங்களுக்கு மட்டும் தெரியும்.", initials: "என் முதலெழுத்துகள்", saved: "அவதாரம் சேமிக்கப்பட்டது.", failed: "அவதாரத்தைச் சேமிக்க முடியவில்லை.", settings: "கணக்கு மற்றும் பாதுகாப்பு அமைப்புகள்", onDevice: "இந்தச் சாதனத்தில் மட்டுமே வைக்கப்படும்.", avatarN: (n) => `ரோபோ ${n}` },
  te: { title: "మీ ప్రొఫైల్", nav: "ప్రొఫైల్", memberSince: (d) => `${d} నుండి సభ్యులు`, verified: "ఈమెయిల్ నిర్ధారించబడింది", notVerified: "ఈమెయిల్ ఇంకా నిర్ధారించబడలేదు", choose: "మీ అవతార్‌ను ఎంచుకోండి", chooseHint: "ఒక రోబోట్‌ను ఎంచుకోండి. మీ వర్క్‌స్పేస్‌లో మీకు మాత్రమే కనిపిస్తుంది.", initials: "నా పేరు అక్షరాలు", saved: "అవతార్ సేవ్ అయింది.", failed: "అవతార్ సేవ్ చేయలేకపోయాం.", settings: "ఖాతా మరియు భద్రతా సెట్టింగ్‌లు", onDevice: "ఈ పరికరంలో మాత్రమే ఉంచబడుతుంది.", avatarN: (n) => `రోబోట్ ${n}` },
  gu: { title: "તમારી પ્રોફાઇલ", nav: "પ્રોફાઇલ", memberSince: (d) => `${d} થી સભ્ય`, verified: "ઈમેલ પુષ્ટ થયો", notVerified: "ઈમેલ હજી પુષ્ટ નથી", choose: "તમારો અવતાર પસંદ કરો", chooseHint: "એક રોબોટ પસંદ કરો. ફક્ત તમને, તમારા વર્કસ્પેસમાં દેખાશે.", initials: "મારા નામના અક્ષરો", saved: "અવતાર સેવ થયો.", failed: "અવતાર સેવ ન થયો.", settings: "એકાઉન્ટ અને સુરક્ષા સેટિંગ્સ", onDevice: "ફક્ત આ ડિવાઇસ પર જ રખાય છે.", avatarN: (n) => `રોબોટ ${n}` },
};

export function profileFor(lang: Lang): ProfileText {
  return T[lang];
}
