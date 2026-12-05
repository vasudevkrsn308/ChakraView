import type { Lang } from "@/i18n/config";

/** About, Privacy and Terms, per language. Privacy and Terms are drafts pending legal review. */
export type DocSection = { heading?: string; paragraphs?: string[]; items?: string[] };
export type DocPage = {
  metaTitle: string;
  metaDescription: string;
  eyebrow: string;
  title: string;
  intro: string;
  sections: DocSection[];
};
type Docs = { about: DocPage; privacy: DocPage; terms: DocPage };

const EN: Docs = {
  about: {
    metaTitle: "About",
    metaDescription: "What ChakraView is, how it works, and what it can't do.",
    eyebrow: "About",
    title: "Cybersecurity for everyone",
    intro:
      "ChakraView helps anyone in India check suspicious links, messages, QR codes and calls, understand the evidence, and know what to do next, without needing to be a tech expert.",
    sections: [
      {
        heading: "How it works",
        paragraphs: [
          "Every check looks at the structure of what you send (for example, a website pretending to be your bank), compares it with patterns from real Indian scams, and checks links against public lists of known harmful websites. Every result shows its evidence, how confident we are, and what we couldn't check.",
        ],
      },
      {
        heading: "What it can't do",
        items: [
          "It can't guarantee anything is safe. New scams appear every day.",
          "It can't listen to, record or identify phone calls.",
          "It can't scan your phone or computer for viruses.",
          "It can't file police or bank complaints for you, but it shows you exactly where and how.",
        ],
      },
      {
        heading: "Early preview",
        paragraphs: [
          "ChakraView is in early development. Checks use built-in rules and the URLhaus list of harmful links. Results always say which checks ran.",
        ],
      },
    ],
  },
  privacy: {
    metaTitle: "Privacy",
    metaDescription: "What ChakraView does with the things you check.",
    eyebrow: "Draft, pending legal review",
    title: "Privacy",
    intro:
      "A plain-language description of how this preview handles your information today. It will be replaced by a reviewed policy before ChakraView launches publicly.",
    sections: [
      {
        heading: "What you check",
        items: [
          "If you aren't signed in, links and messages you check are analysed and then discarded. Nothing is saved.",
          "If you are signed in, your history keeps a short record of each check: what kind it was, the result, the website name (for links) or message type, the warning signs found, and the date. It never keeps the text of your messages. You can delete any entry, and entries are deleted automatically after 180 days unless you saved them as a report.",
          "A full report is kept only when you press Save. It can quote short parts (up to 200 characters) of what you checked. You can delete saved reports at any time.",
          "QR codes are read on your device. The image is never uploaded; only a web address inside it is sent for checking.",
          "Passwords you test or generate never leave your device.",
          "Safety checkup answers stay on your device and are never sent or saved.",
          "A scam warning you share is sent by your own phone. It names only the website or the kind of message, never what you pasted.",
          "Links you check are also looked up on URLhaus (abuse.ch), a public list of harmful websites. Only the web address is sent, never message text.",
        ],
      },
      {
        heading: "Your account",
        items: [
          "We store your email address, your password in scrambled (hashed) form that can't be turned back into the password, your lesson progress and your settings.",
          "Password-reset emails are sent through Resend, an email delivery service. It receives your email address and the message.",
          "In Settings you can download everything we hold about you, or delete your account and all of it.",
        ],
      },
      {
        heading: "Cookies, logs and tracking",
        items: [
          "We use two essential cookies: one keeps you signed in, one protects forms from misuse. No advertising or analytics trackers.",
          "Your browser remembers your larger-text setting, and that you've seen the intro during this visit. These stay on your device.",
          "Our servers keep short technical logs (time, page address, result code, how long it took, a request reference) without the content you checked.",
          "For security we log sign-ins and account changes with a shortened IP address that can't pinpoint you. The address is removed after 90 days and the log entry after one year.",
        ],
      },
    ],
  },
  terms: {
    metaTitle: "Terms",
    metaDescription: "The terms for using the ChakraView preview.",
    eyebrow: "Draft, pending legal review",
    title: "Terms of use",
    intro: "These preview terms will be replaced by reviewed terms before public launch.",
    sections: [
      {
        items: [
          "ChakraView gives automated guidance. It can be wrong, and it never guarantees that something is safe.",
          "Don't rely on it alone for financial or legal decisions. Verify through your bank or official channels.",
          "Don't submit other people's private information, or use ChakraView to attack or probe websites.",
          "Automated limits apply so the service stays available for everyone.",
          "In an emergency involving money, call 1930 and your bank first.",
        ],
      },
    ],
  },
};

