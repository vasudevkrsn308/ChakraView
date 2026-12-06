import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import {
  Anek_Bangla, Anek_Gujarati, Cormorant, Dhurjati, IBM_Plex_Mono, IBM_Plex_Sans, Noto_Serif_Tamil, Rasa, Tillana,
  Tiro_Bangla,
} from "next/font/google"; // prettier-ignore
import localFont from "next/font/local";
import { LangProvider } from "@/components/i18n/lang-context";
import { ToastProvider } from "@/components/ui/toast";
import { IntroOverlay } from "@/features/intro/intro-overlay";
import { GetStarted } from "@/features/get-started/get-started";
import { HTML_LANG, isLang, LANGS, OG_LOCALE } from "@/i18n/config";
import { getDict } from "@/i18n/dict";
import { INTRO_PREPAINT_SCRIPT } from "@/features/intro/prepaint";
import "../globals.css";

const plexSans = IBM_Plex_Sans({
  variable: "--font-plex-sans",
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500", "600"],
});

// Fonts per language, chosen by the owner (2026-12-05). "Display" = headlines, "body" = running text.
//   English: Cormorant / IBM Plex Sans        Hindi, Marathi: Tillana / Teko
//   Tamil: Noto Serif Tamil (both)            Telugu: Dhurjati / Gidugu
//   Bengali, Gujarati (owner kept as is): Tiro Bangla / Anek Bangla, Rasa / Anek Gujarati
// Indian faces load only their own script subset, so any Latin inside Indian text keeps the English
// fonts. adjustFontFallback is off for them: a generated fallback face (local Arial/Times, no
// unicode-range) would otherwise capture Latin text. Browsers download a face only when its script
// is on screen, so English pages load none of them.
const cormorant = Cormorant({ weight: ["500", "600"], display: "swap", variable: "--font-cormorant", subsets: ["latin", "latin-ext"] });
const tillana = Tillana({ weight: ["500", "600"], display: "swap", adjustFontFallback: false, variable: "--font-tillana", subsets: ["devanagari"] });
// Teko and Gidugu are drawn small for their size; self-hosted (owner-supplied OFL files in src/fonts)
// so they can be scaled up with size-adjust and limited to their own script with unicode-range.
const teko = localFont({
  src: [
    { path: "../../fonts/Teko-Regular.ttf", weight: "400" },
    { path: "../../fonts/Teko-Medium.ttf", weight: "500" },
  ],
  display: "swap",
  adjustFontFallback: false,
  variable: "--font-teko",
  declarations: [
    { prop: "size-adjust", value: "128%" },
    { prop: "unicode-range", value: "U+0900-097F, U+1CD0-1CFF, U+200C-200D, U+20B9, U+25CC, U+A830-A839, U+A8E0-A8FF" },
  ],
});
const notoSerifTamil = Noto_Serif_Tamil({ weight: ["400", "500", "600"], display: "swap", adjustFontFallback: false, variable: "--font-noto-serif-tamil", subsets: ["tamil"] });
const dhurjati = Dhurjati({ weight: "400", display: "swap", adjustFontFallback: false, variable: "--font-dhurjati", subsets: ["telugu"] });
const gidugu = localFont({
  src: "../../fonts/gidugu-regular.otf",
  weight: "400",
  display: "swap",
  adjustFontFallback: false,
  variable: "--font-gidugu",
  declarations: [
    { prop: "size-adjust", value: "125%" },
    { prop: "unicode-range", value: "U+0C00-0C7F, U+200C-200D, U+25CC" },
  ],
});
const tiroBangla = Tiro_Bangla({ weight: "400", display: "swap", adjustFontFallback: false, variable: "--font-tiro-bn", subsets: ["bengali"] });
const anekBangla = Anek_Bangla({ weight: ["400", "500", "600"], display: "swap", adjustFontFallback: false, variable: "--font-anek-bangla", subsets: ["bengali"] });
const rasa = Rasa({ weight: ["500"], display: "swap", adjustFontFallback: false, variable: "--font-rasa", subsets: ["gujarati"] });
const anekGujarati = Anek_Gujarati({ weight: ["400", "500", "600"], display: "swap", adjustFontFallback: false, variable: "--font-anek-gujarati", subsets: ["gujarati"] });

const plexMono = IBM_Plex_Mono({
  variable: "--font-plex-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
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
    { media: "(prefers-color-scheme: dark)", color: "#0f0f10" },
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
      className={`${plexSans.variable} ${plexMono.variable} ${cormorant.variable} ${tillana.variable} ${teko.variable} ${notoSerifTamil.variable} ${dhurjati.variable} ${gidugu.variable} ${tiroBangla.variable} ${anekBangla.variable} ${rasa.variable} ${anekGujarati.variable} antialiased`}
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
          {/* Intro + Get started on every full page load (owner, 2026-12-06). */}
          <IntroOverlay />
          <GetStarted />
          <ToastProvider>
            {children}
          </ToastProvider>
        </LangProvider>
      </body>
    </html>
  );
}
