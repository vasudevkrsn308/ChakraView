"use client";

import {
  Bell, ChartColumn, House, FileText, FolderKanban, GraduationCap, History, KeyRound, LayoutDashboard, LifeBuoy,
  Link2, Menu, MessageSquareText, Phone, QrCode, Settings, UserRound,
} from "lucide-react"; // prettier-ignore
import type { LucideIcon } from "lucide-react";
import { usePathname } from "next/navigation";
import { Fragment, useState, type ReactNode } from "react";
import { Logo } from "@/components/brand/logo";
import Link from "@/components/i18n/link";
import { LanguageSwitch } from "@/components/i18n/language-switch";
import { useLang } from "@/components/i18n/lang-context";
import { checkPagesFor, type CheckPagesText } from "@/content/check-pages";
import { sidebarFor } from "@/content/sidebar";
import { useDict } from "@/components/i18n/use-dict";
import { Dialog } from "@/components/ui/dialog";
import { Tooltip } from "@/components/ui/tooltip";
import { ThemeToggle } from "@/features/theme/theme-switch";
import { NotificationsBell } from "./notifications-bell";
import { GlobalSearch } from "./global-search";
import { RobotGuide } from "@/features/mascot/robot-guide";
import { DockBar, DockDivider, DockItem } from "@/features/landing/landing-dock";
import { Avatar, useProfile } from "@/features/profile/avatars";
import type { Dict } from "@/i18n/dict";
import { stripLang } from "@/i18n/config";
import { cn } from "@/lib/cn";

/**
 * Signed-in workspace frame (UPGRADE_PLAN.md phase 5): collapsible sidebar, topbar with search,
 * language, theme and account menu; a drawer on small screens. Only real destinations are listed
 * (owner decision 2026-12-06: no modules without a working tool behind them).
 */
type NavItem = { id: string; href: string; icon: LucideIcon; label: (t: Dict["app"], c: CheckPagesText, home: string) => string; match?: (p: string) => boolean };

const GROUPS: { label: "workspace" | "tools" | "account"; items: NavItem[] }[] = [
  {
    label: "workspace",
    items: [
      { id: "home", href: "/", icon: House, label: (_t, _c, h) => h, match: (p) => p === "/" },
      { id: "overview", href: "/dashboard", icon: LayoutDashboard, label: (t) => t.overview, match: (p) => p === "/dashboard" || p.startsWith("/dashboard/report?") },
      { id: "analytics", href: "/dashboard/stats", icon: ChartColumn, label: (t) => t.stats },
      { id: "workspace", href: "/dashboard/workspace", icon: FolderKanban, label: (t) => t.myWorkspace },
      { id: "reports", href: "/dashboard/reports", icon: FileText, label: (t) => t.reports, match: (p) => p.startsWith("/dashboard/reports") || p.startsWith("/dashboard/report") },
      { id: "history", href: "/dashboard/history", icon: History, label: (t) => t.history },
      { id: "notifications", href: "/dashboard/notifications", icon: Bell, label: (t) => t.notifications },
    ],
  },
  {
    label: "tools",
    items: [
      { id: "link", href: "/check/link", icon: Link2, label: (_, c) => c.pages.link.title },
      { id: "message", href: "/check/message", icon: MessageSquareText, label: (_, c) => c.pages.message.title },
      { id: "qr", href: "/check/qr", icon: QrCode, label: (_, c) => c.pages.qr.title },
      { id: "call", href: "/check/call", icon: Phone, label: (_, c) => c.pages.call.title },
      { id: "password", href: "/tools/password", icon: KeyRound, label: (t) => t.password },
      { id: "learning", href: "/learn", icon: GraduationCap, label: (t) => t.learning },
      { id: "help", href: "/help", icon: LifeBuoy, label: (t) => t.help },
    ],
  },
  {
    label: "account",
    items: [
      { id: "profile", href: "/profile", icon: UserRound, label: (t) => t.profile },
      { id: "settings", href: "/settings", icon: Settings, label: (t) => t.settings },
    ],
  },
];
const ALL = GROUPS.flatMap((g) => g.items);

/** The workspace dock (owner, 2026-12-06: dock everywhere, no sidebar). Groups split by dividers. */
function WorkspaceDock({ t, path }: { t: Dict["app"]; path: string }) {
  const c = checkPagesFor(useLang());
  const home = sidebarFor(useLang()).home;
  return (
    <DockBar label={t.navLabel} from="lg">
      {(mouseX) =>
        GROUPS.map((g, gi) => (
          <Fragment key={g.label}>
            {gi > 0 && <DockDivider />}
            {g.items.map((item) => (
              <DockItem key={item.id} mouseX={mouseX} label={item.label(t, c, home)} icon={item.icon} href={item.href} active={isActive(item, path)} />
            ))}
          </Fragment>
        ))
      }
    </DockBar>
  );
}

