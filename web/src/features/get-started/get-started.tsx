"use client";

import { ArrowRight } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { getStartedFor } from "@/content/get-started";
import { ProgressStack } from "@/components/ui/progress-stack";
import GradientASCII from "@/vendor/react-bits/GradientASCII";

/**
 * Full-screen "Get started" screen shown after the intro video, before the landing page
 * (owner, 2026-12-06). It appears only when the intro plays (same rules: once per visit, not with
 * ?nointro, reduced motion, Save-Data or senior mode), so it never blocks a returning visitor.
 */
export function GetStarted() {
  // English only, in every language (owner, 2026-12-06).
  const t = getStartedFor("en");
  const reduce = useReducedMotion();
  const [show, setShow] = useState(false);
  const [introDone, setIntroDone] = useState(false);
  const [loading, setLoading] = useState(false);
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const html = document.documentElement;
    if (html.getAttribute("data-intro") !== "play") return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setShow(true);
    const mo = new MutationObserver(() => {
      if (html.getAttribute("data-intro") !== "play") {
        mo.disconnect();
        // ProgressStack for 3 s, then the Get started content (owner, 2026-12-06).
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) setIntroDone(true);
        else {
          setLoading(true);
          window.setTimeout(() => {
            setLoading(false);
            setIntroDone(true);
          }, 3000);
        }
      }
    });
    mo.observe(html, { attributes: true, attributeFilter: ["data-intro"] });
    return () => mo.disconnect();
  }, []);

  useEffect(() => {
    if (!show || !introDone) return;
    // The intro hands the page back; keep it inert until "Get started" is pressed.
    document.getElementById("page")?.setAttribute("inert", "");
    button.current?.focus();
  }, [show, introDone]);

  const close = () => {
    setShow(false);
    const page = document.getElementById("page");
    page?.removeAttribute("inert");
    (page ?? document).querySelector<HTMLElement>("main h1, h1")?.focus();
  };

  const word = "CHAKRAVIEW";
  return (
    <AnimatePresence>
      {show && (
        <motion.div
          key="get-started"
          role="dialog"
          aria-modal="true"
          aria-labelledby="gs-title"
          data-testid="get-started"
          className="fixed inset-0 z-40 overflow-hidden bg-[#0b0b0c] text-[#ececed]"
          exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 1.04, filter: "blur(6px)" }}
          transition={{ duration: 0.6, ease: [0.2, 0.7, 0.2, 1] }}
        >
          {!reduce && (
            <div className="absolute inset-0 opacity-70">
              <GradientASCII colors={["#0b0b0c", "#2e2e31", "#7a1e1e", "#d9d9db"]} shape="horizon" characters=" =+xX0S8#@" cellSize={18} density={0.8} />
            </div>
          )}
          <div aria-hidden="true" className="absolute inset-x-6 top-24 hidden md:block md:inset-x-12">
            <motion.div className="h-px origin-left bg-white/15" initial={{ scaleX: 0 }} animate={introDone ? { scaleX: 1 } : {}} transition={{ duration: 1.4, ease: [0.7, 0, 0.2, 1] }} />
          </div>
          <div aria-hidden="true" className="absolute inset-x-6 bottom-24 hidden md:block md:inset-x-12">
            <motion.div className="h-px origin-right bg-white/15" initial={{ scaleX: 0 }} animate={introDone ? { scaleX: 1 } : {}} transition={{ duration: 1.4, delay: 0.2, ease: [0.7, 0, 0.2, 1] }} />
          </div>

          {loading && (
            <div className="absolute inset-0 z-20 flex items-center justify-center bg-[#0b0b0c]">
              <ProgressStack steps={["Welcome aboard", "Preparing ChakraView", "Loading your experience"]} />
            </div>
          )}
          <div className="relative z-10 flex h-full flex-col items-center justify-center gap-8 px-6 text-center">
            <p className="text-xs tracking-[0.3em] text-white/50 uppercase">{t.label}</p>
            <p id="gs-title" aria-label="ChakraView" className="font-display text-6xl leading-none sm:text-8xl lg:text-9xl">
              <span aria-hidden="true" className="inline-flex overflow-hidden">
                {word.split("").map((ch, i) => (
                  <motion.span
                    key={i}
                    className="inline-block"
                    initial={reduce ? false : { y: "100%", opacity: 0 }}
                    animate={introDone ? { y: 0, opacity: 1 } : {}}
                    transition={{ duration: 1, delay: 0.4 + i * 0.05, ease: [0.2, 0.7, 0.2, 1] }}
                  >
                    {ch}
                  </motion.span>
                ))}
              </span>
            </p>
            <motion.p
              className="max-w-xl text-lg text-white/70"
              initial={reduce ? false : { y: 16, opacity: 0 }}
              animate={introDone ? { y: 0, opacity: 1 } : {}}
              transition={{ duration: 0.8, delay: 1.1 }}
            >
              {t.line}
            </motion.p>
            <motion.div initial={reduce ? false : { y: 16, opacity: 0 }} animate={introDone ? { y: 0, opacity: 1 } : {}} transition={{ duration: 0.8, delay: 1.3 }}>
              <button
                ref={button}
                type="button"
                onClick={close}
                className="group inline-flex h-12 items-center gap-2 rounded-full border border-white/25 bg-white px-7 text-base font-medium text-[#0b0b0c] transition-transform hover:scale-[1.03] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white active:scale-95"
              >
                {t.cta}
                <ArrowRight aria-hidden="true" className="size-4 transition-transform group-hover:translate-x-0.5" />
              </button>
            </motion.div>
          </div>

          <div className="absolute inset-x-6 bottom-8 z-10 hidden items-end justify-between text-xs tracking-widest text-white/40 uppercase md:flex md:inset-x-12">
            <span>{t.detail}</span>
            <span>{t.free}</span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
