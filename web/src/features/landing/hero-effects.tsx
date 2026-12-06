"use client";

import { useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { useLang } from "@/components/i18n/lang-context";
import { ribbonFor } from "@/content/ribbon";
import { useResolvedTheme } from "@/features/theme/theme";
import MagnetLines from "@/vendor/react-bits/MagnetLines";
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

/**
 * MagnetLines behind the hero (owner, 2026-12-06): short lines that turn toward the pointer. The
 * component listens on window, so the layer is pointer-events:none and never blocks links. Colours
 * follow the theme; off on phones and with reduced motion. (Replaced LetterGlitch, whose
 * "transparent" background was painted as black and showed as a grey box in light mode.)
 */
export function HeroBackdrop() {
  const rich = useRich();
  const dark = useResolvedTheme() === "dark";
  if (!rich) return null;
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      <MagnetLines
        key={dark ? "d" : "l"}
        lineColor={dark ? "#333336" : "#dededa"}
        accentColor="#7a1e1e"
        spacing={30}
        lineWidth={2}
        lineHeight={18}
        mode="orbit"
        shape="line"
        radius={200}
        fade={0.65}
        baseAngle={-10}
        edgeFade={0.15}
        stretch={0.4}
        inertia={0.35}
        bounce={0.3}
        ripple={0.3}
        clickPulse
        intro
        idle={false}
        maxDevicePixelRatio={1.5}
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