function isActive(item: NavItem, path: string): boolean {
  return item.match ? item.match(path) : path === item.href || path.startsWith(`${item.href}/`);
}

function NavList({ t, path, collapsed, onNavigate }: { t: Dict["app"]; path: string; collapsed: boolean; onNavigate?: () => void }) {
  const c = checkPagesFor(useLang());
  const home = sidebarFor(useLang()).home;
  return (
    <nav aria-label={t.navLabel} className="flex flex-col gap-6">
      {GROUPS.map((g) => (
        <div key={g.label} className="flex flex-col gap-1">
          <span className={cn("px-3 pb-1 text-xs font-medium text-ink-500", collapsed && "sr-only")}>{t[g.label]}</span>
          <ul className="flex flex-col gap-0.5">
            {g.items.map((item) => {
              const active = isActive(item, path);
              const Icon = item.icon;
              const label = item.label(t, c, home);
              const link = (
                <Link
                  href={item.href}
                  onClick={onNavigate}
                  aria-current={active ? "page" : undefined}
                  aria-label={collapsed ? label : undefined}
                  className={cn(
                    "relative flex h-9 items-center gap-3 rounded-[var(--radius-control)] px-3 text-[0.9375rem] font-medium whitespace-nowrap transition-colors",
                    collapsed && "justify-center px-0",
                    active
                      ? "bg-surface-raised text-ink-900 shadow-[inset_0_0_0_1px_var(--line)]"
                      : "text-ink-700 hover:bg-paper-sunken hover:text-ink-900",
                  )}
                >
                  {active && <span aria-hidden="true" className="absolute top-2 bottom-2 left-0 w-0.5 rounded-full bg-brand" />}
                  <Icon aria-hidden="true" className={cn("size-[18px] shrink-0", active ? "text-brand" : "text-ink-500")} strokeWidth={1.75} />
                  {!collapsed && <span className="truncate">{label}</span>}
                </Link>
              );
              return <li key={item.id}>{collapsed ? <Tooltip side="right" content={label}>{link}</Tooltip> : link}</li>;
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}

function CommandSearch({ t }: { t: Dict["app"] }) {
  const c = checkPagesFor(useLang());
  const home = sidebarFor(useLang()).home;
  const pages = ALL.map((i) => ({ label: i.label(t, c, home), href: i.href, icon: i.icon }));
  return <GlobalSearch pages={pages} />;
}

/** Avatar button: goes to the profile (no accounts, so no sign-out). */
function ProfileButton({ t }: { t: Dict["app"] }) {
  const [profile] = useProfile();
  return (
    <Link href="/profile" aria-label={t.profile} className="inline-flex size-10 items-center justify-center rounded-full transition-transform hover:scale-105">
      <Avatar avatar={profile?.avatar} name={profile?.display_name || "ChakraView"} className="size-10 text-sm" />
    </Link>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const t = useDict().app;
  const path = stripLang(usePathname());
  const [drawer, setDrawer] = useState(false);

  return (
    <div className="flex min-h-dvh bg-paper">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded focus:bg-surface focus:px-3 focus:py-2">
        {useDict().skipLink}
      </a>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-line bg-[color-mix(in_srgb,var(--paper-50)_88%,transparent)] px-[var(--gutter)] backdrop-blur-sm">
          <Link href="/" aria-label="ChakraView" className="hidden shrink-0 rounded-sm lg:block">
            <Logo height={28} />
          </Link>
          <div className="lg:hidden">
            <Dialog
              open={drawer}
              onOpenChange={setDrawer}
              variant="sheet"
              title={t.navLabel}
              trigger={
                <button
                  type="button"
                  aria-label={t.openNav}
                  className="inline-flex size-10 items-center justify-center rounded-[var(--radius-control)] text-ink-900 hover:bg-paper-sunken"
                >
                  <Menu aria-hidden="true" className="size-5" />
                </button>
              }
            >
              <NavList t={t} path={path} collapsed={false} onNavigate={() => setDrawer(false)} />
            </Dialog>
          </div>
          <div data-tour="search" className="min-w-0 flex-1">
            <CommandSearch t={t} />
          </div>
          <div className="flex shrink-0 items-center gap-1">
            <div className="hidden sm:block">
              <LanguageSwitch />
            </div>
            <span data-tour="bell"><NotificationsBell /></span>
            <ThemeToggle />
            <ProfileButton t={t} />
          </div>
        </header>
        <main id="main" className="flex-1 px-[var(--gutter)] py-8 sm:py-10 lg:pb-32">
          <div className="mx-auto w-full max-w-[1400px]">
            {children}
          </div>
          <WorkspaceDock t={t} path={path} />
          <RobotGuide />
        </main>
      </div>
    </div>
  );
}
