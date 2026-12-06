import type { Metadata } from "next";
import { ErrorView } from "@/features/errors/error-view";
import "./globals.css";

export const metadata: Metadata = { title: "404 · ChakraView", robots: { index: false } };

/**
 * 404 for addresses that match no route. It bypasses the [lang] layout, so it brings its own
 * <html> and styles; the theme follows the device here. ErrorView picks the language from the URL.
 */
export default function GlobalNotFound() {
  return (
    <html lang="en-IN">
      <body className="min-h-dvh">
        <ErrorView code="404" />
      </body>
    </html>
  );
}
