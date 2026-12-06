"use client";

import { BookOpen, ChartColumn, GraduationCap, History, House, LayoutDashboard, LifeBuoy, Settings, ShieldCheck, Siren, SunMoon, UserRound, Wrench, type LucideIcon } from "lucide-react";
import { AnimatePresence, motion, useMotionValue, useReducedMotion, useSpring, useTransform, type MotionValue } from "motion/react";
import { useRef, useState } from "react";
import Link from "@/components/i18n/link";
import { useDict } from "@/components/i18n/use-dict";
import { useLang } from "@/components/i18n/lang-context";
import { sidebarFor } from "@/content/sidebar";
import { useAuth } from "@/features/auth/session";
import { resolvedTheme, setTheme } from "@/features/theme/theme";

const BASE = 44;
const MAX = 68;
const RANGE = 140;

/** One icon: grows with pointer distance (macOS-style), label appears on hover/focus. */
export function DockItem({ mouseX, label, icon: Icon, href, onClick, active }: { mouseX: MotionValue<number>; label: string; icon: LucideIcon; href?: string; onClick?: (e: React.MouseEvent) => void; active?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const [hover, setHover] = useState(false);
  const distance = useTransform(mouseX, (x) => {
    const r = ref.current?.getBoundingClientRect();
    return r ? x - r.left - r.width / 2 : Infinity;
  });
  const target = useTransform(distance, [-RANGE, 0, RANGE], [BASE, MAX, BASE]);
  const size = useSpring(target, { mass: 0.1, stiffness: 160, damping: 13 });
  const cls =
    "flex size-full items-center justify-center rounded-full bg-paper-sunken text-ink-700 ring-1 ring-line transition-colors hover:text-ink-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink-900";
  const inner = <Icon aria-hidden="true" className="size-1/2" strokeWidth={1.75} />;
  return (
    <motion.div
      ref={ref}
      style={reduce ? { width: BASE, height: BASE } : { width: size, height: size }}
      className="relative shrink-0"
      onHoverStart={() => setHover(true)}
      onHoverEnd={() => setHover(false)}
      onFocus={() => setHover(true)}
      onBlur={() => setHover(false)}
    >
      <AnimatePresence>
        {hover && (
          <motion.span
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: -8 }}
            exit={{ opacity: 0, y: 4 }}
            transition={{ duration: 0.15 }}
            aria-hidden="true"
            className="pointer-events-none absolute -top-8 left-1/2 -translate-x-1/2 rounded-md border border-line bg-surface px-2 py-0.5 text-xs whitespace-nowrap text-ink-900 shadow-[var(--shadow-card)]"
          >
            {label}
          </motion.span>
        )}
      </AnimatePresence>
      {href ? (
        <Link href={href} aria-label={label} aria-current={active ? "page" : undefined} className={cls}>
          {inner}
        </Link>
      ) : (
        <button type="button" aria-label={label} onClick={onClick} className={cls}>
          {inner}
        </button>
      )}
      {active && <span aria-hidden="true" className="absolute -bottom-2 left-1/2 size-1 -translate-x-1/2 rounded-full bg-ink-900" />}
    </motion.div>
  );
}

/** The dock bar: tracks the pointer for magnification; children are DockItems and DockDividers. */
export function DockBar({ label, from = "md", children }: { label: string; from?: "md" | "lg"; children: (mouseX: MotionValue<number>) => React.ReactNode }) {
  const mouseX = useMotionValue(Infinity);
  return (
    <nav aria-label={label} className={`landing-dock pointer-events-none fixed inset-x-0 bottom-4 z-30 hidden justify-center ${from === "lg" ? "lg:flex" : "md:flex"}`}>
      <div
        onMouseMove={(e) => mouseX.set(e.clientX)}
        onMouseLeave={() => mouseX.set(Infinity)}
        className="pointer-events-auto flex h-[72px] max-w-[calc(100vw-2rem)] items-end gap-3 rounded-full border border-line bg-[color-mix(in_srgb,var(--surface)_80%,transparent)] px-4 pb-3 shadow-[var(--shadow-float)] backdrop-blur-md"
      >
        {children(mouseX)}
      </div>
    </nav>
  );
}

export function DockDivider() {
  return <span aria-hidden="true" className="mb-2 h-8 w-px shrink-0 self-end bg-line" />;
}

/** Floating dock at the bottom of the landing page (owner, 2026-12-06): real destinations only. */
export function LandingDock() {
  const t = useDict();
  const lang = useLang();
  const auth = useAuth();
  // Everything the sidebar offers elsewhere is here too (owner, 2026-12-06).
  const account: { label: string; icon: LucideIcon; href: string }[] = [
    { label: t.app.history, icon: History, href: "/dashboard/history" },
    { label: t.app.stats, icon: ChartColumn, href: "/dashboard/stats" },
    { label: t.app.profile, icon: UserRound, href: "/profile" },
    { label: t.header.settings, icon: Settings, href: "/settings" },
  ];
  const items: { label: string; icon: LucideIcon; href: string }[] = [
    { label: t.nav.check, icon: ShieldCheck, href: "/check" },
    { label: t.nav.tools, icon: Wrench, href: "/tools" },
    { label: t.nav.learn, icon: GraduationCap, href: "/learn" },
    { label: t.nav.guides, icon: BookOpen, href: "/guides" },
    { label: t.nav.alerts, icon: Siren, href: "/alerts" },
    { label: t.nav.help, icon: LifeBuoy, href: "/help" },
  ];
  return (
    <DockBar label={t.header.mainNav}>
      {(mouseX) => (
      <>
        <DockItem mouseX={mouseX} label={t.header.home} icon={House} href="/" />
        {auth.status === "signed_in" && <DockItem mouseX={mouseX} label={sidebarFor(lang).dashboard} icon={LayoutDashboard} href="/dashboard" />}
        {items.map((i) => (
          <DockItem key={i.href} mouseX={mouseX} label={i.label} icon={i.icon} href={i.href} />
        ))}
        {auth.status === "signed_in" && (
          <>
            <DockDivider />
            {account.map((i) => (
              <DockItem key={i.href} mouseX={mouseX} label={i.label} icon={i.icon} href={i.href} />
            ))}
          </>
        )}
        <DockDivider />
        <DockItem
          mouseX={mouseX}
          label={t.theme.label}
          icon={SunMoon}
          onClick={(e) => setTheme(resolvedTheme() === "dark" ? "light" : "dark", { x: e.clientX, y: e.clientY })}
        />
      </>
      )}
    </DockBar>
  );
}
