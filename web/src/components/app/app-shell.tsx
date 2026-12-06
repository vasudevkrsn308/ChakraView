"use client";

import {
  ChartColumn, ChevronsLeft, ChevronsRight, GraduationCap, History, KeyRound, LayoutDashboard, LifeBuoy, LogOut, Menu, Search,
  Settings, ShieldCheck, UserRound,
} from "lucide-react"; // prettier-ignore
import type { LucideIcon } from "lucide-react";
import { DropdownMenu as DM } from "radix-ui";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useState, useSyncExternalStore, type ReactNode } from "react";
import { Logo, Mark } from "@/components/brand/logo";
import Link from "@/components/i18n/link";
import { LanguageSwitch } from "@/components/i18n/language-switch";
import { useLocalePath } from "@/components/i18n/lang-context";
import { useDict } from "@/components/i18n/use-dict";
import { Dialog } from "@/components/ui/dialog";
import { Tooltip } from "@/components/ui/tooltip";
import { RequireAuth } from "@/features/auth/require-auth";
import { signOut, useAuth } from "@/features/auth/session";
import { ThemeToggle } from "@/features/theme/theme-switch";
import { NotificationsBell } from "./notifications-bell";
import { Avatar, useProfile } from "@/features/profile/avatars";
import type { Dict } from "@/i18n/dict";
import { stripLang } from "@/i18n/config";
import { cn } from "@/lib/cn";

/**
 * Signed-in workspace frame (UPGRADE_PLAN.md phase 5): collapsible sidebar, topbar with search,
 * language, theme and account menu; a drawer on small screens. Only real destinations are listed
 * (owner decision 2026-12-06: no modules without a working tool behind them).
 */
type NavKey = "overview" | "history" | "stats" | "profile" | "scam" | "password" | "learning" | "help" | "settings";
type NavItem = { key: NavKey; href: string; icon: LucideIcon; match?: (p: string) => boolean };

const GROUPS: { label: "workspace" | "tools" | "account"; items: NavItem[] }[] = [
  {
    label: "workspace",
    items: [{ key: "overview", href: "/dashboard", icon: LayoutDashboard, match: (p) => p === "/dashboard" || p.startsWith("/dashboard/report") },
      { key: "history", href: "/dashboard/history", icon: History },
      { key: "stats", href: "/dashboard/stats", icon: ChartColumn },
    ],
  },
  {
    label: "tools",
    items: [
      { key: "scam", href: "/check", icon: ShieldCheck },
      { key: "password", href: "/tools/password", icon: KeyRound },
      { key: "learning", href: "/learn", icon: GraduationCap },
      { key: "help", href: "/help", icon: LifeBuoy },
    ],
  },
  { label: "account", items: [{ key: "profile", href: "/profile", icon: UserRound }, { key: "settings", href: "/settings", icon: Settings }] },
];
const ALL = GROUPS.flatMap((g) => g.items);

const COLLAPSE_KEY = "cv.sidebar.collapsed";
const listeners = new Set<() => void>();
function readCollapsed(): boolean {
  try {
    return localStorage.getItem(COLLAPSE_KEY) === "1";
  } catch {
    return false;
  }
}
function writeCollapsed(v: boolean) {
  try {
    if (v) localStorage.setItem(COLLAPSE_KEY, "1");
    else localStorage.removeItem(COLLAPSE_KEY);
  } catch {
    /* storage blocked: still toggles for this page */
  }
  listeners.forEach((l) => l());
}
function useCollapsed(): boolean {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    readCollapsed,
    () => false,
  );
}

function isActive(item: NavItem, path: string): boolean {
  return item.match ? item.match(path) : path === item.href || path.startsWith(`${item.href}/`);
}

