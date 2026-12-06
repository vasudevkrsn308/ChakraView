"use client";

import {
  BookOpen, ChartColumn, ChevronDown, GraduationCap, History, House, LayoutDashboard, LifeBuoy, Settings, ShieldCheck, Siren, UserRound, Wrench, type LucideIcon,
} from "lucide-react"; // prettier-ignore
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useState } from "react";
import Link from "@/components/i18n/link";
import { useLang } from "@/components/i18n/lang-context";
import { useDict } from "@/components/i18n/use-dict";
import { sidebarFor } from "@/content/sidebar";
import { useAuth } from "@/features/auth/session";
import { cn } from "@/lib/cn";
import { Logo } from "@/components/brand/logo";
import { NAV } from "./site-header";

const ICONS: Record<(typeof NAV)[number]["key"], LucideIcon> = {
  check: ShieldCheck,
  tools: Wrench,
  learn: GraduationCap,
  guides: BookOpen,
  alerts: Siren,
  help: LifeBuoy,
};
const OPEN_KEY = "cv.sidebar.open";

/**
 * Public site sidebar (owner, 2026-12-06): Home and Dashboard; Dashboard reveals the features.
 * Same in every language. lg+ only; phones use the menu sheet.
 */
export function SiteSidebar({ pathname }: { pathname: string }) {
  const t = useDict();
  const s = sidebarFor(useLang());
  const auth = useAuth();
  const reduce = useReducedMotion();
  const onFeature = pathname !== "/";
  const [open, setOpen] = useState(onFeature);

  useEffect(() => {
    // Restore the user's last choice (localStorage is only readable after mount).
    const saved = localStorage.getItem(OPEN_KEY);
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (saved !== null) setOpen(saved === "1" || onFeature);
  }, [onFeature]);

  const toggle = () => {
    setOpen((o) => {
      localStorage.setItem(OPEN_KEY, o ? "0" : "1");
      return !o;
    });
  };

  const item = (href: string, label: string, Icon: LucideIcon, nested = false) => {
    const active = href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
    return (
      <li key={href}>
        <Link
          href={href}
          aria-current={active ? "page" : undefined}
          className={cn(
            "relative flex min-h-10 items-center gap-3 rounded-[var(--radius-control)] px-3 py-2 text-[0.9375rem] leading-snug font-medium transition-colors",
            nested && "pl-5 text-sm",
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
      <nav aria-label={t.header.mainNav} className="flex-1 overflow-y-auto px-3 py-4">
        <ul className="flex flex-col gap-1">
          {item("/", s.home, House)}
          <li>
            <button
              type="button"
              onClick={toggle}
              aria-expanded={open}
              aria-controls="sidebar-features"
              className="flex min-h-10 w-full items-center gap-3 rounded-[var(--radius-control)] px-3 py-2 text-left text-[0.9375rem] leading-snug font-medium text-ink-700 transition-colors hover:bg-surface hover:text-ink-900"
            >
              <LayoutDashboard aria-hidden="true" className="size-[18px] shrink-0 text-ink-500" />
              <span className="min-w-0 flex-1">{s.dashboard}</span>
              <ChevronDown aria-hidden="true" className={cn("size-4 shrink-0 text-ink-500 transition-transform duration-200", open && "rotate-180")} />
              <span className="sr-only">{open ? s.hide : s.show}</span>
            </button>
            <AnimatePresence initial={false}>
              {open && (
                <motion.ul
                  id="sidebar-features"
                  key="features"
                  initial={reduce ? false : { height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={reduce ? { opacity: 0 } : { height: 0, opacity: 0 }}
                  transition={{ duration: 0.22, ease: [0.2, 0.7, 0.2, 1] }}
                  className="mt-1 flex flex-col gap-1 overflow-hidden border-l border-line pl-1 ml-5"
                >
                  {auth.status === "signed_in" && item("/dashboard", t.app.overview, LayoutDashboard, true)}
                  {NAV.map((n) => item(n.href, t.nav[n.key], ICONS[n.key], true))}
                  {auth.status === "signed_in" && item("/dashboard/history", t.app.history, History, true)}
                  {auth.status === "signed_in" && item("/dashboard/stats", t.app.stats, ChartColumn, true)}
                  {auth.status === "signed_in" && item("/profile", t.app.profile, UserRound, true)}
                  {auth.status === "signed_in" && item("/settings", t.header.settings, Settings, true)}
                  {auth.status === "signed_out" && <li className="px-5 py-2 text-xs text-ink-500">{s.signInHint}</li>}
                </motion.ul>
              )}
            </AnimatePresence>
          </li>
        </ul>
      </nav>
    </aside>
  );
}
