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
};

export function alertGroups(lang: Lang): AlertGroup[] {
  const t = TEXT[lang];
  return LAYOUT.map(({ group, ids }) => ({
    ...t.groups[group],
    sources: ids.map((id) => ({ id, href: HREF[id], ...t.sources[id] })),
  }));
}
