/**
 * Official sources for scam alerts (owner decision 2026-12-05: link to official sources rather than
 * a live feed. RBI/PIB feeds carry almost no scam items and CERT-In has no feed; see MEMORY.md).
 * Every URL was opened and returned 200 on the date in VERIFIED_ON. Re-check them periodically.
 */
export const VERIFIED_ON = "5 Dec 2026";

export type AlertSource = {
  name: string;
  by: string;
  what: string;
  useWhen: string;
  href: string;
  linkLabel: string;
};

export type AlertGroup = { title: string; intro: string; sources: AlertSource[] };

export const ALERT_GROUPS: AlertGroup[] = [
  {
    title: "See the latest warnings",
    intro: "Where India's official bodies publish warnings about new scams and threats.",
    sources: [
      {
        name: "RBI Kehta Hai",
        by: "Reserve Bank of India",
        what: "Short public warnings about banking and payment fraud: fake KYC calls, OTP sharing, loan app traps.",
        useWhen: "Someone claiming to be from a bank or RBI asks you for details or money.",
        href: "https://rbikehtahai.rbi.org.in/",
        linkLabel: "Open RBI Kehta Hai",
      },
      {
        name: "CERT-In advisories",
        by: "Indian Computer Emergency Response Team",
        what: "India's official security advisories about phishing campaigns, malware and unsafe software. Some are technical.",
        useWhen: "You want to know about a new virus, hacked app or large phishing campaign.",
        href: "https://www.cert-in.org.in/s2cMainServlet?pageid=PUBADVLIST",
        linkLabel: "Open CERT-In advisories",
      },
      {
        name: "PIB Fact Check",
        by: "Press Information Bureau, Government of India",
        what: "Checks viral messages that claim to be from the government: fake schemes, fake jobs, fake fines. Latest fact checks are posted on X as @PIBFactCheck.",
        useWhen: "A forwarded message promises a government benefit or threatens a penalty.",
        href: "https://factcheck.pib.gov.in/",
        linkLabel: "Send a message to PIB Fact Check",
      },
    ],
  },
  {
    title: "Report a scam",
    intro: "Reporting helps stop the same scam reaching others, even if you didn't lose money.",
    sources: [
      {
        name: "Chakshu on Sanchar Saathi",
        by: "Department of Telecommunications",
        what: "Report a suspected fraud call, SMS or WhatsApp message so the number can be investigated and blocked.",
        useWhen: "You got a scam call or message but didn't lose money.",
        href: "https://sancharsaathi.gov.in/sfc/",
        linkLabel: "Report on Chakshu",
      },
      {
        name: "Sachet",
        by: "Reserve Bank of India",
        what: "Report fake loan apps and schemes that collect deposits or promise unrealistic returns.",
        useWhen: "An app or company offers instant loans with no checks, or 'guaranteed' high returns.",
        href: "https://sachet.rbi.org.in/",
        linkLabel: "Open Sachet",
      },
      {
        name: "National Cyber Crime Reporting Portal",
        by: "Ministry of Home Affairs (I4C)",
        what: "File a full cybercrime complaint. If you lost money, call 1930 first: the sooner you call, the better the chance of stopping the transfer.",
        useWhen: "You lost money, or someone misused your account or identity.",
        href: "https://cybercrime.gov.in/",
        linkLabel: "Open cybercrime.gov.in",
      },
    ],
  },
];
