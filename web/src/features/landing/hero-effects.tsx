"use client";

import { useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { useLang } from "@/components/i18n/lang-context";
import { ribbonFor } from "@/content/ribbon";
import { useResolvedTheme } from "@/features/theme/theme";
import LetterGlitch from "@/vendor/react-bits/LetterGlitch";
import TechText from "@/vendor/react-bits/TechText";
import TextLoop from "@/vendor/react-bits/TextLoop";

/** True after mount on lg+ screens without reduced motion: the heavy effects only run there. */
function useRich(): boolean {
  const reduce = useReducedMotion();
  const [wide, setWide] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const on = () => setWide(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return wide && !reduce;
}

/** Glitching letters behind the hero, kept faint so text contrast stays above 4.5:1. */
export function HeroBackdrop() {
  const rich = useRich();
  const dark = useResolvedTheme() === "dark";
  if (!rich) return null;
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-[0.35]">
      <LetterGlitch
        key={dark ? "d" : "l"}
        glitchColors={dark ? ["#3a3a3d", "#7a1e1e", "#d9d9db"] : ["#c9c9c6", "#7a1e1e", "#3d3d40"]}
        lightMode={!dark}
        backgroundColor="transparent"
        glitchAmount={0.35}
        speed={0.8}
        flow={0.5}
        baseOpacity={0.12}
        edgeFade={0.6}
        clickEffect="none"
        interactive={false}
      />
    </div>
  );
}

/**
 * The hero headline drawn with TechText (owner choice). The real <h1> stays in the page for screen
 * readers and search engines; on phones and with reduced motion the plain heading is shown instead.
 */
export function HeroTitle({ line1, line2, className, style }: { line1: string; line2: string; className: string; style?: React.CSSProperties }) {
  const rich = useRich();
  const h1 = useRef<HTMLHeadingElement>(null);
  const [font, setFont] = useState("");
  useEffect(() => {
    if (h1.current) setFont(getComputedStyle(h1.current).fontFamily);
  }, []);
  return (
    <>
      <h1 ref={h1} tabIndex={-1} className={rich && font ? `${className} sr-only` : className} style={style}>
        {line1}
        <br />
        {line2}
      </h1>
      {rich && font && (
        <div aria-hidden="true" className="mt-2 flex flex-col text-ink-900">
          {[line1, line2].map((l) => (
            <div key={l} className="h-[5.25rem] w-full">
              <TechText text={l} fontFamily={font} fontSize={72} fontWeight={500} align="left" reveal="letter" dashLength={4} dashGap={2} specks={15} intro="none" clickKick guides={false} labels={false} />
            </div>
          ))}
        </div>
      )}
    </>
  );
}

/** Moving ribbon of real safety tips. Pauses on hover; still with reduced motion. */
export function SafetyRibbon() {
  const text = ribbonFor(useLang());
  const reduce = useReducedMotion();
  return (
    <div className="relative -my-6 overflow-hidden" aria-label={text.replaceAll(" ✦ ", ". ")} role="note">
      {reduce ? (
        <p className="bg-[var(--logo-fill)] px-6 py-4 text-center text-sm font-medium text-white">{text}</p>
      ) : (
        <TextLoop
          text={text}
          shape="wave"
          speed={70}
          separator="✦"
          curviness={40}
          fontSize={30}
          fontWeight={600}
          letterSpacing={1}
          uppercase={false}
          ribbon
          ribbonColor="#7a1e1e"
          ribbonWidth={64}
          color="#f6f3ee"
          edgeFade={0.4}
          pauseOnHover
        />
      )}
    </div>
  );
}
