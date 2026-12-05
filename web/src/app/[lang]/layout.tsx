import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import {
  Anek_Bangla, Anek_Devanagari, Anek_Gujarati, Anek_Tamil, Anek_Telugu, IBM_Plex_Mono, IBM_Plex_Sans,
  Instrument_Serif, Rasa, Tiro_Bangla, Tiro_Devanagari_Hindi, Tiro_Devanagari_Marathi, Tiro_Tamil, Tiro_Telugu,
} from "next/font/google"; // prettier-ignore
import { LangProvider } from "@/components/i18n/lang-context";
import { HTML_LANG, isLang, LANGS, OG_LOCALE } from "@/i18n/config";
import { getDict } from "@/i18n/dict";
import { INTRO_PREPAINT_SCRIPT } from "@/features/intro/prepaint";
import { ProgressSync } from "@/features/learn/progress-sync";
import "../globals.css";

const plexSans = IBM_Plex_Sans({
  variable: "--font-plex-sans",
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500", "600"],
});

// Indian scripts (owner feedback 2026-12-05: the Noto/Plex faces read as too plain).
// Body: Anek, one family with a matching design for every script. Script subsets only, so Latin
// text keeps IBM Plex. Browsers download a face only when its script is on screen (unicode-range).
const anekDevanagari = Anek_Devanagari({ weight: ["400", "500", "600"], display: "swap", adjustFontFallback: false, variable: "--font-anek-devanagari", subsets: ["devanagari"] });
const anekBangla = Anek_Bangla({ weight: ["400", "500", "600"], display: "swap", adjustFontFallback: false, variable: "--font-anek-bangla", subsets: ["bengali"] });
const anekTamil = Anek_Tamil({ weight: ["400", "500", "600"], display: "swap", adjustFontFallback: false, variable: "--font-anek-tamil", subsets: ["tamil"] });
const anekTelugu = Anek_Telugu({ weight: ["400", "500", "600"], display: "swap", adjustFontFallback: false, variable: "--font-anek-telugu", subsets: ["telugu"] });
const anekGujarati = Anek_Gujarati({ weight: ["400", "500", "600"], display: "swap", adjustFontFallback: false, variable: "--font-anek-gujarati", subsets: ["gujarati"] });

// adjustFontFallback off: these faces are listed before the Latin ones, and a generated fallback
// face (local Arial/Times, no unicode-range) would otherwise capture Latin text.
// Headlines: Tiro, crafted serifs that pair with Instrument Serif. Tiro has no Gujarati, so Rasa.
const tiroHindi = Tiro_Devanagari_Hindi({ weight: "400", display: "swap", adjustFontFallback: false, variable: "--font-tiro-hi", subsets: ["devanagari"] });
const tiroMarathi = Tiro_Devanagari_Marathi({ weight: "400", display: "swap", adjustFontFallback: false, variable: "--font-tiro-mr", subsets: ["devanagari"] });
const tiroBangla = Tiro_Bangla({ weight: "400", display: "swap", adjustFontFallback: false, variable: "--font-tiro-bn", subsets: ["bengali"] });
const tiroTamil = Tiro_Tamil({ weight: "400", display: "swap", adjustFontFallback: false, variable: "--font-tiro-ta", subsets: ["tamil"] });
const tiroTelugu = Tiro_Telugu({ weight: "400", display: "swap", adjustFontFallback: false, variable: "--font-tiro-te", subsets: ["telugu"] });
const rasa = Rasa({ weight: ["500"], display: "swap", adjustFontFallback: false, variable: "--font-rasa", subsets: ["gujarati"] });

const plexMono = IBM_Plex_Mono({
  variable: "--font-plex-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
});

const instrumentSerif = Instrument_Serif({
  variable: "--font-instrument-serif",
  subsets: ["latin"],
  weight: "400",
});

export function generateStaticParams() {
  return LANGS.map((lang) => ({ lang }));
}

export async function generateMetadata({ params }: LayoutProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  const t = getDict(isLang(lang) ? lang : "en").meta;
  return {
    metadataBase: new URL(process.env.APP_BASE_URL ?? "http://localhost:3000"),
    title: { default: t.title, template: "%s · ChakraView" },
    description: t.description,
    applicationName: "ChakraView",
    // Defaults for link previews; opengraph-image.tsx supplies the picture.
    openGraph: {
      type: "website",
      siteName: "ChakraView",
      locale: OG_LOCALE[isLang(lang) ? lang : "en"],
      title: t.title,
      description: t.shareDescription,
    },
    twitter: { card: "summary_large_image" },
    alternates: {
      languages: Object.fromEntries(LANGS.map((l) => [HTML_LANG[l], l === "en" ? "/" : `/${l}`])),
    },
  };
}

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f6f3ee" },
    { media: "(prefers-color-scheme: dark)", color: "#121418" },
  ],
};

export default async function RootLayout({ children, params }: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const t = getDict(lang);
  return (
    <html
      lang={HTML_LANG[lang]}
      // The pre-paint script sets data-intro before hydration.
      suppressHydrationWarning
      className={`${plexSans.variable} ${anekDevanagari.variable} ${anekBangla.variable} ${anekTamil.variable} ${anekTelugu.variable} ${anekGujarati.variable} ${tiroHindi.variable} ${tiroMarathi.variable} ${tiroBangla.variable} ${tiroTamil.variable} ${tiroTelugu.variable} ${rasa.variable} ${plexMono.variable} ${instrumentSerif.variable} antialiased`}
    >
      <head>
        {/* Static, first-party code (no user input): decides whether the intro plays before first paint. */}
        <script dangerouslySetInnerHTML={{ __html: INTRO_PREPAINT_SCRIPT }} />
      </head>
      <body className="min-h-dvh">
        <LangProvider lang={lang}>
          <a href="#main" className="skip-link">
            {t.skipLink}
          </a>
          {children}
          <ProgressSync />
        </LangProvider>
      </body>
    </html>
  );
}
