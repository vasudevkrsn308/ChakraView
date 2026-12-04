import {
  ArrowRight, ClipboardList, FileImage, Gamepad2, GraduationCap, HeartHandshake, IndianRupee, KeyRound, Landmark, LifeBuoy,
  Link2, MessageCircle, MessageSquareText, Phone, QrCode, ShoppingCart,
} from "lucide-react"; // prettier-ignore
import type { LucideIcon } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { PageIntro, PageShell } from "@/components/site/page-shell";
import { Badge } from "@/components/ui/badge";

export const metadata: Metadata = {
  title: "Safety tools",
  description: "All ChakraView tools, grouped by what you need to do.",
};

type Tool = { title: string; body: string; href?: string; icon: LucideIcon };

const GROUPS: { title: string; tools: Tool[] }[] = [
  {
    title: "Links & websites",
    tools: [
      { title: "Link checker", body: "Is this link a scam? See the evidence.", href: "/check?mode=link", icon: Link2 },
      { title: "QR code checker", body: "See where a QR code really goes, or who it pays.", href: "/check?mode=qr", icon: QrCode },
    ],
  },
  {
    title: "Messages & calls",
    tools: [
      { title: "Message checker", body: "SMS, WhatsApp, email, job, loan, prize and payment messages.", href: "/check?mode=message", icon: MessageSquareText },
      { title: "Call checker", body: "Got a call from a 'bank' or 'police'? Check what they asked.", href: "/check?mode=call", icon: Phone },
      { title: "Screenshot checker", body: "Upload a screenshot of a chat or offer.", icon: FileImage },
    ],
  },
  {
    title: "Passwords & accounts",
    tools: [{ title: "Password strength & generator", body: "Test a password or make a strong new one, on your device.", href: "/tools/password", icon: KeyRound }],
  },
  {
    title: "Money & payments",
    tools: [
      { title: "UPI safety guide", body: "Six rules that stop most UPI scams.", href: "/guides/upi", icon: IndianRupee },
      { title: "Banking safety guide", body: "What your bank will never ask, and settings that protect you.", href: "/guides/banking", icon: Landmark },
      { title: "Safe online shopping", body: "Spot fake shops, offers and delivery tricks.", href: "/guides/shopping", icon: ShoppingCart },
    ],
  },
  {
    title: "Accounts & social media",
    tools: [
      { title: "WhatsApp safety guide", body: "Lock your account and spot common WhatsApp scams.", href: "/guides/whatsapp", icon: MessageCircle },
      { title: "Golden rules for seniors", body: "Five simple, large-print rules to share with family.", href: "/guides/seniors", icon: HeartHandshake },
    ],
  },
  {
    title: "Learn & practise",
    tools: [
      { title: "Learning Academy", body: "Short lessons with a quick check at the end.", href: "/learn", icon: GraduationCap },
      { title: "Scam or genuine? game", body: "Practise on fictional messages.", href: "/learn/practice", icon: Gamepad2 },
    ],
  },
  {
    title: "When something has happened",
    tools: [
      { title: "Emergency steps", body: "Lost money, shared an OTP, account hacked: what to do now.", href: "/help", icon: LifeBuoy },
      { title: "Complaint assistant", body: "Prepare a clear summary for 1930 and cybercrime.gov.in.", href: "/complaint", icon: ClipboardList },
    ],
  },
];

export default function ToolsPage() {
  return (
    <PageShell>
      <div className="mx-auto flex max-w-[var(--content-max)] flex-col gap-12 px-[var(--gutter)] py-10 sm:py-14">
        <PageIntro eyebrow="Tools" title="Safety tools">
          Grouped by what you need to do. More tools are being added. Ones marked &quot;Coming soon&quot; aren&apos;t
          working yet.
        </PageIntro>
        {GROUPS.map((g) => (
          <section key={g.title} aria-labelledby={`g-${g.title}`} className="flex flex-col gap-4">
            <h2 id={`g-${g.title}`} className="text-xl font-semibold text-ink-900">
              {g.title}
            </h2>
            <ul className="grid gap-3 md:grid-cols-2">
              {g.tools.map(({ title, body, href, icon: Icon }) => {
                const inner = (
                  <>
                    <Icon aria-hidden="true" className="mt-0.5 size-6 shrink-0 text-brand" strokeWidth={1.75} />
                    <span className="flex flex-1 flex-col gap-1">
                      <span className="font-semibold text-ink-900">{title}</span>
                      <span className="text-[0.9375rem] text-ink-700">{body}</span>
                    </span>
                    {href ? (
                      <ArrowRight aria-hidden="true" className="mt-1 size-5 shrink-0 text-ink-500" />
                    ) : (
                      <Badge>Coming soon</Badge>
                    )}
                  </>
                );
                return (
                  <li key={title}>
                    {href ? (
                      <Link href={href} className="flex gap-4 rounded-[var(--radius-card)] border border-line bg-surface p-5 transition-colors hover:border-ink-700">
                        {inner}
                      </Link>
                    ) : (
                      <div className="flex gap-4 rounded-[var(--radius-card)] border border-dashed border-line-strong p-5">{inner}</div>
                    )}
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>
    </PageShell>
  );
}
