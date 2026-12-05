import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

// The picture shown when a ChakraView link is shared (WhatsApp, X, Facebook, LinkedIn...).
// ImageResponse can't read CSS variables, so the colours are the light-theme token values
// from styles/tokens.css (--paper-50, --ink-900, --ink-700, --brand-600), copied here.
const PAPER = "#f6f3ee";
const INK = "#1c1917";
const INK_SOFT = "#57534e";
const BRAND = "#7a1e1e";

export const alt = "ChakraView: check suspicious links, messages, calls and QR codes";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image() {
  const mark = await readFile(join(process.cwd(), "public/brand/mark.png"));
  const markSrc = `data:image/png;base64,${mark.toString("base64")}`;
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          gap: 72,
          padding: "0 96px",
          background: PAPER,
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- ImageResponse needs a plain img */}
        <img src={markSrc} alt="" width={232} height={417} />
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div style={{ fontSize: 84, fontWeight: 600, color: INK, letterSpacing: -1 }}>ChakraView</div>
          <div style={{ fontSize: 40, color: INK, lineHeight: 1.25, maxWidth: 680 }}>
            Is it a scam? Check suspicious links, messages, calls and QR codes.
          </div>
          <div style={{ display: "flex", gap: 16, fontSize: 28, color: INK_SOFT }}>
            <span style={{ color: BRAND }}>Free</span>
            <span>·</span>
            <span>Made for India</span>
            <span>·</span>
            <span>Lost money? Call 1930</span>
          </div>
        </div>
      </div>
    ),
    { ...size },
  );
}
