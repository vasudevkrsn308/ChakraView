"use client";

import { Menu } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Logo } from "@/components/brand/logo";
import { Dialog } from "@/components/ui/dialog";
import { SeniorToggle } from "@/features/a11y/senior-mode";
import { useAuth } from "@/features/auth/session";
import { cn } from "@/lib/cn";

export const NAV = [
  { href: "/check", label: "Check something" },
  { href: "/tools", label: "Tools" },
  { href: "/learn", label: "Learn" },
  { href: "/guides", label: "Guides" },
  { href: "/help", label: "Get help now" },
  { href: "/about", label: "About" },
] as const;

/** Public site header (DESIGN.md §6: 64 px desktop, menu sheet on mobile). */
export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const auth = useAuth();
  const account =
    auth.status === "signed_in"
      ? { href: "/dashboard", label: "My dashboard" }
      : auth.status === "signed_out"
        ? { href: `/login?next=${encodeURIComponent(pathname === "/login" || pathname === "/register" ? "/dashboard" : pathname)}`, label: "Sign in" }
        : null;
  return (
    <header className="border-b border-line bg-paper">
      <div className="mx-auto flex h-16 max-w-[var(--content-max)] items-center justify-between gap-4 px-[var(--gutter)]">
        <Link href="/" aria-label="ChakraView home" className="rounded-sm">
          <Logo height={32} />
        </Link>
        <nav aria-label="Main" className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {NAV.map((item) => {
              const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "rounded-[var(--radius-control)] px-3 py-2 text-[0.9375rem] font-medium transition-colors",
                      active ? "text-brand" : "text-ink-700 hover:bg-paper-sunken hover:text-ink-900",
                      item.href === "/help" && !active && "text-risk-high",
                    )}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
        <div className="hidden min-w-28 items-center justify-end gap-2 lg:flex">
          <SeniorToggle />
          {account && (
            <Link
              href={account.href}
              className="inline-flex h-10 items-center rounded-[var(--radius-control)] border border-ink-700 px-4 text-[0.9375rem] font-medium text-ink-900 hover:bg-paper-sunken"
            >
              {account.label}
            </Link>
          )}
        </div>
        <div className="lg:hidden">
          <Dialog
            open={open}
            onOpenChange={setOpen}
            variant="sheet"
            title="Menu"
            trigger={
              <button
                type="button"
                aria-label="Open menu"
                className="inline-flex size-11 items-center justify-center rounded-[var(--radius-control)] text-ink-900 hover:bg-paper-sunken"
              >
                <Menu aria-hidden="true" className="size-6" />
              </button>
            }
          >
            <nav aria-label="Main">
              <ul className="flex flex-col">
                {NAV.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={() => setOpen(false)}
                      aria-current={pathname === item.href ? "page" : undefined}
                      className="block rounded-[var(--radius-control)] px-3 py-3.5 text-lg font-medium text-ink-900 hover:bg-paper-sunken"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
                <li className="mt-2 border-t border-line px-3 pt-4">
                  <SeniorToggle variant="full" />
                </li>
                {account && (
                  <li className="mt-2 border-t border-line pt-2">
                    <Link
                      href={account.href}
                      onClick={() => setOpen(false)}
                      className="block rounded-[var(--radius-control)] px-3 py-3.5 text-lg font-semibold text-brand hover:bg-paper-sunken"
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