function NavList({ t, path, collapsed, onNavigate }: { t: Dict["app"]; path: string; collapsed: boolean; onNavigate?: () => void }) {
  return (
    <nav aria-label={t.navLabel} className="flex flex-col gap-6">
      {GROUPS.map((g) => (
        <div key={g.label} className="flex flex-col gap-1">
          <span className={cn("px-3 pb-1 text-xs font-medium text-ink-500", collapsed && "sr-only")}>{t[g.label]}</span>
          <ul className="flex flex-col gap-0.5">
            {g.items.map((item) => {
              const active = isActive(item, path);
              const Icon = item.icon;
              const link = (
                <Link
                  href={item.href}
                  onClick={onNavigate}
                  aria-current={active ? "page" : undefined}
                  aria-label={collapsed ? t[item.key] : undefined}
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
                  {!collapsed && t[item.key]}
                </Link>
              );
              return <li key={item.key}>{collapsed ? <Tooltip content={t[item.key]}>{link}</Tooltip> : link}</li>;
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}

/** Ctrl/⌘+K palette: jump to any page or tool. */
function CommandSearch({ t }: { t: Dict["app"] }) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const router = useRouter();
  const lp = useLocalePath();
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  const results = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return ALL.filter((i) => !needle || t[i.key].toLowerCase().includes(needle));
  }, [q, t]);
  const go = (href: string) => {
    setOpen(false);
    setQ("");
    router.push(lp(href));
  };
  return (
    <Dialog
      open={open}
      onOpenChange={(o) => {
        setOpen(o);
        if (!o) setQ("");
      }}
      title={t.search}
      trigger={
        <button
          type="button"
          className="inline-flex h-10 w-full max-w-xs items-center gap-2 rounded-[var(--radius-control)] border border-line bg-surface px-3 text-[0.9375rem] text-ink-500 transition-colors hover:border-line-strong hover:text-ink-700"
        >
          <Search aria-hidden="true" className="size-4" />
          <span className="flex-1 text-left">{t.search}</span>
          <kbd className="hidden rounded border border-line px-1.5 font-mono text-xs text-ink-500 sm:inline">{t.shortcut}</kbd>
        </button>
      }
    >
      <input
        autoFocus
        value={q}
        onChange={(e) => setQ(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && results[0]) go(results[0].href);
        }}
        aria-label={t.searchPlaceholder}
        placeholder={t.searchPlaceholder}
        className="h-11 w-full rounded-[var(--radius-control)] border border-line-strong bg-surface px-3 text-ink-900"
      />
      {results.length === 0 ? (
        <p className="text-ink-500">{t.noResults}</p>
      ) : (
        <ul className="flex flex-col gap-0.5">
          {results.map((i) => {
            const Icon = i.icon;
            return (
              <li key={i.key}>
                <button
                  type="button"
                  onClick={() => go(i.href)}
                  className="flex h-10 w-full items-center gap-3 rounded-[var(--radius-control)] px-3 text-left text-ink-900 hover:bg-paper-sunken focus-visible:bg-paper-sunken"
                >
                  <Icon aria-hidden="true" className="size-4 text-ink-500" />
                  {t[i.key]}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </Dialog>
  );
}

function AccountMenu({ t }: { t: Dict["app"] }) {
  const auth = useAuth();
  const router = useRouter();
  const lp = useLocalePath();
  const email = auth.user?.email ?? "";
  const [profile] = useProfile(auth.status === "signed_in");
  return (
    <DM.Root>
      <DM.Trigger asChild>
        <button
          type="button"
          aria-label={t.accountMenu}
          className="inline-flex size-10 items-center justify-center rounded-full transition-transform hover:scale-105"
        >
          {email ? <Avatar avatar={profile?.avatar} name={profile?.display_name || email} className="size-10 text-sm" /> : <UserRound aria-hidden="true" className="size-5" />}
        </button>
      </DM.Trigger>
      <DM.Portal>
        <DM.Content
          align="end"
          sideOffset={8}
          className="z-50 min-w-60 rounded-[var(--radius-card)] border border-line bg-surface p-1.5 shadow-[var(--shadow-float)] data-[state=open]:animate-[rise-in_var(--dur-small)_var(--ease-out)]"
        >
          <div className="truncate px-3 py-2 font-mono text-sm text-ink-500">{email}</div>
          <DM.Separator className="my-1 h-px bg-line" />
          <DM.Item asChild>
            <Link href="/profile" className="flex h-9 items-center gap-2 rounded-[var(--radius-control)] px-3 text-ink-900 outline-none data-[highlighted]:bg-paper-sunken">
              <UserRound aria-hidden="true" className="size-4 text-ink-500" />
              {t.profile}
            </Link>
          </DM.Item>
          <DM.Item asChild>
            <Link href="/settings" className="flex h-9 items-center gap-2 rounded-[var(--radius-control)] px-3 text-ink-900 outline-none data-[highlighted]:bg-paper-sunken">
              <Settings aria-hidden="true" className="size-4 text-ink-500" />
              {t.settings}
            </Link>
          </DM.Item>
          <DM.Item
            onSelect={async () => {
              await signOut();
              router.push(lp("/"));
            }}
            className="flex h-9 cursor-pointer items-center gap-2 rounded-[var(--radius-control)] px-3 text-ink-900 outline-none data-[highlighted]:bg-paper-sunken"
          >
            <LogOut aria-hidden="true" className="size-4 text-ink-500" />
            {t.signOut}
          </DM.Item>
        </DM.Content>
      </DM.Portal>
    </DM.Root>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const t = useDict().app;
  const path = stripLang(usePathname());
  const collapsed = useCollapsed();
  const [drawer, setDrawer] = useState(false);

  return (
    <div className="flex min-h-dvh bg-paper">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded focus:bg-surface focus:px-3 focus:py-2">
        {useDict().skipLink}
      </a>
      <aside
        className={cn(
          "sticky top-0 hidden h-dvh shrink-0 flex-col border-r border-line bg-paper-sunken transition-[width] duration-200 ease-[var(--ease-standard)] lg:flex",
          collapsed ? "w-[72px]" : "w-64",
        )}
      >
        <div className={cn("flex h-16 items-center border-b border-line", collapsed ? "justify-center" : "px-5")}>
          <Link href="/" aria-label="ChakraView" className="rounded-sm">
            {collapsed ? <Mark height={28} /> : <Logo height={28} />}
          </Link>
        </div>
        <div className={cn("flex-1 overflow-y-auto py-5", collapsed ? "px-2" : "px-3")}>
          <NavList t={t} path={path} collapsed={collapsed} />
        </div>
        <div className={cn("border-t border-line p-3", collapsed && "flex justify-center")}>
          <button
            type="button"
            onClick={() => writeCollapsed(!collapsed)}
            aria-label={collapsed ? t.expand : t.collapse}
            title={collapsed ? t.expand : t.collapse}
            className="inline-flex h-9 items-center gap-2 rounded-[var(--radius-control)] px-3 text-sm text-ink-500 transition-colors hover:bg-paper hover:text-ink-900"
          >
            {collapsed ? <ChevronsRight aria-hidden="true" className="size-4" /> : <ChevronsLeft aria-hidden="true" className="size-4" />}
            {!collapsed && t.collapse}
          </button>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-line bg-[color-mix(in_srgb,var(--paper-50)_88%,transparent)] px-[var(--gutter)] backdrop-blur-sm">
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
          <div className="min-w-0 flex-1">
            <CommandSearch t={t} />
          </div>
          <div className="flex shrink-0 items-center gap-1">
            <div className="hidden sm:block">
              <LanguageSwitch />
            </div>
            <NotificationsBell />
            <ThemeToggle />
            <AccountMenu t={t} />
          </div>
        </header>
        <main id="main" className="flex-1 px-[var(--gutter)] py-8 sm:py-10">
          <div className="mx-auto w-full max-w-[1400px]">
            <RequireAuth>{children}</RequireAuth>
          </div>
        </main>
      </div>
    </div>
  );
}
