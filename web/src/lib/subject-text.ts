import type { Dict } from "@/i18n/dict";

/** What a check was about, in the page language: the website for links/QR, the message type, or "Phone call". */
export function subjectText(s: { input_kind: string; context: string; subject_label: string }, t: Dict): string {
  if ((s.input_kind === "url" || s.input_kind === "qr") && s.subject_label) return s.subject_label;
  if (s.input_kind === "message") return (t.check.contexts as Record<string, string>)[s.context] ?? (t.dashboard.kinds as Record<string, string>).message ?? "";
  return (t.dashboard.kinds as Record<string, string>)[s.input_kind] ?? s.input_kind;
}
