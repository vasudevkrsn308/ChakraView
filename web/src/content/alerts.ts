import type { Lang } from "@/i18n/config";

/**
 * Official sources for scam alerts (owner decision 2026-12-05: link to official sources rather than
 * a live feed. RBI/PIB feeds carry almost no scam items and CERT-In has no feed; see MEMORY.md).
 * Every URL was opened and returned 200 on 5 Dec 2026. Re-check them periodically.
 * Source names stay as the bodies write them; descriptions are translated per language.
 */
export const VERIFIED_ON = "2026-12-05";

const HREF = {
  rbi: "https://rbikehtahai.rbi.org.in/",
  certin: "https://www.cert-in.org.in/s2cMainServlet?pageid=PUBADVLIST",
  pib: "https://factcheck.pib.gov.in/",
  chakshu: "https://sancharsaathi.gov.in/sfc/",
  sachet: "https://sachet.rbi.org.in/",
  cybercrime: "https://cybercrime.gov.in/",
} as const;
type SourceId = keyof typeof HREF;

type SourceText = { name: string; by: string; what: string; useWhen: string; linkLabel: string };
type Texts = {
  groups: { warnings: { title: string; intro: string }; report: { title: string; intro: string } };
  sources: Record<SourceId, SourceText>;
};

export type AlertSource = SourceText & { id: SourceId; href: string };
export type AlertGroup = { title: string; intro: string; sources: AlertSource[] };

const LAYOUT: { group: "warnings" | "report"; ids: SourceId[] }[] = [
  { group: "warnings", ids: ["rbi", "certin", "pib"] },
  { group: "report", ids: ["chakshu", "sachet", "cybercrime"] },
];

