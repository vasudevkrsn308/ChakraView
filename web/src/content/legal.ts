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

const ENGLISH_PREVAILS_MR = "हे भाषांतर तुमच्या सोयीसाठी आहे. मराठी आणि इंग्रजीमध्ये काही फरक असल्यास, इंग्रजी आवृत्ती लागू होईल.";

const MR: Docs = {
  about: {
    metaTitle: "आमच्याबद्दल",
    metaDescription: "ChakraView काय आहे, ते कसे काम करते, आणि ते काय करू शकत नाही.",
    eyebrow: "आमच्याबद्दल",
    title: "सर्वांसाठी सायबर सुरक्षा",
    intro:
      "ChakraView भारतातील कोणालाही संशयास्पद लिंक, मेसेज, QR कोड आणि कॉल तपासायला, पुरावे समजून घ्यायला, आणि पुढे काय करायचे ते जाणून घ्यायला मदत करते, तांत्रिक जाणकार नसतानाही.",
    sections: [
      {
        heading: "हे कसे काम करते",
        paragraphs: [
          "प्रत्येक तपासणी तुम्ही पाठवलेल्या गोष्टीची रचना पाहते (जसे तुमची बँक असल्याचे भासवणारी वेबसाइट), ती भारतातील खऱ्या स्कॅमच्या पद्धतींशी जुळवते, आणि लिंक धोकादायक वेबसाइटच्या सार्वजनिक यादींशी तपासते. प्रत्येक निकालात त्याचे पुरावे, आमची खात्री किती आहे, आणि आम्ही काय तपासू शकलो नाही, हे दाखवले जाते.",
        ],
      },
      {
        heading: "हे काय करू शकत नाही",
        items: [
          "एखादी गोष्ट सुरक्षित असल्याची हमी ते देऊ शकत नाही. दररोज नवीन स्कॅम येतात.",
          "ते फोन कॉल ऐकू, रेकॉर्ड करू किंवा ओळखू शकत नाही.",
          "ते तुमच्या फोन किंवा कॉम्प्युटरमधील व्हायरस शोधू शकत नाही.",
          "ते तुमच्यासाठी पोलीस किंवा बँकेत तक्रार दाखल करू शकत नाही, पण कुठे आणि कशी करायची ते सांगते.",
        ],
      },
      {
        heading: "सुरुवातीची आवृत्ती",
        paragraphs: [
          "ChakraView अजून सुरुवातीच्या टप्प्यात आहे. तपासणीत आमचे स्वतःचे नियम आणि हानिकारक लिंकची URLhaus यादी वापरली जाते. निकालात नेहमी सांगितले जाते की कोणत्या तपासण्या झाल्या.",
        ],
      },
    ],
  },
  privacy: {
    metaTitle: "प्रायव्हसी",
    metaDescription: "तुम्ही तपासलेल्या गोष्टींचे ChakraView काय करते.",
    eyebrow: "मसुदा, कायदेशीर पुनरावलोकन बाकी",
    title: "प्रायव्हसी",
    intro:
      "ही सुरुवातीची आवृत्ती सध्या तुमची माहिती कशी हाताळते, ते सोप्या भाषेत. ChakraView सर्वांसाठी सुरू होण्यापूर्वी याच्या जागी तपासलेले धोरण येईल.",
    sections: [
      {
        heading: "तुम्ही जे तपासता",
        items: [
          "तुम्ही साइन इन नसाल, तर तुम्ही तपासलेले लिंक आणि मेसेज तपासणीनंतर काढून टाकले जातात. काहीही सेव्ह होत नाही.",
          "तुम्ही साइन इन असाल, तर तुमच्या इतिहासात प्रत्येक तपासणीची छोटी नोंद राहते: तपासणीचा प्रकार, निकाल, वेबसाइटचे नाव (लिंकसाठी) किंवा मेसेजचा प्रकार, आढळलेली धोक्याची चिन्हे, आणि तारीख. तुमच्या मेसेजचा मजकूर कधीच ठेवला जात नाही. तुम्ही कोणतीही नोंद हटवू शकता, आणि अहवाल म्हणून सेव्ह न केलेल्या नोंदी 180 दिवसांनी आपोआप हटतात.",
          "पूर्ण अहवाल तेव्हाच ठेवला जातो जेव्हा तुम्ही Save दाबता. त्यात तुम्ही तपासलेल्या गोष्टीचे छोटे भाग (200 अक्षरांपर्यंत) असू शकतात. सेव्ह केलेला अहवाल तुम्ही कधीही हटवू शकता.",
          "QR कोड तुमच्या डिव्हाइसवरच वाचले जातात. फोटो कधीच अपलोड होत नाही; तपासणीसाठी फक्त त्यातील वेब पत्ता पाठवला जातो.",
          "तुम्ही तपासलेले किंवा बनवलेले पासवर्ड तुमच्या डिव्हाइसबाहेर जात नाहीत.",
          "सुरक्षा तपासणीची उत्तरे तुमच्या डिव्हाइसवरच राहतात, ना पाठवली जातात ना सेव्ह होतात.",
          "तुम्ही शेअर केलेला स्कॅम इशारा तुमच्या स्वतःच्या फोनवरून जातो. त्यात फक्त वेबसाइटचे नाव किंवा मेसेजचा प्रकार असतो, तुम्ही पेस्ट केलेले काहीही नाही.",
          "तुम्ही तपासलेले लिंक हानिकारक वेबसाइटच्या सार्वजनिक यादी URLhaus (abuse.ch) वरही पाहिले जातात. फक्त वेब पत्ता पाठवला जातो, मेसेजचा मजकूर कधीच नाही.",
        ],
      },
      {
        heading: "तुमचे अकाउंट",
        items: [
          "आम्ही तुमचा ईमेल पत्ता, बदललेल्या (hashed) स्वरूपातील तुमचा पासवर्ड जो पुन्हा मूळ पासवर्डमध्ये बदलता येत नाही, तुमची शिकण्याची प्रगती आणि तुमच्या सेटिंग्ज ठेवतो.",
          "पासवर्ड रीसेटचे ईमेल Resend नावाच्या ईमेल सेवेमार्फत पाठवले जातात. तिला तुमचा ईमेल पत्ता आणि संदेश मिळतो.",
          "सेटिंग्जमध्ये तुम्ही आमच्याकडे असलेली तुमची सर्व माहिती डाउनलोड करू शकता, किंवा तुमचे अकाउंट आणि त्यासोबत सर्व काही हटवू शकता.",
        ],
      },
      {
        heading: "कुकीज, लॉग आणि ट्रॅकिंग",
        items: [
          "आम्ही दोन आवश्यक कुकीज वापरतो: एक तुम्हाला साइन इन ठेवते, एक फॉर्मचा गैरवापर होण्यापासून वाचवते. कोणतेही जाहिरात किंवा ॲनालिटिक्स ट्रॅकर नाहीत.",
          "तुमचा ब्राउझर तुमची मोठ्या अक्षरांची सेटिंग आणि या भेटीत तुम्ही इंट्रो पाहिला आहे हे लक्षात ठेवतो. हे तुमच्या डिव्हाइसवरच राहतात.",
          "आमचे सर्व्हर छोटे तांत्रिक लॉग ठेवतात (वेळ, पेजचा पत्ता, निकालाचा कोड, किती वेळ लागला, एक रेफरन्स), तुम्ही तपासलेल्या गोष्टीशिवाय.",
          "सुरक्षेसाठी आम्ही साइन इन आणि अकाउंटमधील बदल, छोट्या केलेल्या IP पत्त्यासह नोंदवतो, ज्यामुळे तुमचे नेमके ठिकाण कळत नाही. पत्ता 90 दिवसांनी आणि नोंद एका वर्षानंतर काढून टाकली जाते.",
        ],
      },
      { paragraphs: [ENGLISH_PREVAILS_MR] },
    ],
  },
  terms: {
    metaTitle: "अटी",
    metaDescription: "ChakraView ची सुरुवातीची आवृत्ती वापरण्याच्या अटी.",
    eyebrow: "मसुदा, कायदेशीर पुनरावलोकन बाकी",
    title: "वापराच्या अटी",
    intro: "सुरुवातीच्या आवृत्तीच्या या अटी, सर्वांसाठी सुरू होण्यापूर्वी तपासलेल्या अटींनी बदलल्या जातील.",
    sections: [
      {
        items: [
          "ChakraView आपोआप मार्गदर्शन देते. ते चुकू शकते, आणि कोणतीही गोष्ट सुरक्षित असल्याची कधीच हमी देत नाही.",
          "पैसे किंवा कायदेशीर निर्णयांसाठी फक्त यावर अवलंबून राहू नका. तुमच्या बँकेकडून किंवा अधिकृत मार्गांनी खात्री करा.",
          "इतरांची खाजगी माहिती टाकू नका, आणि ChakraView चा वापर वेबसाइटवर हल्ला करण्यासाठी किंवा त्यांची चाचपणी करण्यासाठी करू नका.",
          "सेवा सर्वांसाठी चालू राहावी म्हणून वापरावर आपोआप लागणाऱ्या मर्यादा आहेत.",
          "पैशांशी संबंधित आणीबाणीत आधी 1930 आणि तुमच्या बँकेला कॉल करा.",
        ],
      },
      { paragraphs: [ENGLISH_PREVAILS_MR] },
    ],
  },
};

const DOCS: Record<Lang, Docs> = { en: EN, hi: HI, mr: MR };

export function docFor(lang: Lang, page: keyof Docs): DocPage {
  return DOCS[lang][page];
}
