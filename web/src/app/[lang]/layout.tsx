import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import {
  IBM_Plex_Mono, IBM_Plex_Sans, IBM_Plex_Sans_Devanagari, Instrument_Serif,
  Noto_Sans_Bengali, Noto_Sans_Gujarati, Noto_Sans_Tamil, Noto_Sans_Telugu,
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

// Same family as the Latin face, so Hindi and English read as one design (DESIGN.md §5).
const plexDevanagari = IBM_Plex_Sans_Devanagari({
  variable: "--font-plex-devanagari",
  subsets: ["devanagari"],
  weight: ["400", "500", "600"],
});

// Scripts IBM Plex doesn't cover. Noto shapes Indic conjuncts reliably and its weights match Plex.
// Browsers download a face only when its script is on screen (unicode-range), so English pages
// load none of these.
const notoBengali = Noto_Sans_Bengali({ variable: "--font-noto-bengali", subsets: ["bengali"], weight: ["400", "500", "600"] });
const notoTamil = Noto_Sans_Tamil({ variable: "--font-noto-tamil", subsets: ["tamil"], weight: ["400", "500", "600"] });
const notoTelugu = Noto_Sans_Telugu({ variable: "--font-noto-telugu", subsets: ["telugu"], weight: ["400", "500", "600"] });
const notoGujarati = Noto_Sans_Gujarati({ variable: "--font-noto-gujarati", subsets: ["gujarati"], weight: ["400", "500", "600"] });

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
      className={`${plexSans.variable} ${plexDevanagari.variable} ${notoBengali.variable} ${notoTamil.variable} ${notoTelugu.variable} ${notoGujarati.variable} ${plexMono.variable} ${instrumentSerif.variable} antialiased`}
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
