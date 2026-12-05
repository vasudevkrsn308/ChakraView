"use client";

import { Menu, Settings } from "lucide-react";
import Link from "@/components/i18n/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Logo } from "@/components/brand/logo";
import { Dialog } from "@/components/ui/dialog";
import { SeniorToggle } from "@/features/a11y/senior-mode";
import { useAuth } from "@/features/auth/session";
import { cn } from "@/lib/cn";
import { LanguageSwitch } from "@/components/i18n/language-switch";
import { useDict } from "@/components/i18n/use-dict";
import { useLang } from "@/components/i18n/lang-context";
import { stripLang } from "@/i18n/config";
import { ThemeChoiceGroup, ThemeToggle } from "@/features/theme/theme-switch";

export const NAV = [
  { href: "/check", key: "check" },
  { href: "/tools", key: "tools" },
  { href: "/learn", key: "learn" },
  { href: "/guides", key: "guides" },
  { href: "/alerts", key: "alerts" },
  { href: "/help", key: "help" },
  { href: "/about", key: "about" },
] as const;

/** Public site header (DESIGN.md §6: 64 px desktop, menu sheet on mobile). */
export function SiteHeader() {
  const t = useDict();
  // usePathname may include the language prefix; compare and build links on the bare path.
  const pathname = stripLang(usePathname());
  const [open, setOpen] = useState(false);
  // Indian-language menu words are much longer than English ones; the full row only fits on very
  // wide screens, so below that they stay in the menu sheet instead of wrapping inside their boxes.
  const longNav = useLang() !== "en";
  const auth = useAuth();
  const account =
    auth.status === "signed_in"
      ? { href: "/dashboard", label: t.header.myDashboard }
      : auth.status === "signed_out"
        ? { href: `/login?next=${encodeURIComponent(pathname === "/login" || pathname === "/register" ? "/dashboard" : pathname)}`, label: t.header.signIn }
        : null;
  return (
    <header className="border-b border-line bg-paper">
      <div className="mx-auto flex h-16 max-w-[var(--content-max)] items-center justify-between gap-3 px-[var(--gutter)]">
        <Link href="/" aria-label={t.header.home} className="shrink-0 rounded-sm">
          <Logo height={32} />
        </Link>
        <nav aria-label={t.header.mainNav} className={cn("hidden", longNav ? "min-[1700px]:block" : "xl:block")}>
          <ul className="flex items-center">
            {NAV.map((item) => {
              const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "rounded-[var(--radius-control)] px-2.5 py-2 text-[0.9375rem] font-medium whitespace-nowrap transition-colors",
                      active ? "text-brand" : "text-ink-700 hover:bg-paper-sunken hover:text-ink-900",
                    )}
                  >
                    {t.nav[item.key]}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
        <div className={cn("hidden min-w-28 shrink-0 items-center justify-end gap-2", longNav ? "min-[1700px]:flex" : "xl:flex")}>
          <LanguageSwitch />
          <ThemeToggle />
          <SeniorToggle />
          {auth.status === "signed_in" && (
            <Link
              href="/settings"
              aria-current={pathname === "/settings" ? "page" : undefined}
              aria-label={t.header.settings}
              title={t.header.settings}
              className="inline-flex size-10 items-center justify-center rounded-[var(--radius-control)] text-ink-700 hover:bg-paper-sunken hover:text-ink-900"
            >
              <Settings aria-hidden="true" className="size-5" />
            </Link>
          )}
          {account && (
            <Link
              href={account.href}
              className="inline-flex h-10 items-center rounded-[var(--radius-control)] border border-ink-700 px-3 text-[0.9375rem] font-medium whitespace-nowrap text-ink-900 hover:bg-paper-sunken"
            >
              {account.label}
            </Link>
          )}
        </div>
        <div className={cn("flex items-center gap-1", longNav ? "min-[1700px]:hidden" : "xl:hidden")}>
          <ThemeToggle />
          <Dialog
            open={open}
            onOpenChange={setOpen}
            variant="sheet"
            title={t.header.menu}
            trigger={
              <button
                type="button"
                aria-label={t.header.openMenu}
                className="inline-flex size-11 items-center justify-center rounded-[var(--radius-control)] text-ink-900 hover:bg-paper-sunken"
              >
                <Menu aria-hidden="true" className="size-6" />
              </button>
            }
          >
            <nav aria-label={t.header.mainNav}>
              <ul className="flex flex-col">
                {NAV.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={() => setOpen(false)}
                      aria-current={pathname === item.href ? "page" : undefined}
                      className="block rounded-[var(--radius-control)] px-3 py-3.5 text-lg font-medium text-ink-900 hover:bg-paper-sunken"
                    >
                      {t.nav[item.key]}
                    </Link>
                  </li>
                ))}
                <li className="mt-2 flex flex-wrap items-center gap-3 border-t border-line px-3 pt-4">
                  <SeniorToggle variant="full" />
                  <LanguageSwitch variant="full" onChosen={() => setOpen(false)} />
                </li>
                <li className="mt-2 px-3">
                  <ThemeChoiceGroup />
                </li>
                {auth.status === "signed_in" && (
                  <li className="mt-2 border-t border-line pt-2">
                    <Link
                      href="/settings"
                      onClick={() => setOpen(false)}
                      className="block rounded-[var(--radius-control)] px-3 py-3.5 text-lg font-medium text-ink-900 hover:bg-paper-sunken"
                    >
                      {t.header.settings}
                    </Link>
                  </li>
                )}
                {account && (
                  <li className="mt-2 border-t border-line pt-2">
                    <Link
                      href={account.href}
                      onClick={() => setOpen(false)}
                      className="block rounded-[var(--radius-control)] px-3 py-3.5 text-lg font-medium text-brand hover:bg-paper-sunken"
                    >
                      {account.label}
                    </Link>
                  </li>
                )}
              </ul>
            </nav>
          </Dialog>
        </div>
      </div>
    </header>
  );
}
