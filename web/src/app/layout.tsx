import type { Metadata, Viewport } from "next";
import { IBM_Plex_Mono, IBM_Plex_Sans, Instrument_Serif } from "next/font/google";
import { INTRO_PREPAINT_SCRIPT } from "@/features/intro/prepaint";
import { ProgressSync } from "@/features/learn/progress-sync";
import "./globals.css";

const plexSans = IBM_Plex_Sans({
  variable: "--font-plex-sans",
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500", "600"],
});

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

export const metadata: Metadata = {
  metadataBase: new URL(process.env.APP_BASE_URL ?? "http://localhost:3000"),
  title: {
    default: "ChakraView: Cybersecurity for Everyone",
    template: "%s · ChakraView",
  },
  description:
    "Check suspicious links, messages, calls and QR codes, understand the evidence, and know exactly what to do next.",
  applicationName: "ChakraView",
  // Defaults for link previews; opengraph-image.tsx supplies the picture.
  openGraph: {
    type: "website",
    siteName: "ChakraView",
    locale: "en_IN",
    title: "ChakraView: Cybersecurity for Everyone",
    description:
      "Is it a scam? Check suspicious links, messages, calls and QR codes, and know exactly what to do next.",
  },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f6f3ee" },
    { media: "(prefers-color-scheme: dark)", color: "#121418" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      // The pre-paint script sets data-intro before hydration.
      suppressHydrationWarning
      className={`${plexSans.variable} ${plexMono.variable} ${instrumentSerif.variable} antialiased`}
    >
      <head>
        {/* Static, first-party code (no user input): decides whether the intro plays before first paint. */}
        <script dangerouslySetInnerHTML={{ __html: INTRO_PREPAINT_SCRIPT }} />
      </head>
      <body className="min-h-dvh">
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        {children}
        <ProgressSync />
      </body>
    </html>
  );
}
