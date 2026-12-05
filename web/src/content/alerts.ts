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
};

export function alertGroups(lang: Lang): AlertGroup[] {
  const t = TEXT[lang];
  return LAYOUT.map(({ group, ids }) => ({
    ...t.groups[group],
    sources: ids.map((id) => ({ id, href: HREF[id], ...t.sources[id] })),
  }));
}
