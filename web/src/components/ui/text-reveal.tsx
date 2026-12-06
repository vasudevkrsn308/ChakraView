"use client";

import { motion, stagger, useAnimate, useReducedMotion } from "motion/react";
import { useEffect } from "react";
import { cn } from "@/lib/cn";

/**
 * Words fade and un-blur in sequence (owner-supplied TextReveal, adapted). The full sentence is in
 * the DOM from the start (screen readers and search engines read it); with reduced motion it simply
 * appears.
 */
export function TextReveal({
  text,
  className,
  as: Tag = "p",
  duration = 0.5,
  staggerDelay = 0.06,
}: {
  text: string;
  className?: string;
  as?: "p" | "h2" | "span";
  duration?: number;
  staggerDelay?: number;
}) {
  const [scope, animate] = useAnimate<HTMLElement>();
  const reduce = useReducedMotion();
  useEffect(() => {
    if (reduce) return;
    void animate("span.inline-block", { opacity: 1, filter: "blur(0px)" }, { duration, delay: stagger(staggerDelay), ease: "easeOut" });
  }, [animate, duration, staggerDelay, reduce]);
  const words = text.split(" ");
  return (
    <Tag ref={scope as never} className={cn("leading-normal", className)}>
      {words.map((w, i) => (
        <span key={`${w}-${i}`}>
          <motion.span className="inline-block" style={reduce ? undefined : { opacity: 0, filter: "blur(8px)" }}>
            {w}
          </motion.span>
          {i < words.length - 1 ? " " : ""}
        </span>
      ))}
    </Tag>
  );
}
