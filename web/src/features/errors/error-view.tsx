"use client";

import { usePathname } from "next/navigation";
import { errorTextFor } from "@/content/errors";
import { RobotMascot } from "@/features/mascot/robot-mascot";
import { isLang, localePath, type Lang } from "@/i18n/config";

function langFromPath(path: string | null): Lang {
  const first = (path ?? "/").split("/")[1] ?? "";
  return isLang(first) ? first : "en";
}

/** Shared 404 / error screen: big code, the robot, a way home and a way to help. */
export function ErrorView({ code, onRetry }: { code: "404" | "500"; onRetry?: () => void }) {
  const lang = langFromPath(usePathname());
  const t = errorTextFor(lang);
  const nf = code === "404";
  const btn = "inline-flex h-12 items-center rounded-[var(--radius-control)] px-6 font-medium";
  return (
    <main id="main" className="flex min-h-dvh items-center justify-center bg-paper px-6 py-16">
      <div className="flex max-w-3xl flex-col items-center gap-6 text-center md:flex-row md:text-left">
        <RobotMascot size={220} />
        <div className="flex flex-col items-center gap-4 md:items-start">
          <p aria-hidden="true" className="font-display text-7xl leading-none text-[var(--logo-fill)] sm:text-8xl">{code}</p>
          <h1 tabIndex={-1} className="text-3xl font-medium text-ink-900 outline-none">{nf ? t.nfTitle : t.errTitle}</h1>
          <p className="max-w-md text-lg text-ink-700">{nf ? t.nfBody : t.errBody}</p>
          <div className="flex flex-wrap justify-center gap-3">
            {onRetry && (
              <button type="button" onClick={onRetry} className={`${btn} bg-brand text-[var(--surface)] hover:bg-brand-strong`}>
                {t.retry}
              </button>
            )}
            <a href={localePath(lang, "/")} className={`${btn} ${onRetry ? "border border-ink-700 text-ink-900 hover:bg-paper-sunken" : "bg-brand text-[var(--surface)] hover:bg-brand-strong"}`}>
              {t.home}
            </a>
            <a href={localePath(lang, "/help")} className={`${btn} border border-ink-700 text-ink-900 hover:bg-paper-sunken`}>
              {t.help}
            </a>
          </div>
        </div>
      </div>
    </main>
  );
}