const ENGLISH_PREVAILS = "यह अनुवाद आपकी सुविधा के लिए है। अगर हिंदी और अंग्रेज़ी में कोई फ़र्क हो, तो अंग्रेज़ी वाला रूप लागू होगा।";

const HI: Docs = {
  about: {
    metaTitle: "हमारे बारे में",
    metaDescription: "ChakraView क्या है, यह कैसे काम करता है, और यह क्या नहीं कर सकता।",
    eyebrow: "हमारे बारे में",
    title: "सबके लिए साइबर सुरक्षा",
    intro:
      "ChakraView भारत में किसी को भी संदिग्ध लिंक, मैसेज, QR कोड और कॉल जाँचने, सबूत समझने, और आगे क्या करना है यह जानने में मदद करता है, बिना तकनीकी जानकार हुए।",
    sections: [
      {
        heading: "यह कैसे काम करता है",
        paragraphs: [
          "हर जाँच आपकी भेजी चीज़ की बनावट देखती है (जैसे कोई वेबसाइट जो आपका बैंक होने का दिखावा करे), उसे भारत के असली स्कैम के तरीकों से मिलाती है, और लिंक को खतरनाक वेबसाइटों की सार्वजनिक सूचियों से जाँचती है। हर नतीजे में उसका सबूत, हमारा भरोसा कितना है, और हम क्या नहीं जाँच पाए, यह दिखाया जाता है।",
        ],
      },
      {
        heading: "यह क्या नहीं कर सकता",
        items: [
          "यह किसी चीज़ के सुरक्षित होने की गारंटी नहीं दे सकता। हर दिन नए स्कैम आते हैं।",
          "यह फ़ोन कॉल न सुन सकता है, न रिकॉर्ड कर सकता है, न पहचान सकता है।",
          "यह आपके फ़ोन या कंप्यूटर में वायरस नहीं ढूँढ सकता।",
          "यह आपके लिए पुलिस या बैंक में शिकायत दर्ज नहीं कर सकता, पर बताता है कि कहाँ और कैसे करें।",
        ],
      },
      {
        heading: "शुरुआती झलक",
        paragraphs: [
          "ChakraView अभी शुरुआती दौर में है। जाँच में हमारे अपने नियम और हानिकारक लिंक की URLhaus सूची इस्तेमाल होती है। नतीजे में हमेशा बताया जाता है कि कौन सी जाँचें हुईं।",
        ],
      },
    ],
  },
  privacy: {
    metaTitle: "प्राइवेसी",
    metaDescription: "ChakraView आपकी जाँची गई चीज़ों के साथ क्या करता है।",
    eyebrow: "मसौदा, कानूनी समीक्षा बाकी",
    title: "प्राइवेसी",
    intro:
      "आसान भाषा में बताया गया है कि यह शुरुआती संस्करण अभी आपकी जानकारी कैसे सँभालता है। ChakraView के सबके लिए शुरू होने से पहले इसकी जगह जाँची हुई नीति आएगी।",
    sections: [
      {
        heading: "आप जो जाँचते हैं",
        items: [
          "अगर आप साइन इन नहीं हैं, तो आपके जाँचे गए लिंक और मैसेज जाँच के बाद हटा दिए जाते हैं। कुछ भी सेव नहीं होता।",
          "अगर आप साइन इन हैं, तो आपके इतिहास में हर जाँच का छोटा सा रिकॉर्ड रहता है: जाँच किस तरह की थी, नतीजा, वेबसाइट का नाम (लिंक के लिए) या मैसेज का प्रकार, मिले चेतावनी के संकेत, और तारीख़। आपके मैसेज का टेक्स्ट कभी नहीं रखा जाता। आप कोई भी रिकॉर्ड मिटा सकते हैं, और रिपोर्ट के रूप में सेव न किए गए रिकॉर्ड 180 दिन बाद अपने-आप मिट जाते हैं।",
          "पूरी रिपोर्ट तभी रखी जाती है जब आप Save दबाते हैं। उसमें आपकी जाँची चीज़ के छोटे हिस्से (200 अक्षर तक) हो सकते हैं। सेव की गई रिपोर्ट आप कभी भी मिटा सकते हैं।",
          "QR कोड आपके डिवाइस पर ही पढ़े जाते हैं। फ़ोटो कभी अपलोड नहीं होती; जाँच के लिए सिर्फ़ उसके अंदर का वेब पता भेजा जाता है।",
          "जिन पासवर्ड को आप जाँचते या बनाते हैं, वे आपके डिवाइस से बाहर नहीं जाते।",
          "सुरक्षा जाँच के जवाब आपके डिवाइस पर ही रहते हैं, न भेजे जाते हैं न सेव होते हैं।",
          "जो स्कैम चेतावनी आप शेयर करते हैं, वह आपके अपने फ़ोन से जाती है। उसमें सिर्फ़ वेबसाइट या मैसेज के प्रकार का नाम होता है, आपका चिपकाया हुआ कुछ नहीं।",
          "आपके जाँचे गए लिंक हानिकारक वेबसाइटों की सार्वजनिक सूची URLhaus (abuse.ch) पर भी देखे जाते हैं। सिर्फ़ वेब पता भेजा जाता है, मैसेज का टेक्स्ट कभी नहीं।",
        ],
      },
      {
        heading: "आपका अकाउंट",
        items: [
          "हम आपका ईमेल पता, बदले हुए (hashed) रूप में आपका पासवर्ड जिसे वापस असली पासवर्ड नहीं बनाया जा सकता, आपकी पढ़ाई की प्रगति और आपकी सेटिंग्स रखते हैं।",
          "पासवर्ड रीसेट के ईमेल Resend नाम की ईमेल सेवा से भेजे जाते हैं। उसे आपका ईमेल पता और संदेश मिलता है।",
          "सेटिंग्स में आप हमारे पास रखी अपनी सारी जानकारी डाउनलोड कर सकते हैं, या अपना अकाउंट और उसके साथ सब कुछ मिटा सकते हैं।",
        ],
      },
      {
        heading: "कुकीज़, लॉग और ट्रैकिंग",
        items: [
          "हम दो ज़रूरी कुकीज़ इस्तेमाल करते हैं: एक आपको साइन इन रखती है, एक फ़ॉर्म को गलत इस्तेमाल से बचाती है। कोई विज्ञापन या एनालिटिक्स ट्रैकर नहीं।",
          "आपका ब्राउज़र आपकी बड़े अक्षर वाली सेटिंग और यह याद रखता है कि इस विज़िट में आपने इंट्रो देख लिया है। ये आपके डिवाइस पर ही रहते हैं।",
          "हमारे सर्वर छोटे तकनीकी लॉग रखते हैं (समय, पेज का पता, नतीजे का कोड, कितना समय लगा, एक रेफ़रेंस), आपकी जाँची गई चीज़ के बिना।",
          "सुरक्षा के लिए हम साइन इन और अकाउंट में बदलाव, छोटे किए गए IP पते के साथ दर्ज करते हैं, जिससे आपकी सही जगह पता नहीं चलती। पता 90 दिन बाद और रिकॉर्ड एक साल बाद हटा दिया जाता है।",
        ],
      },
      { paragraphs: [ENGLISH_PREVAILS] },
    ],
  },
  terms: {
    metaTitle: "शर्तें",
    metaDescription: "ChakraView के शुरुआती संस्करण को इस्तेमाल करने की शर्तें।",
    eyebrow: "मसौदा, कानूनी समीक्षा बाकी",
    title: "इस्तेमाल की शर्तें",
    intro: "शुरुआती संस्करण की ये शर्तें, सबके लिए शुरू होने से पहले जाँची हुई शर्तों से बदल दी जाएँगी।",
    sections: [
      {
        items: [
          "ChakraView अपने-आप मार्गदर्शन देता है। यह गलत हो सकता है, और कभी गारंटी नहीं देता कि कोई चीज़ सुरक्षित है।",
          "पैसे या कानूनी फ़ैसलों के लिए सिर्फ़ इस पर भरोसा न करें। अपने बैंक या आधिकारिक माध्यमों से पुष्टि करें।",
          "दूसरों की निजी जानकारी न डालें, और ChakraView का इस्तेमाल वेबसाइटों पर हमला करने या उन्हें टटोलने के लिए न करें।",
          "सेवा सबके लिए चलती रहे, इसलिए इस्तेमाल पर अपने-आप लगने वाली सीमाएँ हैं।",
          "पैसे से जुड़ी इमरजेंसी में पहले 1930 और अपने बैंक को कॉल करें।",
        ],
      },
      { paragraphs: [ENGLISH_PREVAILS] },
    ],
  },
};

const DOCS: Record<Lang, Docs> = { en: EN, hi: HI };

export function docFor(lang: Lang, page: keyof Docs): DocPage {
  return DOCS[lang][page];
}