const TEXT: Record<Lang, Texts> = {
  en: {
    groups: {
      warnings: { title: "See the latest warnings", intro: "Where India's official bodies publish warnings about new scams and threats." },
      report: { title: "Report a scam", intro: "Reporting helps stop the same scam reaching others, even if you didn't lose money." },
    },
    sources: {
      rbi: {
        name: "RBI Kehta Hai",
        by: "Reserve Bank of India",
        what: "Short public warnings about banking and payment fraud: fake KYC calls, OTP sharing, loan app traps.",
        useWhen: "Someone claiming to be from a bank or RBI asks you for details or money.",
        linkLabel: "Open RBI Kehta Hai",
      },
      certin: {
        name: "CERT-In advisories",
        by: "Indian Computer Emergency Response Team",
        what: "India's official security advisories about phishing campaigns, malware and unsafe software. Some are technical.",
        useWhen: "You want to know about a new virus, hacked app or large phishing campaign.",
        linkLabel: "Open CERT-In advisories",
      },
      pib: {
        name: "PIB Fact Check",
        by: "Press Information Bureau, Government of India",
        what: "Checks viral messages that claim to be from the government: fake schemes, fake jobs, fake fines. Latest fact checks are posted on X as @PIBFactCheck.",
        useWhen: "A forwarded message promises a government benefit or threatens a penalty.",
        linkLabel: "Send a message to PIB Fact Check",
      },
      chakshu: {
        name: "Chakshu on Sanchar Saathi",
        by: "Department of Telecommunications",
        what: "Report a suspected fraud call, SMS or WhatsApp message so the number can be investigated and blocked.",
        useWhen: "You got a scam call or message but didn't lose money.",
        linkLabel: "Report on Chakshu",
      },
      sachet: {
        name: "Sachet",
        by: "Reserve Bank of India",
        what: "Report fake loan apps and schemes that collect deposits or promise unrealistic returns.",
        useWhen: "An app or company offers instant loans with no checks, or 'guaranteed' high returns.",
        linkLabel: "Open Sachet",
      },
      cybercrime: {
        name: "National Cyber Crime Reporting Portal",
        by: "Ministry of Home Affairs (I4C)",
        what: "File a full cybercrime complaint. If you lost money, call 1930 first: the sooner you call, the better the chance of stopping the transfer.",
        useWhen: "You lost money, or someone misused your account or identity.",
        linkLabel: "Open cybercrime.gov.in",
      },
    },
  },
  hi: {
    groups: {
      warnings: { title: "ताज़ा चेतावनियाँ देखें", intro: "जहाँ भारत की आधिकारिक संस्थाएँ नए स्कैम और खतरों की चेतावनी देती हैं।" },
      report: { title: "स्कैम की शिकायत करें", intro: "शिकायत करने से वही स्कैम दूसरों तक पहुँचने से रुकता है, भले ही आपके पैसे न गए हों।" },
    },
    sources: {
      rbi: {
        name: "RBI कहता है",
        by: "भारतीय रिज़र्व बैंक",
        what: "बैंक और पेमेंट धोखाधड़ी के बारे में छोटी सार्वजनिक चेतावनियाँ: नकली KYC कॉल, OTP बताना, लोन ऐप के जाल।",
        useWhen: "जब कोई खुद को बैंक या RBI से बताकर आपसे जानकारी या पैसे माँगे।",
        linkLabel: "RBI कहता है खोलें",
      },
      certin: {
        name: "CERT-In सलाह",
        by: "भारतीय कंप्यूटर इमरजेंसी रिस्पॉन्स टीम",
        what: "फ़िशिंग अभियानों, मालवेयर और असुरक्षित सॉफ़्टवेयर के बारे में भारत की आधिकारिक सुरक्षा सलाह। कुछ तकनीकी भाषा में हैं।",
        useWhen: "जब आप किसी नए वायरस, हैक हुए ऐप या बड़े फ़िशिंग अभियान के बारे में जानना चाहें।",
        linkLabel: "CERT-In सलाह खोलें",
      },
      pib: {
        name: "PIB फ़ैक्ट चेक",
        by: "पत्र सूचना कार्यालय, भारत सरकार",
        what: "सरकार के नाम से फैलने वाले वायरल मैसेज की जाँच करता है: नकली योजनाएँ, नकली नौकरियाँ, नकली जुर्माने। ताज़ा फ़ैक्ट चेक X पर @PIBFactCheck पर आते हैं।",
        useWhen: "जब कोई फ़ॉरवर्ड मैसेज किसी सरकारी फ़ायदे का वादा करे या जुर्माने की धमकी दे।",
        linkLabel: "PIB फ़ैक्ट चेक को मैसेज भेजें",
      },
      chakshu: {
        name: "संचार साथी पर चक्षु",
        by: "दूरसंचार विभाग",
        what: "किसी धोखाधड़ी वाले कॉल, SMS या WhatsApp मैसेज की शिकायत करें, ताकि नंबर की जाँच हो और उसे ब्लॉक किया जा सके।",
        useWhen: "जब स्कैम का कॉल या मैसेज आया हो, लेकिन पैसे न गए हों।",
        linkLabel: "चक्षु पर शिकायत करें",
      },
      sachet: {
        name: "सचेत",
        by: "भारतीय रिज़र्व बैंक",
        what: "नकली लोन ऐप और उन योजनाओं की शिकायत करें जो पैसे जमा करवाती हैं या बहुत ज़्यादा मुनाफ़े का वादा करती हैं।",
        useWhen: "जब कोई ऐप या कंपनी बिना जाँच के तुरंत लोन या 'पक्का' ऊँचा मुनाफ़ा देने का वादा करे।",
        linkLabel: "सचेत खोलें",
      },
      cybercrime: {
        name: "राष्ट्रीय साइबर अपराध रिपोर्टिंग पोर्टल",
        by: "गृह मंत्रालय (I4C)",
        what: "साइबर अपराध की पूरी शिकायत दर्ज करें। अगर पैसे गए हैं, तो पहले 1930 पर कॉल करें: जितनी जल्दी कॉल करेंगे, पैसे रुकने की उम्मीद उतनी ज़्यादा।",
        useWhen: "जब आपके पैसे गए हों, या किसी ने आपके अकाउंट या पहचान का गलत इस्तेमाल किया हो।",
        linkLabel: "cybercrime.gov.in खोलें",
      },
    },
  },
  mr: {
    groups: {
      warnings: { title: "नवीन इशारे पाहा", intro: "जिथे भारताच्या अधिकृत संस्था नवीन स्कॅम आणि धोक्यांबद्दल इशारे देतात." },
      report: { title: "स्कॅमची तक्रार करा", intro: "तक्रार केल्याने तोच स्कॅम इतरांपर्यंत पोहोचण्यापासून थांबतो, जरी तुमचे पैसे गेले नसले तरी." },
    },
    sources: {
      rbi: {
        name: "RBI कहता है",
        by: "भारतीय रिझर्व्ह बँक",
        what: "बँक आणि पेमेंट फसवणुकीबद्दल छोटे सार्वजनिक इशारे: बनावट KYC कॉल, OTP सांगणे, लोन ॲपचे सापळे.",
        useWhen: "जेव्हा कोणी स्वतःला बँक किंवा RBI मधून सांगून तुमच्याकडे माहिती किंवा पैसे मागते.",
        linkLabel: "RBI कहता है उघडा",
      },
      certin: {
        name: "CERT-In सूचना",
        by: "भारतीय संगणक आपत्कालीन प्रतिसाद पथक",
        what: "फिशिंग मोहिमा, मालवेअर आणि असुरक्षित सॉफ्टवेअरबद्दल भारताच्या अधिकृत सुरक्षा सूचना. काही तांत्रिक भाषेत आहेत.",
        useWhen: "जेव्हा तुम्हाला एखादा नवीन व्हायरस, हॅक झालेले ॲप किंवा मोठ्या फिशिंग मोहिमेबद्दल जाणून घ्यायचे असेल.",
        linkLabel: "CERT-In सूचना उघडा",
      },
      pib: {
        name: "PIB फॅक्ट चेक",
        by: "पत्र सूचना कार्यालय, भारत सरकार",
        what: "सरकारच्या नावाने पसरणाऱ्या व्हायरल मेसेजची तपासणी करते: बनावट योजना, बनावट नोकऱ्या, बनावट दंड. नवीन फॅक्ट चेक X वर @PIBFactCheck वर येतात.",
        useWhen: "जेव्हा एखादा फॉरवर्ड मेसेज सरकारी लाभाचे वचन देतो किंवा दंडाची धमकी देतो.",
        linkLabel: "PIB फॅक्ट चेकला मेसेज पाठवा",
      },
      chakshu: {
        name: "संचार साथीवरील चक्षू",
        by: "दूरसंचार विभाग",
        what: "फसवणुकीच्या कॉल, SMS किंवा WhatsApp मेसेजची तक्रार करा, म्हणजे नंबरची चौकशी होऊन तो ब्लॉक करता येईल.",
        useWhen: "जेव्हा स्कॅमचा कॉल किंवा मेसेज आला, पण पैसे गेले नाहीत.",
        linkLabel: "चक्षूवर तक्रार करा",
      },
      sachet: {
        name: "सचेत",
        by: "भारतीय रिझर्व्ह बँक",
        what: "बनावट लोन ॲप्स आणि पैसे जमा करून घेणाऱ्या किंवा अवास्तव नफ्याचे वचन देणाऱ्या योजनांची तक्रार करा.",
        useWhen: "जेव्हा एखादे ॲप किंवा कंपनी कोणत्याही तपासणीशिवाय झटपट कर्ज किंवा 'खात्रीशीर' जास्त नफा देण्याचे वचन देते.",
        linkLabel: "सचेत उघडा",
      },
      cybercrime: {
        name: "राष्ट्रीय सायबर गुन्हे तक्रार पोर्टल",
        by: "गृह मंत्रालय (I4C)",
        what: "सायबर गुन्ह्याची पूर्ण तक्रार दाखल करा. पैसे गेले असतील, तर आधी 1930 वर कॉल करा: जितक्या लवकर कॉल कराल, तितकी पैसे थांबण्याची शक्यता जास्त.",
        useWhen: "जेव्हा तुमचे पैसे गेले, किंवा कोणी तुमच्या अकाउंटचा किंवा ओळखीचा गैरवापर केला.",
        linkLabel: "cybercrime.gov.in उघडा",
      },
    },
  },
  bn: {
    groups: {
      warnings: { title: "সাম্প্রতিক সতর্কতা দেখুন", intro: "যেখানে ভারতের সরকারি সংস্থাগুলো নতুন স্ক্যাম আর বিপদ নিয়ে সতর্ক করে।" },
      report: { title: "স্ক্যামের অভিযোগ করুন", intro: "অভিযোগ করলে একই স্ক্যাম অন্যদের কাছে পৌঁছানো আটকায়, আপনার টাকা না গেলেও।" },
    },
    sources: {
      rbi: {
        name: "RBI কহতা হ্যায়",
        by: "ভারতীয় রিজার্ভ ব্যাংক",
        what: "ব্যাংক আর পেমেন্ট প্রতারণা নিয়ে ছোট সর্বজনীন সতর্কতা: ভুয়া KYC কল, OTP বলা, লোন অ্যাপের ফাঁদ।",
        useWhen: "যখন কেউ নিজেকে ব্যাংক বা RBI থেকে বলে আপনার কাছে তথ্য বা টাকা চায়।",
        linkLabel: "RBI কহতা হ্যায় খুলুন",
      },
      certin: {
        name: "CERT-In পরামর্শ",
        by: "ভারতীয় কম্পিউটার জরুরি প্রতিক্রিয়া দল",
        what: "ফিশিং অভিযান, ম্যালওয়্যার আর অনিরাপদ সফটওয়্যার নিয়ে ভারতের সরকারি নিরাপত্তা পরামর্শ। কিছু প্রযুক্তিগত ভাষায়।",
        useWhen: "যখন কোনো নতুন ভাইরাস, হ্যাক হওয়া অ্যাপ বা বড় ফিশিং অভিযান নিয়ে জানতে চান।",
        linkLabel: "CERT-In পরামর্শ খুলুন",
      },
      pib: {
        name: "PIB ফ্যাক্ট চেক",
        by: "প্রেস ইনফরমেশন ব্যুরো, ভারত সরকার",
        what: "সরকারের নামে ছড়ানো ভাইরাল মেসেজ যাচাই করে: ভুয়া প্রকল্প, ভুয়া চাকরি, ভুয়া জরিমানা। সাম্প্রতিক ফ্যাক্ট চেক X-এ @PIBFactCheck-এ আসে।",
        useWhen: "যখন কোনো ফরওয়ার্ড করা মেসেজ সরকারি সুবিধার প্রতিশ্রুতি দেয় বা জরিমানার হুমকি দেয়।",
        linkLabel: "PIB ফ্যাক্ট চেককে মেসেজ পাঠান",
      },
      chakshu: {
        name: "সঞ্চার সাথীতে চক্ষু",
        by: "টেলিযোগাযোগ বিভাগ",
        what: "প্রতারণার কল, SMS বা WhatsApp মেসেজের অভিযোগ করুন, যাতে নম্বরটির তদন্ত করে ব্লক করা যায়।",
        useWhen: "যখন স্ক্যামের কল বা মেসেজ এসেছে, কিন্তু টাকা যায়নি।",
        linkLabel: "চক্ষুতে অভিযোগ করুন",
      },
      sachet: {
        name: "সচেত",
        by: "ভারতীয় রিজার্ভ ব্যাংক",
        what: "ভুয়া লোন অ্যাপ আর টাকা জমা নেওয়া বা অবাস্তব লাভের প্রতিশ্রুতি দেওয়া প্রকল্পের অভিযোগ করুন।",
        useWhen: "যখন কোনো অ্যাপ বা কোম্পানি কোনো যাচাই ছাড়াই তাৎক্ষণিক লোন বা 'নিশ্চিত' বেশি লাভের প্রতিশ্রুতি দেয়।",
        linkLabel: "সচেত খুলুন",
      },
      cybercrime: {
        name: "জাতীয় সাইবার অপরাধ রিপোর্টিং পোর্টাল",
        by: "স্বরাষ্ট্র মন্ত্রক (I4C)",
        what: "সাইবার অপরাধের পুরো অভিযোগ দায়ের করুন। টাকা গেলে আগে 1930-এ কল করুন: যত তাড়াতাড়ি কল করবেন, টাকা আটকানোর সম্ভাবনা তত বেশি।",
        useWhen: "যখন আপনার টাকা গেছে, বা কেউ আপনার অ্যাকাউন্ট বা পরিচয়ের অপব্যবহার করেছে।",
        linkLabel: "cybercrime.gov.in খুলুন",
      },
    },
  },
  ta: {
    groups: {
      warnings: { title: "சமீபத்திய எச்சரிக்கைகளைப் பாருங்கள்", intro: "இந்தியாவின் அதிகாரப்பூர்வ அமைப்புகள் புதிய மோசடிகள் மற்றும் ஆபத்துகள் பற்றி எச்சரிக்கும் இடங்கள்." },
      report: { title: "மோசடியைப் புகார் செய்யுங்கள்", intro: "புகார் செய்வது அதே மோசடி மற்றவர்களை அடைவதைத் தடுக்கும், உங்கள் பணம் போகாவிட்டாலும் கூட." },
    },
    sources: {
      rbi: {
        name: "RBI கெஹ்தா ஹை",
        by: "இந்திய ரிசர்வ் வங்கி",
        what: "வங்கி மற்றும் பணம் செலுத்தல் மோசடி பற்றிய சிறு பொது எச்சரிக்கைகள்: போலி KYC அழைப்புகள், OTP பகிர்வு, கடன் ஆப் பொறிகள்.",
        useWhen: "வங்கி அல்லது RBI-யிலிருந்து என்று சொல்லி யாராவது உங்களிடம் விவரங்கள் அல்லது பணம் கேட்கும்போது.",
        linkLabel: "RBI கெஹ்தா ஹை-ஐத் திறக்கவும்",
      },
      certin: {
        name: "CERT-In ஆலோசனைகள்",
        by: "இந்தியக் கணினி அவசரகாலப் பதில் குழு",
        what: "ஃபிஷிங் பிரச்சாரங்கள், மால்வேர் மற்றும் பாதுகாப்பற்ற மென்பொருள் பற்றிய இந்தியாவின் அதிகாரப்பூர்வ பாதுகாப்பு ஆலோசனைகள். சில தொழில்நுட்ப மொழியில் உள்ளன.",
        useWhen: "புதிய வைரஸ், ஹேக் செய்யப்பட்ட ஆப் அல்லது பெரிய ஃபிஷிங் பிரச்சாரம் பற்றித் தெரிந்துகொள்ள விரும்பும்போது.",
        linkLabel: "CERT-In ஆலோசனைகளைத் திறக்கவும்",
      },
      pib: {
        name: "PIB உண்மைச் சரிபார்ப்பு",
        by: "பத்திரிகைத் தகவல் அலுவலகம், இந்திய அரசு",
        what: "அரசின் பெயரில் பரவும் வைரல் மெசேஜ்களைச் சரிபார்க்கிறது: போலித் திட்டங்கள், போலி வேலைகள், போலி அபராதங்கள். சமீபத்திய சரிபார்ப்புகள் X-ல் @PIBFactCheck-ல் வரும்.",
        useWhen: "ஒரு ஃபார்வர்டு மெசேஜ் அரசு நன்மையை வாக்குறுதி அளிக்கும்போது அல்லது அபராதம் என்று மிரட்டும்போது.",
        linkLabel: "PIB உண்மைச் சரிபார்ப்புக்கு மெசேஜ் அனுப்புங்கள்",
      },
      chakshu: {
        name: "சஞ்சார் சாத்தியில் சக்ஷு",
        by: "தொலைத்தொடர்புத் துறை",
        what: "சந்தேகமான மோசடி அழைப்பு, SMS அல்லது WhatsApp மெசேஜைப் புகார் செய்யுங்கள், அந்த எண்ணை விசாரித்துத் தடுக்க முடியும்.",
        useWhen: "மோசடி அழைப்பு அல்லது மெசேஜ் வந்தது, ஆனால் பணம் போகவில்லை என்றால்.",
        linkLabel: "சக்ஷுவில் புகார் செய்யுங்கள்",
      },
      sachet: {
        name: "சசேத்",
        by: "இந்திய ரிசர்வ் வங்கி",
        what: "போலிக் கடன் ஆப்களையும் வைப்புத்தொகை வசூலிக்கும் அல்லது நம்பமுடியாத லாபம் தருவதாகச் சொல்லும் திட்டங்களையும் புகார் செய்யுங்கள்.",
        useWhen: "ஒரு ஆப் அல்லது நிறுவனம் எந்தச் சரிபார்ப்பும் இல்லாமல் உடனடிக் கடன் அல்லது 'உறுதியான' அதிக லாபம் தருவதாகச் சொல்லும்போது.",
        linkLabel: "சசேத்-ஐத் திறக்கவும்",
      },
      cybercrime: {
        name: "தேசிய சைபர் குற்றப் புகார் போர்டல்",
        by: "உள்துறை அமைச்சகம் (I4C)",
        what: "முழு சைபர் குற்றப் புகாரைப் பதிவு செய்யுங்கள். பணம் போயிருந்தால், முதலில் 1930-ஐ அழையுங்கள்: எவ்வளவு விரைவாக அழைக்கிறீர்களோ, பணத்தை நிறுத்தும் வாய்ப்பு அவ்வளவு அதிகம்.",
        useWhen: "உங்கள் பணம் போயிருந்தால், அல்லது யாராவது உங்கள் கணக்கையோ அடையாளத்தையோ தவறாகப் பயன்படுத்தியிருந்தால்.",
        linkLabel: "cybercrime.gov.in-ஐத் திறக்கவும்",
      },
    },
  },
  te: {
    groups: {
      warnings: { title: "తాజా హెచ్చరికలు చూడండి", intro: "భారతదేశ అధికారిక సంస్థలు కొత్త మోసాలు, ప్రమాదాల గురించి హెచ్చరించే చోట్లు." },
      report: { title: "మోసంపై ఫిర్యాదు చేయండి", intro: "ఫిర్యాదు చేయడం వల్ల అదే మోసం ఇతరులకు చేరకుండా ఆగుతుంది, మీ డబ్బు పోకపోయినా." },
    },
    sources: {
      rbi: {
        name: "RBI కహతా హై",
        by: "భారతీయ రిజర్వ్ బ్యాంక్",
        what: "బ్యాంకింగ్, చెల్లింపుల మోసాల గురించి చిన్న పబ్లిక్ హెచ్చరికలు: నకిలీ KYC కాల్‌లు, OTP చెప్పడం, లోన్ యాప్ ఉచ్చులు.",
        useWhen: "బ్యాంక్ లేదా RBI నుండి అని చెప్పుకుంటూ ఎవరైనా మీ వివరాలు లేదా డబ్బు అడిగినప్పుడు.",
        linkLabel: "RBI కహతా హై తెరవండి",
      },
      certin: {
        name: "CERT-In సలహాలు",
        by: "భారతీయ కంప్యూటర్ అత్యవసర స్పందన బృందం",
        what: "ఫిషింగ్ ప్రచారాలు, మాల్వేర్, అసురక్షిత సాఫ్ట్‌వేర్ గురించి భారతదేశ అధికారిక భద్రతా సలహాలు. కొన్ని సాంకేతిక భాషలో ఉంటాయి.",
        useWhen: "కొత్త వైరస్, హ్యాక్ అయిన యాప్ లేదా పెద్ద ఫిషింగ్ ప్రచారం గురించి తెలుసుకోవాలనుకున్నప్పుడు.",
        linkLabel: "CERT-In సలహాలు తెరవండి",
      },
      pib: {
        name: "PIB ఫ్యాక్ట్ చెక్",
        by: "ప్రెస్ ఇన్ఫర్మేషన్ బ్యూరో, భారత ప్రభుత్వం",
        what: "ప్రభుత్వం పేరుతో వ్యాపించే వైరల్ మెసేజ్‌లను తనిఖీ చేస్తుంది: నకిలీ పథకాలు, నకిలీ ఉద్యోగాలు, నకిలీ జరిమానాలు. తాజా ఫ్యాక్ట్ చెక్‌లు Xలో @PIBFactCheckలో వస్తాయి.",
        useWhen: "ఒక ఫార్వర్డ్ మెసేజ్ ప్రభుత్వ ప్రయోజనం ఇస్తామన్నప్పుడు లేదా జరిమానా అని బెదిరించినప్పుడు.",
        linkLabel: "PIB ఫ్యాక్ట్ చెక్‌కి మెసేజ్ పంపండి",
      },
      chakshu: {
        name: "సంచార్ సాథీలో చక్షు",
        by: "టెలికమ్యూనికేషన్స్ విభాగం",
        what: "అనుమానాస్పద మోసపు కాల్, SMS లేదా WhatsApp మెసేజ్‌పై ఫిర్యాదు చేయండి, ఆ నంబర్‌ను విచారించి బ్లాక్ చేయవచ్చు.",
        useWhen: "మోసపు కాల్ లేదా మెసేజ్ వచ్చింది, కానీ డబ్బు పోలేదు అయితే.",
        linkLabel: "చక్షులో ఫిర్యాదు చేయండి",
      },
      sachet: {
        name: "సచేత్",
        by: "భారతీయ రిజర్వ్ బ్యాంక్",
        what: "నకిలీ లోన్ యాప్‌లు, డిపాజిట్లు సేకరించే లేదా అసాధ్యమైన లాభాలు ఇస్తామనే పథకాలపై ఫిర్యాదు చేయండి.",
        useWhen: "ఒక యాప్ లేదా కంపెనీ ఏ తనిఖీ లేకుండా తక్షణ లోన్ లేదా 'హామీ ఉన్న' అధిక లాభాలు ఇస్తామన్నప్పుడు.",
        linkLabel: "సచేత్ తెరవండి",
      },
      cybercrime: {
        name: "జాతీయ సైబర్ నేరాల ఫిర్యాదు పోర్టల్",
        by: "హోం మంత్రిత్వ శాఖ (I4C)",
        what: "పూర్తి సైబర్ నేర ఫిర్యాదు దాఖలు చేయండి. డబ్బు పోతే, ముందుగా 1930కి కాల్ చేయండి: ఎంత త్వరగా కాల్ చేస్తే, డబ్బు ఆపే అవకాశం అంత ఎక్కువ.",
        useWhen: "మీ డబ్బు పోయినప్పుడు, లేదా ఎవరైనా మీ ఖాతాను లేదా గుర్తింపును దుర్వినియోగం చేసినప్పుడు.",
        linkLabel: "cybercrime.gov.in తెరవండి",
      },
    },
  },
  gu: {
    groups: {
      warnings: { title: "તાજી ચેતવણીઓ જુઓ", intro: "જ્યાં ભારતની સત્તાવાર સંસ્થાઓ નવાં કૌભાંડો અને જોખમો વિશે ચેતવણી આપે છે." },
      report: { title: "કૌભાંડની ફરિયાદ કરો", intro: "ફરિયાદ કરવાથી એ જ કૌભાંડ બીજા સુધી પહોંચતું અટકે છે, ભલે તમારા પૈસા ન ગયા હોય." },
    },
    sources: {
      rbi: {
        name: "RBI કહેતા હૈ",
        by: "ભારતીય રિઝર્વ બેંક",
        what: "બેંક અને પેમેન્ટ છેતરપિંડી વિશે ટૂંકી જાહેર ચેતવણીઓ: નકલી KYC કૉલ, OTP કહેવો, લોન એપની જાળ.",
        useWhen: "જ્યારે કોઈ પોતાને બેંક કે RBIમાંથી ગણાવીને તમારી પાસે વિગતો કે પૈસા માંગે.",
        linkLabel: "RBI કહેતા હૈ ખોલો",
      },
      certin: {
        name: "CERT-In સલાહ",
        by: "ભારતીય કમ્પ્યુટર ઇમરજન્સી રિસ્પોન્સ ટીમ",
        what: "ફિશિંગ ઝુંબેશો, માલવેર અને અસુરક્ષિત સૉફ્ટવેર વિશે ભારતની સત્તાવાર સુરક્ષા સલાહ. કેટલીક ટેકનિકલ ભાષામાં છે.",
        useWhen: "જ્યારે તમે કોઈ નવા વાયરસ, હેક થયેલી એપ કે મોટી ફિશિંગ ઝુંબેશ વિશે જાણવા માંગો.",
        linkLabel: "CERT-In સલાહ ખોલો",
      },
      pib: {
        name: "PIB ફેક્ટ ચેક",
        by: "પત્ર સૂચના કાર્યાલય, ભારત સરકાર",
        what: "સરકારના નામે ફેલાતા વાયરલ મેસેજની તપાસ કરે છે: નકલી યોજનાઓ, નકલી નોકરીઓ, નકલી દંડ. તાજા ફેક્ટ ચેક X પર @PIBFactCheck પર આવે છે.",
        useWhen: "જ્યારે કોઈ ફોરવર્ડ મેસેજ સરકારી લાભનું વચન આપે કે દંડની ધમકી આપે.",
        linkLabel: "PIB ફેક્ટ ચેકને મેસેજ મોકલો",
      },
      chakshu: {
        name: "સંચાર સાથી પર ચક્ષુ",
        by: "દૂરસંચાર વિભાગ",
        what: "છેતરપિંડીના કૉલ, SMS કે WhatsApp મેસેજની ફરિયાદ કરો, જેથી નંબરની તપાસ થઈને તે બ્લોક થઈ શકે.",
        useWhen: "જ્યારે કૌભાંડનો કૉલ કે મેસેજ આવ્યો હોય, પણ પૈસા ન ગયા હોય.",
        linkLabel: "ચક્ષુ પર ફરિયાદ કરો",
      },
      sachet: {
        name: "સચેત",
        by: "ભારતીય રિઝર્વ બેંક",
        what: "નકલી લોન એપ અને પૈસા જમા કરાવતી કે અવાસ્તવિક નફાનું વચન આપતી યોજનાઓની ફરિયાદ કરો.",
        useWhen: "જ્યારે કોઈ એપ કે કંપની કોઈ તપાસ વિના તાત્કાલિક લોન કે 'પાકો' ઊંચો નફો આપવાનું વચન આપે.",
        linkLabel: "સચેત ખોલો",
      },
      cybercrime: {
        name: "રાષ્ટ્રીય સાયબર ક્રાઇમ રિપોર્ટિંગ પોર્ટલ",
        by: "ગૃહ મંત્રાલય (I4C)",
        what: "સાયબર ક્રાઇમની પૂરી ફરિયાદ નોંધાવો. પૈસા ગયા હોય, તો પહેલાં 1930 પર કૉલ કરો: જેટલો વહેલો કૉલ કરશો, પૈસા રોકાવાની શક્યતા એટલી વધુ.",
        useWhen: "જ્યારે તમારા પૈસા ગયા હોય, કે કોઈએ તમારા એકાઉન્ટ કે ઓળખનો દુરુપયોગ કર્યો હોય.",
        linkLabel: "cybercrime.gov.in ખોલો",
      },
    },
  },
};

export function alertGroups(lang: Lang): AlertGroup[] {
  const t = TEXT[lang];
  return LAYOUT.map(({ group, ids }) => ({
    ...t.groups[group],
    sources: ids.map((id) => ({ id, href: HREF[id], ...t.sources[id] })),
  }));
}
