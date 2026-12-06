"use client";

import { X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useLang } from "@/components/i18n/lang-context";
import { tourFor, type TourStepId } from "@/content/tour";
import { AvatarArt } from "@/features/profile/avatars";
import { stripLang } from "@/i18n/config";

/** Tour steps and the element each one highlights (none = centred message). */
const STEPS: { id: TourStepId; target?: string }[] = [
  { id: "welcome" },
  { id: "nav", target: "nav.landing-dock" },
  { id: "search", target: "[data-tour='search']" },
  { id: "bell", target: "[data-tour='bell']" },
  { id: "overview", target: "main h1" },
  { id: "analytics", target: "nav.landing-dock a[href$='/dashboard/stats']" },
  { id: "workspace", target: "nav.landing-dock a[href$='/dashboard/workspace']" },
  { id: "tools", target: "nav.landing-dock a[href$='/check/link']" },
  { id: "account", target: "nav.landing-dock a[href$='/settings']" },
  { id: "done" },
];
const KEY = "cv.tour.v1";
const PAGE: [string, keyof ReturnType<typeof tourFor>["pages"]][] = [
  ["/dashboard/stats", "analytics"], ["/dashboard/workspace", "workspace"], ["/dashboard/reports", "reports"], ["/dashboard/history", "history"],
  ["/dashboard/notifications", "notifications"], ["/dashboard", "overview"], ["/settings", "settings"], ["/profile", "profile"],
]; // prettier-ignore

/** Put the guide beside the highlighted element: below it if there is room, else above; kept on screen. */
function place(b: DOMRect): React.CSSProperties {
  const W = 336;
  const H = 240;
  const left = Math.min(Math.max(12, b.left), window.innerWidth - W - 12);
  const below = b.bottom + 16 + H < window.innerHeight;
  const top = below ? b.bottom + 16 : Math.max(12, b.top - H - 16);
  return { left, top };
}

/** Chakra, the robot guide: workspace tour (back/next/skip/restart) and help for the current page. */
export function RobotGuide() {
  const t = tourFor(useLang());
  const path = stripLang(usePathname());
  const [step, setStep] = useState<number | null>(null);
  const [help, setHelp] = useState(false);
  const [box, setBox] = useState<DOMRect | null>(null);

  // First visit to the workspace: start the tour once.
  useEffect(() => {
    try {
      // Not under automated browsers (tests drive the pages themselves).
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (!localStorage.getItem(KEY) && !navigator.webdriver) setStep(0);
    } catch {
      /* storage blocked */
    }
  }, []);

  // Highlight the current step's element (skip steps whose element isn't on this page).
  useEffect(() => {
    if (step === null) return;
    const sel = STEPS[step]?.target;
    const el = sel ? document.querySelector<HTMLElement>(sel) : null;
    if (sel && (!el || el.offsetParent === null)) {
      const next = step + 1 < STEPS.length ? step + 1 : null;
      // eslint-disable-next-line react-hooks/set-state-in-effect -- skip a step whose element is missing
      setStep(next);
      return;
    }
    el?.scrollIntoView({ block: "nearest", behavior: "smooth" });
    setBox(el ? el.getBoundingClientRect() : null);
  }, [step]);

  const finish = () => {
    try {
      localStorage.setItem(KEY, "done");
    } catch {
      /* ignore */
    }
    setStep(null);
  };
  const s = step !== null ? STEPS[step] : null;
  const text = s ? t.steps[s.id] : null;
  const pageKey = PAGE.find(([p]) => path === p || path.startsWith(`${p}/`))?.[1] ?? "other";
  const btn = "h-9 rounded-lg px-3 text-sm font-medium";

  return (
    <>
      {box && s && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed z-[55] rounded-xl ring-4 ring-[var(--accent-teal)] transition-all duration-300"
          style={{ left: box.left - 6, top: box.top - 6, width: box.width + 12, height: box.height + 12, boxShadow: "0 0 0 9999px rgb(0 0 0 / 0.45)" }}
        />
      )}
      <motion.div
        className={box && s ? "fixed z-[56] flex flex-col items-start gap-3" : "fixed right-4 bottom-24 z-[56] flex flex-col items-end gap-3 lg:bottom-6"}
        style={box && s ? place(box) : undefined}
        layout
        transition={{ type: "spring", stiffness: 260, damping: 26 }}
      >
        <AnimatePresence>
          {(text || help) && (
            <motion.div
              initial={{ opacity: 0, y: 12, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.96 }}
              role="dialog"
              aria-label={t.menu}
              className="w-80 max-w-[calc(100vw-2rem)] rounded-2xl border border-line bg-surface p-4 shadow-[var(--shadow-float)]"
            >
              <div className="mb-1 flex items-start justify-between gap-2">
                <p className="font-medium text-ink-900">{text ? text.title : t.helpHere}</p>
                <button type="button" aria-label={t.close} onClick={() => (text ? finish() : setHelp(false))} className="text-ink-500 hover:text-ink-900">
                  <X aria-hidden="true" className="size-4" />
                </button>
              </div>
              <p className="text-sm text-ink-700">{text ? text.body : t.pages[pageKey]}</p>
              {text && step !== null ? (
                <div className="mt-3 flex items-center justify-between gap-2">
                  <span className="text-xs text-ink-500">{t.step(step + 1, STEPS.length)}</span>
                  <span className="flex gap-1">
                    {step > 0 && <button type="button" className={`${btn} text-ink-700 hover:bg-paper-sunken`} onClick={() => setStep(step - 1)}>{t.back}</button>}
                    {step < STEPS.length - 1 && <button type="button" className={`${btn} text-ink-700 hover:bg-paper-sunken`} onClick={finish}>{t.skip}</button>}
                    <button type="button" className={`${btn} bg-ink-900 text-[var(--surface)]`} onClick={() => (step + 1 < STEPS.length ? setStep(step + 1) : finish())}>
                      {step + 1 < STEPS.length ? t.next : t.finish}
                    </button>
                  </span>
                </div>
              ) : (
                <button type="button" className={`${btn} mt-3 bg-ink-900 text-[var(--surface)]`} onClick={() => { setHelp(false); setStep(0); }}>
                  {t.restart}
                </button>
              )}
            </motion.div>
          )}
        </AnimatePresence>
        <motion.button
          type="button"
          aria-label={t.open}
          onClick={() => (step === null ? setHelp((h) => !h) : finish())}
          whileHover={{ scale: 1.08, rotate: -4 }}
          whileTap={{ scale: 0.92 }}
          animate={{ y: [0, -4, 0] }}
          transition={{ y: { repeat: 3, duration: 1.6 } }}
          className="size-14 overflow-hidden rounded-2xl shadow-[var(--shadow-float)] ring-1 ring-line"
        >
          <AvatarArt id="bot-6" />
        </motion.button>
      </motion.div>
    </>
  );
}
