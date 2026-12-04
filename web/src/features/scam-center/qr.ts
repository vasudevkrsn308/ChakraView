import jsQR from "jsqr";

export type QrContent =
  | { kind: "url"; value: string }
  | { kind: "upi"; value: string; payee?: string; name?: string; amount?: string; note?: string }
  | { kind: "text"; value: string };

const MAX_SIDE = 1600;

/** Decode a QR code entirely in the browser: the image never leaves the device (MEMORY D4). */
export async function decodeQrFile(file: File): Promise<string | null> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const w = Math.max(1, Math.round(bitmap.width * scale));
  const h = Math.max(1, Math.round(bitmap.height * scale));
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return null;
  ctx.drawImage(bitmap, 0, 0, w, h);
  bitmap.close();
  const img = ctx.getImageData(0, 0, w, h);
  const code = jsQR(img.data, w, h, { inversionAttempts: "attemptBoth" });
  return code?.data ?? null;
}

export function classifyQr(raw: string): QrContent {
  const value = raw.trim();
  if (/^upi:\/\//i.test(value)) {
    try {
      const u = new URL(value);
      const p = u.searchParams;
      return {
        kind: "upi",
        value,
        payee: p.get("pa") ?? undefined,
        name: p.get("pn") ?? undefined,
        amount: p.get("am") ?? undefined,
        note: p.get("tn") ?? undefined,
      };
    } catch {
      return { kind: "upi", value };
    }
  }
  if (/^https?:\/\//i.test(value) || /^www\./i.test(value)) return { kind: "url", value };
  return { kind: "text", value };
}
