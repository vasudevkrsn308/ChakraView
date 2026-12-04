import type { ReactNode } from "react";
import { SiteFooter } from "./site-footer";
import { SiteHeader } from "./site-header";

/** Standard public page frame: header, main landmark, footer. */
export function PageShell({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <SiteHeader />
      <main id="main" className="flex-1">
        {children}
      </main>
      <SiteFooter />
    </div>
  );
}

export function PageIntro({ eyebrow, title, children }: { eyebrow?: string; title: string; children?: ReactNode }) {
  return (
    <div className="flex max-w-[var(--reading-max)] flex-col gap-3">
      {eyebrow && <p className="text-xs font-semibold tracking-[0.06em] text-brand uppercase">{eyebrow}</p>}
      <h1 tabIndex={-1} className="text-3xl font-semibold text-ink-900 outline-none sm:text-[2.5rem] sm:leading-tight">
        {title}
      </h1>
      {children && <div className="text-lg text-ink-700">{children}</div>}
    </div>
  );
}
