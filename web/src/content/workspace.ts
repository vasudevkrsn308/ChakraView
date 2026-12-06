import type { Lang } from "@/i18n/config";

/**
 * Workspace, saved reports, notifications page, settings centre and analytics range
 * (owner brief 2026-12-06). "Projects" = your checks and saved reports; "tasks" = safety to-dos.
 */
export type WorkspaceText = {
  ws: {
    title: string; subtitle: string; tabs: { todo: string; done: string; checks: string; reports: string };
    open: (n: number) => string; doneCount: (n: number) => string; allDone: string;
    tasks: { verify: string; verifyWhy: string; checkup: string; checkupWhy: string; weak: (area: string) => string; weakWhy: string; lesson: (t: string) => string; lessonWhy: string; save: (s: string) => string; saveWhy: string; first: string; firstWhy: string };
    search: string; kind: string; result: string; sort: string; newest: string; oldest: string; riskiest: string; all: string; risky: string; unsure: string; clear: string;
    noMatch: string; noChecks: string; noReports: string; open2: string; remove: string; confirm: string; cancel: string; removed: string; go: string;
  };
  notif: { title: string; subtitle: string; all: string; unread: string; security: string; results: string; off: string; settings: string };
  set: {
    title: string; sections: { profile: string; appearance: string; language: string; notifications: string; privacy: string; security: string };
    appearanceHint: string; larger: string; largerHint: string; languageHint: string; emailLanguage: string; emailLanguageHint: string;
    inApp: string; inAppHint: string; emailSecurity: string; emailSecurityHint: string; saved: string; failed: string;
    erase: string; eraseHint: string; eraseConfirm: string; erased: (n: number) => string; exportHint: string; onDevice: string; onDeviceHint: string; clearDevice: string; clearedDevice: string;
  };
  range: { label: string; d7: string; d30: string; d90: string; vsPrev: (pct: string) => string; noPrev: string; trend: string };
};

