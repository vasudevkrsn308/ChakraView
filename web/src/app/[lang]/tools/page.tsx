import {
  ArrowRight, ClipboardCheck, ClipboardList, Gamepad2, GraduationCap, HeartHandshake, IndianRupee, KeyRound, Landmark, LifeBuoy,
  Link2, MessageCircle, MessageSquareText, Phone, QrCode, ShoppingCart,
} from "lucide-react"; // prettier-ignore
import type { LucideIcon } from "lucide-react";
import type { Metadata } from "next";
import Link from "@/components/i18n/link";
import { PageIntro, PageShell } from "@/components/site/page-shell";
import type { Dict } from "@/i18n/dict";
import { dictOf } from "@/i18n/server";

type ToolKey = keyof Dict["tools"]["items"];
type GroupKey = keyof Dict["tools"]["groups"];

const GROUPS: { key: GroupKey; tools: { key: ToolKey; href: string; icon: LucideIcon }[] }[] = [
  {
    key: "links",
    tools: [
      { key: "link", href: "/check?mode=link", icon: Link2 },
      { key: "qr", href: "/check?mode=qr", icon: QrCode },
    ],
  },
  {
    key: "messages",
    tools: [
      { key: "message", href: "/check?mode=message", icon: MessageSquareText },
      { key: "call", href: "/check?mode=call", icon: Phone },
    ],
  },
  {
    key: "accountsSecurity",
    tools: [
      { key: "checkup", href: "/checkup", icon: ClipboardCheck },
      { key: "password", href: "/tools/password", icon: KeyRound },
    ],
  },
  {
    key: "money",
    tools: [
      { key: "upi", href: "/guides/upi", icon: IndianRupee },
      { key: "banking", href: "/guides/banking", icon: Landmark },
      { key: "shopping", href: "/guides/shopping", icon: ShoppingCart },
    ],
  },
  {
    key: "social",
    tools: [
      { key: "whatsapp", href: "/guides/whatsapp", icon: MessageCircle },
      { key: "seniors", href: "/guides/seniors", icon: HeartHandshake },
    ],
  },
  {
    key: "learn",
    tools: [
      { key: "academy", href: "/learn", icon: GraduationCap },
      { key: "game", href: "/learn/practice", icon: Gamepad2 },
    ],
  },
  {
    key: "happened",
    tools: [
      { key: "emergency", href: "/help", icon: LifeBuoy },
      { key: "complaint", href: "/complaint", icon: ClipboardList },
    ],
  },
];

export async function generateMetadata({ params }: PageProps<"/[lang]/tools">): Promise<Metadata> {
  const t = (await dictOf(params)).tools;
  return { title: t.title, description: t.metaDescription };
}

export default async function ToolsPage({ params }: PageProps<"/[lang]/tools">) {
  const t = (await dictOf(params)).tools;
  return (
    <PageShell>
      <div className="mx-auto flex max-w-[var(--content-max)] flex-col gap-12 px-[var(--gutter)] py-10 sm:py-14">
        <PageIntro eyebrow={t.eyebrow} title={t.title}>
          {t.intro}
        </PageIntro>
        {GROUPS.map((g) => (
          <section key={g.key} aria-labelledby={`g-${g.key}`} className="flex flex-col gap-4">
            <h2 id={`g-${g.key}`} className="text-xl font-medium text-ink-900">
              {t.groups[g.key]}
            </h2>
            <ul className="grid gap-3 md:grid-cols-2">
              {g.tools.map(({ key, href, icon: Icon }) => {
                const { title, body } = t.items[key];
                return (
                  <li key={key}>
                    <Link href={href} className="flex gap-4 rounded-[var(--radius-card)] border border-line bg-surface p-5 transition-colors hover:border-ink-700">
                      <Icon aria-hidden="true" className="mt-0.5 size-6 shrink-0 text-brand" strokeWidth={1.75} />
                      <span className="flex flex-1 flex-col gap-1">
                        <span className="font-medium text-ink-900">{title}</span>
                        <span className="text-[0.9375rem] text-ink-700">{body}</span>
                      </span>
                      <ArrowRight aria-hidden="true" className="mt-1 size-5 shrink-0 text-ink-500" />
                    </Link>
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
