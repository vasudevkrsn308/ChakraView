"use client";

import { BookOpen, GraduationCap, LayoutDashboard, LifeBuoy, Settings, ShieldCheck, Siren, Wrench, type LucideIcon } from "lucide-react";
import Link from "@/components/i18n/link";
import { Logo } from "@/components/brand/logo";
import { useDict } from "@/components/i18n/use-dict";
import { useAuth } from "@/features/auth/session";
import { cn } from "@/lib/cn";
import { NAV } from "./site-header";

const ICONS: Record<(typeof NAV)[number]["key"], LucideIcon> = {
  check: ShieldCheck,
  tools: Wrench,
  learn: GraduationCap,
  guides: BookOpen,
  alerts: Siren,
  help: LifeBuoy,
};

/** Public site sidebar (owner, 2026-12-06): the main navigation, same in every language. lg+ only. */
export function SiteSidebar({ pathname }: { pathname: string }) {
  const t = useDict();
  const auth = useAuth();
  const item = (href: string, label: string, Icon: LucideIcon) => {
    const active = pathname === href || pathname.startsWith(`${href}/`);
    return (
      <li key={href}>
        <Link
          href={href}
          aria-current={active ? "page" : undefined}
          className={cn(
            "relative flex min-h-10 items-center gap-3 rounded-[var(--radius-control)] px-3 py-2 text-[0.9375rem] leading-snug font-medium transition-colors",
            active ? "bg-surface text-ink-900 shadow-[var(--shadow-card)]" : "text-ink-700 hover:bg-surface hover:text-ink-900",
          )}
        >
          <Icon aria-hidden="true" className="size-[18px] shrink-0 text-ink-500" />
          <span className="min-w-0">{label}</span>
        </Link>
      </li>
    );
  };
  return (
    <aside className="site-sidebar fixed inset-y-0 left-0 z-20 hidden w-60 flex-col border-r border-line bg-paper-sunken lg:flex">
      <div className="flex h-16 shrink-0 items-center border-b border-line px-5">
        <Link href="/" aria-label={t.header.home} className="rounded-sm">
          <Logo height={28} />
        </Link>
      </div>
      <nav aria-label={t.header.mainNav} className="flex-1 overflow-y-auto px-3 py-5">
        <ul className="flex flex-col gap-1">{NAV.map((n) => item(n.href, t.nav[n.key], ICONS[n.key]))}</ul>
        {auth.status === "signed_in" && (
          <ul className="mt-6 flex flex-col gap-1 border-t border-line pt-6">
            {item("/dashboard", t.header.myDashboard, LayoutDashboard)}
            {item("/settings", t.header.settings, Settings)}
          </ul>
        )}
      </nav>
    </aside>
  );
}