const T: Record<Lang, WorkspaceText> = {
  en: {
    ws: {
      title: "My workspace", subtitle: "Your safety to-dos, your checks and your saved reports in one place.",
      tabs: { todo: "To do", done: "Done", checks: "My checks", reports: "Saved reports" },
      open: (n) => `${n} to do`, doneCount: (n) => `${n} done`, allDone: "Nothing left to do. Well done.",
      tasks: {
        verify: "Confirm your email address", verifyWhy: "So you can reset your password if you ever lose it.",
        checkup: "Take the 2-minute safety checkup", checkupWhy: "Find your weakest safety habit first.",
        weak: (a) => `Improve: ${a}`, weakWhy: "Your checkup score here is below 60.",
        lesson: (t) => `Lesson: ${t}`, lessonWhy: "5 minutes, with a short quiz.",
        save: (s) => `Save the report for ${s}`, saveWhy: "A high-risk result. Keep it as evidence if you need to report it.",
        first: "Run your first check", firstWhy: "Paste a link or message you weren't sure about.",
      },
      search: "Search", kind: "Type", result: "Result", sort: "Sort", newest: "Newest first", oldest: "Oldest first", riskiest: "Highest risk first",
      all: "All", risky: "High or critical", unsure: "Medium, low or unverified", clear: "No known threat",
      noMatch: "Nothing matches these filters.", noChecks: "No checks yet.", noReports: "No saved reports yet. Save one from any result.",
      open2: "Open", remove: "Delete", confirm: "Delete this?", cancel: "Keep", removed: "Deleted.", go: "Start",
    },
    notif: { title: "Notifications", subtitle: "Risky results and important account changes, newest first.", all: "All", unread: "Unread", security: "Security", results: "Check results", off: "In-app notifications are off. Turn them on in Settings to see new alerts here.", settings: "Notification settings" },
    set: {
      title: "Settings", sections: { profile: "Profile", appearance: "Appearance", language: "Language", notifications: "Notifications", privacy: "Privacy & data", security: "Account & security" },
      appearanceHint: "Saved on this device.", larger: "Larger text & simpler view", largerHint: "Bigger text and no non-essential motion.",
      languageHint: "Language of the website on this device.", emailLanguage: "Language for emails", emailLanguageHint: "Used for security emails like password resets.",
      inApp: "In-app notifications", inAppHint: "Show risky results and account alerts under the bell.",
      emailSecurity: "Security emails", emailSecurityHint: "Tell me by email about password changes and new sign-ins.",
      saved: "Saved.", failed: "Couldn't save. Try again.",
      erase: "Erase my check history", eraseHint: "Deletes every check except the ones you saved as reports. Can't be undone.", eraseConfirm: "Erase history permanently", erased: (n) => `${n} checks erased.`,
      exportHint: "Download everything we keep about you as a file.",
      onDevice: "Data on this device", onDeviceHint: "Your check history, saved reports, profile, settings and lesson progress are kept in this browser only.", clearDevice: "Erase everything on this device", clearedDevice: "Everything on this device was erased.",
    },
    range: { label: "Period", d7: "7 days", d30: "30 days", d90: "90 days", vsPrev: (p) => `${p} vs previous period`, noPrev: "No earlier period to compare", trend: "Checks over time" },
  },
  hi: {
    ws: {
      title: "मेरा वर्कस्पेस", subtitle: "आपके सुरक्षा काम, आपकी जाँचें और सेव की हुई रिपोर्ट एक जगह।",
      tabs: { todo: "करने हैं", done: "हो गए", checks: "मेरी जाँचें", reports: "सेव की हुई रिपोर्ट" },
      open: (n) => `${n} बाकी`, doneCount: (n) => `${n} पूरे`, allDone: "कुछ बाकी नहीं। बहुत बढ़िया।",
      tasks: {
        verify: "अपना ईमेल पुष्ट करें", verifyWhy: "ताकि पासवर्ड भूलने पर आप उसे रीसेट कर सकें।",
        checkup: "2 मिनट की सुरक्षा जाँच करें", checkupWhy: "सबसे कमज़ोर सुरक्षा आदत पहले पहचानें।",
        weak: (a) => `सुधारें: ${a}`, weakWhy: "यहाँ आपका स्कोर 60 से कम है।",
        lesson: (t) => `पाठ: ${t}`, lessonWhy: "5 मिनट, छोटी प्रश्नोत्तरी के साथ।",
        save: (s) => `${s} की रिपोर्ट सेव करें`, saveWhy: "ज़्यादा खतरे वाला नतीजा। शिकायत के लिए सबूत के तौर पर रखें।",
        first: "अपनी पहली जाँच करें", firstWhy: "जिस लिंक या मैसेज पर शक हो, उसे पेस्ट करें।",
      },
      search: "खोजें", kind: "प्रकार", result: "नतीजा", sort: "क्रम", newest: "नए पहले", oldest: "पुराने पहले", riskiest: "ज़्यादा खतरा पहले",
      all: "सभी", risky: "ज़्यादा या बहुत ज़्यादा खतरा", unsure: "मध्यम, कम या जाँच नहीं हो सकी", clear: "कोई जाना-पहचाना खतरा नहीं",
      noMatch: "इन फ़िल्टर से कुछ नहीं मिला।", noChecks: "अभी कोई जाँच नहीं।", noReports: "अभी कोई रिपोर्ट सेव नहीं। किसी भी नतीजे से सेव करें।",
      open2: "खोलें", remove: "हटाएँ", confirm: "इसे हटाएँ?", cancel: "रहने दें", removed: "हटा दिया।", go: "शुरू करें",
    },
    notif: { title: "सूचनाएँ", subtitle: "खतरे वाले नतीजे और अकाउंट के ज़रूरी बदलाव, नए पहले।", all: "सभी", unread: "न पढ़ी", security: "सुरक्षा", results: "जाँच के नतीजे", off: "इन-ऐप सूचनाएँ बंद हैं। नई चेतावनियाँ यहाँ देखने के लिए सेटिंग्स में चालू करें।", settings: "सूचना सेटिंग्स" },
    set: {
      title: "सेटिंग्स", sections: { profile: "प्रोफ़ाइल", appearance: "रूप-रंग", language: "भाषा", notifications: "सूचनाएँ", privacy: "निजता और डेटा", security: "अकाउंट और सुरक्षा" },
      appearanceHint: "इसी डिवाइस पर सेव होता है।", larger: "बड़े अक्षर और सरल दृश्य", largerHint: "बड़ा टेक्स्ट और बिना ज़रूरी एनिमेशन नहीं।",
      languageHint: "इस डिवाइस पर वेबसाइट की भाषा।", emailLanguage: "ईमेल की भाषा", emailLanguageHint: "पासवर्ड रीसेट जैसे सुरक्षा ईमेल के लिए।",
      inApp: "इन-ऐप सूचनाएँ", inAppHint: "घंटी में खतरे वाले नतीजे और अकाउंट चेतावनियाँ दिखाएँ।",
      emailSecurity: "सुरक्षा ईमेल", emailSecurityHint: "पासवर्ड बदलने और नए साइन-इन पर ईमेल से बताएँ।",
      saved: "सेव हो गया।", failed: "सेव नहीं हुआ। फिर कोशिश करें।",
      erase: "मेरा जाँच इतिहास मिटाएँ", eraseHint: "रिपोर्ट के रूप में सेव जाँचों को छोड़कर सब हटा देता है। वापस नहीं हो सकता।", eraseConfirm: "इतिहास हमेशा के लिए मिटाएँ", erased: (n) => `${n} जाँचें मिटाई गईं।`,
      exportHint: "हमारे पास आपके बारे में जो भी है, उसे फ़ाइल के रूप में डाउनलोड करें।",
      onDevice: "इस डिवाइस का डेटा", onDeviceHint: "आपका जाँच इतिहास, सेव रिपोर्ट, प्रोफ़ाइल, सेटिंग्स और पाठ की प्रगति सिर्फ़ इसी ब्राउज़र में रखी जाती है।", clearDevice: "इस डिवाइस से सब कुछ मिटाएँ", clearedDevice: "इस डिवाइस से सब कुछ मिटा दिया गया।",
    },
    range: { label: "अवधि", d7: "7 दिन", d30: "30 दिन", d90: "90 दिन", vsPrev: (p) => `पिछली अवधि से ${p}`, noPrev: "तुलना के लिए पिछली अवधि नहीं", trend: "समय के साथ जाँचें" },
  },
  mr: {
    ws: {
      title: "माझे वर्कस्पेस", subtitle: "तुमची सुरक्षा कामे, तपासण्या आणि सेव्ह केलेले अहवाल एकाच ठिकाणी.",
      tabs: { todo: "करायचे", done: "पूर्ण", checks: "माझ्या तपासण्या", reports: "सेव्ह केलेले अहवाल" },
      open: (n) => `${n} बाकी`, doneCount: (n) => `${n} पूर्ण`, allDone: "काहीही बाकी नाही. छान.",
      tasks: {
        verify: "तुमचा ईमेल पुष्ट करा", verifyWhy: "पासवर्ड विसरल्यास तो रीसेट करता यावा म्हणून.",
        checkup: "2 मिनिटांची सुरक्षा तपासणी करा", checkupWhy: "सर्वात कमकुवत सवय आधी ओळखा.",
        weak: (a) => `सुधारा: ${a}`, weakWhy: "इथे तुमचे गुण 60 पेक्षा कमी आहेत.",
        lesson: (t) => `धडा: ${t}`, lessonWhy: "5 मिनिटे, छोट्या प्रश्नमंजुषेसह.",
        save: (s) => `${s} चा अहवाल सेव्ह करा`, saveWhy: "जास्त धोक्याचा निकाल. तक्रारीसाठी पुरावा म्हणून ठेवा.",
        first: "तुमची पहिली तपासणी करा", firstWhy: "शंका असलेली लिंक किंवा मेसेज पेस्ट करा.",
      },
      search: "शोधा", kind: "प्रकार", result: "निकाल", sort: "क्रम", newest: "नवीन आधी", oldest: "जुने आधी", riskiest: "जास्त धोका आधी",
      all: "सर्व", risky: "जास्त किंवा अत्यंत धोका", unsure: "मध्यम, कमी किंवा तपासता आले नाही", clear: "कोणताही ज्ञात धोका नाही",
      noMatch: "या फिल्टरशी काहीही जुळत नाही.", noChecks: "अजून तपासण्या नाहीत.", noReports: "अजून कोणताही अहवाल सेव्ह नाही. कोणत्याही निकालातून सेव्ह करा.",
      open2: "उघडा", remove: "हटवा", confirm: "हे हटवायचे?", cancel: "राहू द्या", removed: "हटवले.", go: "सुरू करा",
    },
    notif: { title: "सूचना", subtitle: "धोकादायक निकाल आणि अकाउंटमधील महत्त्वाचे बदल, नवीन आधी.", all: "सर्व", unread: "न वाचलेल्या", security: "सुरक्षा", results: "तपासणी निकाल", off: "इन-ॲप सूचना बंद आहेत. नवीन इशारे इथे पाहण्यासाठी सेटिंग्जमध्ये चालू करा.", settings: "सूचना सेटिंग्ज" },
    set: {
      title: "सेटिंग्ज", sections: { profile: "प्रोफाइल", appearance: "स्वरूप", language: "भाषा", notifications: "सूचना", privacy: "गोपनीयता आणि डेटा", security: "अकाउंट आणि सुरक्षा" },
      appearanceHint: "याच डिव्हाइसवर सेव्ह होते.", larger: "मोठी अक्षरे आणि सोपे दृश्य", largerHint: "मोठा मजकूर आणि अनावश्यक हालचाल नाही.",
      languageHint: "या डिव्हाइसवर वेबसाइटची भाषा.", emailLanguage: "ईमेलची भाषा", emailLanguageHint: "पासवर्ड रीसेटसारख्या सुरक्षा ईमेलसाठी.",
      inApp: "इन-ॲप सूचना", inAppHint: "घंटीखाली धोकादायक निकाल आणि अकाउंट इशारे दाखवा.",
      emailSecurity: "सुरक्षा ईमेल", emailSecurityHint: "पासवर्ड बदल आणि नवीन साइन-इनबद्दल ईमेलने कळवा.",
      saved: "सेव्ह झाले.", failed: "सेव्ह झाले नाही. पुन्हा प्रयत्न करा.",
      erase: "माझा तपासणी इतिहास पुसा", eraseHint: "अहवाल म्हणून सेव्ह केलेल्या तपासण्या सोडून सर्व हटवते. परत आणता येत नाही.", eraseConfirm: "इतिहास कायमचा पुसा", erased: (n) => `${n} तपासण्या पुसल्या.`,
      exportHint: "आमच्याकडे तुमच्याबद्दल असलेले सर्व फाइल म्हणून डाउनलोड करा.",
      onDevice: "या डिव्हाइसवरील डेटा", onDeviceHint: "तुमचा तपासणी इतिहास, सेव्ह अहवाल, प्रोफाइल, सेटिंग्ज आणि धड्यांची प्रगती फक्त याच ब्राउझरमध्ये ठेवली जाते.", clearDevice: "या डिव्हाइसवरील सर्व पुसा", clearedDevice: "या डिव्हाइसवरील सर्व पुसले.",
    },
    range: { label: "कालावधी", d7: "7 दिवस", d30: "30 दिवस", d90: "90 दिवस", vsPrev: (p) => `मागील कालावधीपेक्षा ${p}`, noPrev: "तुलनेसाठी मागील कालावधी नाही", trend: "कालानुसार तपासण्या" },
  },
  bn: {
    ws: {
      title: "আমার ওয়ার্কস্পেস", subtitle: "আপনার নিরাপত্তার কাজ, যাচাই আর সেভ করা রিপোর্ট এক জায়গায়।",
      tabs: { todo: "করার আছে", done: "হয়ে গেছে", checks: "আমার যাচাই", reports: "সেভ করা রিপোর্ট" },
      open: (n) => `${n}টি বাকি`, doneCount: (n) => `${n}টি শেষ`, allDone: "আর কিছু বাকি নেই। দারুণ।",
      tasks: {
        verify: "আপনার ইমেল নিশ্চিত করুন", verifyWhy: "পাসওয়ার্ড ভুলে গেলে যাতে রিসেট করতে পারেন।",
        checkup: "2 মিনিটের নিরাপত্তা চেকআপ নিন", checkupWhy: "সবচেয়ে দুর্বল অভ্যাসটি আগে খুঁজুন।",
        weak: (a) => `উন্নত করুন: ${a}`, weakWhy: "এখানে আপনার স্কোর 60-এর কম।",
        lesson: (t) => `পাঠ: ${t}`, lessonWhy: "5 মিনিট, ছোট কুইজসহ।",
        save: (s) => `${s}-এর রিপোর্ট সেভ করুন`, saveWhy: "বেশি ঝুঁকির ফল। অভিযোগের জন্য প্রমাণ হিসেবে রাখুন।",
        first: "প্রথম যাচাই করুন", firstWhy: "সন্দেহজনক লিংক বা মেসেজ পেস্ট করুন।",
      },
      search: "খুঁজুন", kind: "ধরন", result: "ফল", sort: "সাজান", newest: "নতুন আগে", oldest: "পুরোনো আগে", riskiest: "বেশি ঝুঁকি আগে",
      all: "সব", risky: "বেশি বা গুরুতর ঝুঁকি", unsure: "মাঝারি, কম বা যাচাই করা যায়নি", clear: "কোনো পরিচিত বিপদ নেই",
      noMatch: "এই ফিল্টারে কিছু মেলেনি।", noChecks: "এখনও কোনো যাচাই নেই।", noReports: "এখনও কোনো রিপোর্ট সেভ নেই। যেকোনো ফল থেকে সেভ করুন।",
      open2: "খুলুন", remove: "মুছুন", confirm: "এটি মুছবেন?", cancel: "থাক", removed: "মুছে ফেলা হয়েছে।", go: "শুরু করুন",
    },
    notif: { title: "বিজ্ঞপ্তি", subtitle: "ঝুঁকিপূর্ণ ফল ও অ্যাকাউন্টের গুরুত্বপূর্ণ পরিবর্তন, নতুন আগে।", all: "সব", unread: "অপঠিত", security: "নিরাপত্তা", results: "যাচাইয়ের ফল", off: "ইন-অ্যাপ বিজ্ঞপ্তি বন্ধ। নতুন সতর্কতা এখানে দেখতে সেটিংসে চালু করুন।", settings: "বিজ্ঞপ্তি সেটিংস" },
    set: {
      title: "সেটিংস", sections: { profile: "প্রোফাইল", appearance: "চেহারা", language: "ভাষা", notifications: "বিজ্ঞপ্তি", privacy: "গোপনীয়তা ও ডেটা", security: "অ্যাকাউন্ট ও নিরাপত্তা" },
      appearanceHint: "এই ডিভাইসে সেভ হয়।", larger: "বড় লেখা ও সহজ দৃশ্য", largerHint: "বড় লেখা, অপ্রয়োজনীয় অ্যানিমেশন নেই।",
      languageHint: "এই ডিভাইসে ওয়েবসাইটের ভাষা।", emailLanguage: "ইমেলের ভাষা", emailLanguageHint: "পাসওয়ার্ড রিসেটের মতো নিরাপত্তা ইমেলের জন্য।",
      inApp: "ইন-অ্যাপ বিজ্ঞপ্তি", inAppHint: "ঘণ্টার নিচে ঝুঁকিপূর্ণ ফল ও অ্যাকাউন্ট সতর্কতা দেখান।",
      emailSecurity: "নিরাপত্তা ইমেল", emailSecurityHint: "পাসওয়ার্ড বদল ও নতুন সাইন-ইন হলে ইমেলে জানান।",
      saved: "সেভ হয়েছে।", failed: "সেভ করা যায়নি। আবার চেষ্টা করুন।",
      erase: "আমার যাচাইয়ের ইতিহাস মুছুন", eraseHint: "রিপোর্ট হিসেবে সেভ করা যাচাই ছাড়া সব মুছে দেয়। ফেরানো যাবে না।", eraseConfirm: "ইতিহাস চিরতরে মুছুন", erased: (n) => `${n}টি যাচাই মুছে ফেলা হয়েছে।`,
      exportHint: "আপনার সম্পর্কে আমাদের কাছে যা আছে তা ফাইল হিসেবে ডাউনলোড করুন।",
      onDevice: "এই ডিভাইসের ডেটা", onDeviceHint: "আপনার যাচাইয়ের ইতিহাস, সেভ রিপোর্ট, প্রোফাইল, সেটিংস ও পাঠের অগ্রগতি শুধু এই ব্রাউজারে রাখা হয়।", clearDevice: "এই ডিভাইস থেকে সব মুছুন", clearedDevice: "এই ডিভাইস থেকে সব মুছে ফেলা হয়েছে।",
    },
    range: { label: "সময়কাল", d7: "7 দিন", d30: "30 দিন", d90: "90 দিন", vsPrev: (p) => `আগের সময়ের তুলনায় ${p}`, noPrev: "তুলনার জন্য আগের সময় নেই", trend: "সময়ের সঙ্গে যাচাই" },
  },
  ta: {
    ws: {
      title: "என் பணியிடம்", subtitle: "உங்கள் பாதுகாப்புப் பணிகள், சரிபார்ப்புகள், சேமித்த அறிக்கைகள் ஒரே இடத்தில்.",
      tabs: { todo: "செய்ய வேண்டியவை", done: "முடிந்தவை", checks: "என் சரிபார்ப்புகள்", reports: "சேமித்த அறிக்கைகள்" },
      open: (n) => `${n} மீதம்`, doneCount: (n) => `${n} முடிந்தன`, allDone: "செய்ய எதுவும் இல்லை. அருமை.",
      tasks: {
        verify: "உங்கள் மின்னஞ்சலை உறுதிசெய்யுங்கள்", verifyWhy: "கடவுச்சொல்லை மறந்தால் மீட்டமைக்க முடியும்.",
        checkup: "2 நிமிட பாதுகாப்புச் சோதனை", checkupWhy: "மிகப் பலவீனமான பழக்கத்தை முதலில் கண்டறியுங்கள்.",
        weak: (a) => `மேம்படுத்துங்கள்: ${a}`, weakWhy: "இங்கே உங்கள் மதிப்பெண் 60-க்குக் குறைவு.",
        lesson: (t) => `பாடம்: ${t}`, lessonWhy: "5 நிமிடம், சிறு வினாடி வினாவுடன்.",
        save: (s) => `${s} அறிக்கையைச் சேமியுங்கள்`, saveWhy: "அதிக ஆபத்து முடிவு. புகார் செய்ய ஆதாரமாக வைத்திருங்கள்.",
        first: "முதல் சரிபார்ப்பைச் செய்யுங்கள்", firstWhy: "சந்தேகமான இணைப்பு அல்லது செய்தியை ஒட்டுங்கள்.",
      },
      search: "தேடு", kind: "வகை", result: "முடிவு", sort: "வரிசை", newest: "புதியவை முதலில்", oldest: "பழையவை முதலில்", riskiest: "அதிக ஆபத்து முதலில்",
      all: "அனைத்தும்", risky: "அதிக அல்லது மிக அதிக ஆபத்து", unsure: "நடுத்தர, குறைவு அல்லது சரிபார்க்க முடியவில்லை", clear: "அறியப்பட்ட அச்சுறுத்தல் இல்லை",
      noMatch: "இந்த வடிகட்டிகளுக்கு எதுவும் பொருந்தவில்லை.", noChecks: "இன்னும் சரிபார்ப்பு இல்லை.", noReports: "இன்னும் சேமித்த அறிக்கை இல்லை. எந்த முடிவிலிருந்தும் சேமிக்கலாம்.",
      open2: "திற", remove: "நீக்கு", confirm: "இதை நீக்கவா?", cancel: "வேண்டாம்", removed: "நீக்கப்பட்டது.", go: "தொடங்கு",
    },
    notif: { title: "அறிவிப்புகள்", subtitle: "ஆபத்தான முடிவுகளும் முக்கிய கணக்கு மாற்றங்களும், புதியவை முதலில்.", all: "அனைத்தும்", unread: "படிக்காதவை", security: "பாதுகாப்பு", results: "சரிபார்ப்பு முடிவுகள்", off: "ஆப்-உள் அறிவிப்புகள் அணைக்கப்பட்டுள்ளன. புதிய எச்சரிக்கைகளைப் பார்க்க அமைப்புகளில் இயக்கவும்.", settings: "அறிவிப்பு அமைப்புகள்" },
    set: {
      title: "அமைப்புகள்", sections: { profile: "சுயவிவரம்", appearance: "தோற்றம்", language: "மொழி", notifications: "அறிவிப்புகள்", privacy: "தனியுரிமை, தரவு", security: "கணக்கு, பாதுகாப்பு" },
      appearanceHint: "இந்தச் சாதனத்தில் சேமிக்கப்படும்.", larger: "பெரிய எழுத்து, எளிய தோற்றம்", largerHint: "பெரிய எழுத்து, தேவையற்ற அசைவு இல்லை.",
      languageHint: "இந்தச் சாதனத்தில் இணையதள மொழி.", emailLanguage: "மின்னஞ்சல் மொழி", emailLanguageHint: "கடவுச்சொல் மீட்டமைப்பு போன்ற பாதுகாப்பு மின்னஞ்சல்களுக்கு.",
      inApp: "ஆப்-உள் அறிவிப்புகள்", inAppHint: "மணியின் கீழ் ஆபத்தான முடிவுகள், கணக்கு எச்சரிக்கைகளைக் காட்டு.",
      emailSecurity: "பாதுகாப்பு மின்னஞ்சல்கள்", emailSecurityHint: "கடவுச்சொல் மாற்றம், புதிய உள்நுழைவு பற்றி மின்னஞ்சலில் சொல்லுங்கள்.",
      saved: "சேமிக்கப்பட்டது.", failed: "சேமிக்க முடியவில்லை. மீண்டும் முயலவும்.",
      erase: "என் சரிபார்ப்பு வரலாற்றை அழி", eraseHint: "அறிக்கையாகச் சேமித்தவை தவிர அனைத்தையும் நீக்கும். திரும்பப் பெற முடியாது.", eraseConfirm: "வரலாற்றை நிரந்தரமாக அழி", erased: (n) => `${n} சரிபார்ப்புகள் அழிக்கப்பட்டன.`,
      exportHint: "உங்களைப் பற்றி நாங்கள் வைத்திருக்கும் அனைத்தையும் கோப்பாகப் பதிவிறக்குங்கள்.",
      onDevice: "இந்தச் சாதனத்தின் தரவு", onDeviceHint: "உங்கள் சரிபார்ப்பு வரலாறு, சேமித்த அறிக்கைகள், சுயவிவரம், அமைப்புகள், பாட முன்னேற்றம் இந்த உலாவியில் மட்டுமே வைக்கப்படும்.", clearDevice: "இந்தச் சாதனத்தில் உள்ள அனைத்தையும் அழி", clearedDevice: "இந்தச் சாதனத்தில் உள்ள அனைத்தும் அழிக்கப்பட்டன.",
    },
    range: { label: "காலம்", d7: "7 நாட்கள்", d30: "30 நாட்கள்", d90: "90 நாட்கள்", vsPrev: (p) => `முந்தைய காலத்தை விட ${p}`, noPrev: "ஒப்பிட முந்தைய காலம் இல்லை", trend: "காலப்போக்கில் சரிபார்ப்புகள்" },
  },
  te: {
    ws: {
      title: "నా వర్క్‌స్పేస్", subtitle: "మీ భద్రతా పనులు, తనిఖీలు, సేవ్ చేసిన రిపోర్ట్‌లు ఒకే చోట.",
      tabs: { todo: "చేయాల్సినవి", done: "పూర్తయినవి", checks: "నా తనిఖీలు", reports: "సేవ్ చేసిన రిపోర్ట్‌లు" },
      open: (n) => `${n} మిగిలి ఉన్నాయి`, doneCount: (n) => `${n} పూర్తి`, allDone: "చేయాల్సింది ఏమీ లేదు. బాగుంది.",
      tasks: {
        verify: "మీ ఈమెయిల్‌ను నిర్ధారించండి", verifyWhy: "పాస్‌వర్డ్ మర్చిపోతే రీసెట్ చేయడానికి.",
        checkup: "2 నిమిషాల భద్రతా తనిఖీ చేయండి", checkupWhy: "బలహీనమైన అలవాటును ముందుగా కనుగొనండి.",
        weak: (a) => `మెరుగుపరచండి: ${a}`, weakWhy: "ఇక్కడ మీ స్కోర్ 60 కంటే తక్కువ.",
        lesson: (t) => `పాఠం: ${t}`, lessonWhy: "5 నిమిషాలు, చిన్న క్విజ్‌తో.",
        save: (s) => `${s} రిపోర్ట్‌ను సేవ్ చేయండి`, saveWhy: "ఎక్కువ ప్రమాద ఫలితం. ఫిర్యాదుకు సాక్ష్యంగా ఉంచుకోండి.",
        first: "మీ మొదటి తనిఖీ చేయండి", firstWhy: "అనుమానంగా ఉన్న లింక్ లేదా మెసేజ్ పేస్ట్ చేయండి.",
      },
      search: "వెతకండి", kind: "రకం", result: "ఫలితం", sort: "క్రమం", newest: "కొత్తవి ముందు", oldest: "పాతవి ముందు", riskiest: "ఎక్కువ ప్రమాదం ముందు",
      all: "అన్నీ", risky: "ఎక్కువ లేదా తీవ్ర ప్రమాదం", unsure: "మధ్యస్థ, తక్కువ లేదా నిర్ధారించలేకపోయాం", clear: "తెలిసిన ప్రమాదం లేదు",
      noMatch: "ఈ ఫిల్టర్‌లకు ఏదీ సరిపోలలేదు.", noChecks: "ఇంకా తనిఖీలు లేవు.", noReports: "ఇంకా సేవ్ చేసిన రిపోర్ట్ లేదు. ఏ ఫలితం నుండైనా సేవ్ చేయండి.",
      open2: "తెరవండి", remove: "తొలగించు", confirm: "దీన్ని తొలగించాలా?", cancel: "వద్దు", removed: "తొలగించబడింది.", go: "ప్రారంభించు",
    },
    notif: { title: "నోటిఫికేషన్లు", subtitle: "ప్రమాదకర ఫలితాలు, ముఖ్యమైన ఖాతా మార్పులు, కొత్తవి ముందు.", all: "అన్నీ", unread: "చదవనివి", security: "భద్రత", results: "తనిఖీ ఫలితాలు", off: "యాప్‌లో నోటిఫికేషన్లు ఆఫ్‌లో ఉన్నాయి. కొత్త హెచ్చరికలు ఇక్కడ చూడటానికి సెట్టింగ్‌లలో ఆన్ చేయండి.", settings: "నోటిఫికేషన్ సెట్టింగ్‌లు" },
    set: {
      title: "సెట్టింగ్‌లు", sections: { profile: "ప్రొఫైల్", appearance: "రూపం", language: "భాష", notifications: "నోటిఫికేషన్లు", privacy: "గోప్యత, డేటా", security: "ఖాతా, భద్రత" },
      appearanceHint: "ఈ పరికరంలో సేవ్ అవుతుంది.", larger: "పెద్ద అక్షరాలు, సరళమైన వీక్షణ", largerHint: "పెద్ద అక్షరాలు, అనవసర కదలిక ఉండదు.",
      languageHint: "ఈ పరికరంలో వెబ్‌సైట్ భాష.", emailLanguage: "ఈమెయిల్ భాష", emailLanguageHint: "పాస్‌వర్డ్ రీసెట్ లాంటి భద్రతా ఈమెయిల్‌ల కోసం.",
      inApp: "యాప్‌లో నోటిఫికేషన్లు", inAppHint: "గంట కింద ప్రమాదకర ఫలితాలు, ఖాతా హెచ్చరికలు చూపించు.",
      emailSecurity: "భద్రతా ఈమెయిల్‌లు", emailSecurityHint: "పాస్‌వర్డ్ మార్పు, కొత్త సైన్-ఇన్ గురించి ఈమెయిల్‌లో చెప్పండి.",
      saved: "సేవ్ అయింది.", failed: "సేవ్ కాలేదు. మళ్లీ ప్రయత్నించండి.",
      erase: "నా తనిఖీ చరిత్రను తుడిచివేయి", eraseHint: "రిపోర్ట్‌లుగా సేవ్ చేసినవి తప్ప అన్నీ తొలగిస్తుంది. తిరిగి తేలేము.", eraseConfirm: "చరిత్రను శాశ్వతంగా తుడిచివేయి", erased: (n) => `${n} తనిఖీలు తుడిచివేయబడ్డాయి.`,
      exportHint: "మీ గురించి మా దగ్గర ఉన్నదంతా ఫైల్‌గా డౌన్‌లోడ్ చేయండి.",
      onDevice: "ఈ పరికరంలోని డేటా", onDeviceHint: "మీ తనిఖీ చరిత్ర, సేవ్ రిపోర్ట్‌లు, ప్రొఫైల్, సెట్టింగ్‌లు, పాఠాల పురోగతి ఈ బ్రౌజర్‌లో మాత్రమే ఉంటాయి.", clearDevice: "ఈ పరికరంలోని అన్నీ తుడిచివేయి", clearedDevice: "ఈ పరికరంలోని అన్నీ తుడిచివేయబడ్డాయి.",
    },
    range: { label: "కాలం", d7: "7 రోజులు", d30: "30 రోజులు", d90: "90 రోజులు", vsPrev: (p) => `గత కాలంతో పోలిస్తే ${p}`, noPrev: "పోల్చడానికి గత కాలం లేదు", trend: "కాలక్రమంలో తనిఖీలు" },
  },
  gu: {
    ws: {
      title: "મારું વર્કસ્પેસ", subtitle: "તમારાં સુરક્ષા કામ, તપાસ અને સેવ કરેલા રિપોર્ટ એક જગ્યાએ.",
      tabs: { todo: "કરવાનું", done: "થઈ ગયું", checks: "મારી તપાસ", reports: "સેવ કરેલા રિપોર્ટ" },
      open: (n) => `${n} બાકી`, doneCount: (n) => `${n} પૂરાં`, allDone: "કંઈ બાકી નથી. શાબાશ.",
      tasks: {
        verify: "તમારો ઈમેલ પુષ્ટ કરો", verifyWhy: "પાસવર્ડ ભૂલી જાઓ તો રીસેટ કરી શકો.",
        checkup: "2 મિનિટની સુરક્ષા તપાસ કરો", checkupWhy: "સૌથી નબળી ટેવ પહેલાં શોધો.",
        weak: (a) => `સુધારો: ${a}`, weakWhy: "અહીં તમારો સ્કોર 60 થી ઓછો છે.",
        lesson: (t) => `પાઠ: ${t}`, lessonWhy: "5 મિનિટ, નાની ક્વિઝ સાથે.",
        save: (s) => `${s} નો રિપોર્ટ સેવ કરો`, saveWhy: "વધુ જોખમી પરિણામ. ફરિયાદ માટે પુરાવા તરીકે રાખો.",
        first: "તમારી પહેલી તપાસ કરો", firstWhy: "શંકાસ્પદ લિંક કે મેસેજ પેસ્ટ કરો.",
      },
      search: "શોધો", kind: "પ્રકાર", result: "પરિણામ", sort: "ક્રમ", newest: "નવાં પહેલાં", oldest: "જૂનાં પહેલાં", riskiest: "વધુ જોખમ પહેલાં",
      all: "બધું", risky: "વધુ કે ગંભીર જોખમ", unsure: "મધ્યમ, ઓછું કે તપાસી શકાયું નહીં", clear: "કોઈ જાણીતો ખતરો નથી",
      noMatch: "આ ફિલ્ટર સાથે કંઈ મળ્યું નહીં.", noChecks: "હજી કોઈ તપાસ નથી.", noReports: "હજી કોઈ રિપોર્ટ સેવ નથી. કોઈ પણ પરિણામમાંથી સેવ કરો.",
      open2: "ખોલો", remove: "કાઢી નાખો", confirm: "આ કાઢી નાખવું છે?", cancel: "રહેવા દો", removed: "કાઢી નાખ્યું.", go: "શરૂ કરો",
    },
    notif: { title: "સૂચનાઓ", subtitle: "જોખમી પરિણામો અને એકાઉન્ટના મહત્વના ફેરફારો, નવાં પહેલાં.", all: "બધી", unread: "ન વાંચેલી", security: "સુરક્ષા", results: "તપાસનાં પરિણામો", off: "ઍપમાંની સૂચનાઓ બંધ છે. નવી ચેતવણીઓ અહીં જોવા સેટિંગ્સમાં ચાલુ કરો.", settings: "સૂચના સેટિંગ્સ" },
    set: {
      title: "સેટિંગ્સ", sections: { profile: "પ્રોફાઇલ", appearance: "દેખાવ", language: "ભાષા", notifications: "સૂચનાઓ", privacy: "ગોપનીયતા અને ડેટા", security: "એકાઉન્ટ અને સુરક્ષા" },
      appearanceHint: "આ ડિવાઇસ પર સેવ થાય છે.", larger: "મોટા અક્ષર અને સરળ દૃશ્ય", largerHint: "મોટું લખાણ, બિનજરૂરી હલનચલન નહીં.",
      languageHint: "આ ડિવાઇસ પર વેબસાઇટની ભાષા.", emailLanguage: "ઈમેલની ભાષા", emailLanguageHint: "પાસવર્ડ રીસેટ જેવા સુરક્ષા ઈમેલ માટે.",
      inApp: "ઍપમાંની સૂચનાઓ", inAppHint: "ઘંટડી નીચે જોખમી પરિણામો અને એકાઉન્ટ ચેતવણીઓ બતાવો.",
      emailSecurity: "સુરક્ષા ઈમેલ", emailSecurityHint: "પાસવર્ડ બદલાય કે નવું સાઇન-ઇન થાય ત્યારે ઈમેલથી જણાવો.",
      saved: "સેવ થયું.", failed: "સેવ ન થયું. ફરી પ્રયાસ કરો.",
      erase: "મારો તપાસ ઇતિહાસ ભૂંસો", eraseHint: "રિપોર્ટ તરીકે સેવ કરેલી તપાસ સિવાય બધું કાઢી નાખે છે. પાછું લાવી શકાતું નથી.", eraseConfirm: "ઇતિહાસ કાયમ માટે ભૂંસો", erased: (n) => `${n} તપાસ ભૂંસાઈ.`,
      exportHint: "અમારી પાસે તમારા વિશે જે છે તે બધું ફાઇલ તરીકે ડાઉનલોડ કરો.",
      onDevice: "આ ડિવાઇસનો ડેટા", onDeviceHint: "તમારો તપાસ ઇતિહાસ, સેવ રિપોર્ટ, પ્રોફાઇલ, સેટિંગ્સ અને પાઠની પ્રગતિ ફક્ત આ બ્રાઉઝરમાં રખાય છે.", clearDevice: "આ ડિવાઇસ પરનું બધું ભૂંસો", clearedDevice: "આ ડિવાઇસ પરનું બધું ભૂંસાયું.",
    },
    range: { label: "સમયગાળો", d7: "7 દિવસ", d30: "30 દિવસ", d90: "90 દિવસ", vsPrev: (p) => `અગાઉના સમયગાળા કરતાં ${p}`, noPrev: "સરખામણી માટે અગાઉનો સમયગાળો નથી", trend: "સમય સાથે તપાસ" },
  },
};

export function workspaceFor(lang: Lang): WorkspaceText {
  return T[lang];
}
