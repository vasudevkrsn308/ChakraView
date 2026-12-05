"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useDict } from "@/components/i18n/use-dict";
import { INTRO_SEEN_KEY } from "./prepaint";

const STALL_TIMEOUT_MS = 2500; // no first frame by then → static fallback
const FALLBACK_HOLD_MS = 900; // how long the static mark shows when the video can't play
const END_HOLD_MS = 300; // pause on the final frame before leaving
const LEAVE_MS = 560; // matches --dur-large

function rememberSeen() {
  try {
    sessionStorage.setItem(INTRO_SEEN_KEY, "1"); // once per visit (prepaint.ts)
  } catch {
    /* storage unavailable: the pre-paint script then never plays the intro */
  }
}

/**
 * The ChakraView logo introduction (DESIGN.md §3).
 * Server-rendered but hidden by CSS unless the pre-paint script set html[data-intro="play"].
 */
export function IntroOverlay() {
  const t = useDict().intro;
  const videoRef = useRef<HTMLVideoElement>(null);
  const skipRef = useRef<HTMLButtonElement>(null);
  const finishing = useRef(false);
  const [fallback, setFallback] = useState(false);

  const finish = useCallback((fast = false) => {
    if (finishing.current) return;
    finishing.current = true;
    const root = document.documentElement;
    rememberSeen();
    root.setAttribute("data-intro", "leaving");
    document.getElementById("page")?.removeAttribute("inert");
    window.setTimeout(
      () => {
        root.removeAttribute("data-intro");
        videoRef.current?.pause();
        const heading = document.querySelector<HTMLElement>("#main h1");
        heading?.focus({ preventScroll: true });
      },
      fast ? 250 : LEAVE_MS,
    );
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (root.getAttribute("data-intro") !== "play") return;

    const page = document.getElementById("page");
    page?.setAttribute("inert", "");
    skipRef.current?.focus({ preventScroll: true });

    const video = videoRef.current;
    let stallTimer = 0;
    let holdTimer = 0;

    const showFallback = () => {
      if (finishing.current) return;
      setFallback(true);
      holdTimer = window.setTimeout(() => finish(), FALLBACK_HOLD_MS);
    };

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") finish(true);
    };
    window.addEventListener("keydown", onKey);

    if (!video) {
      showFallback();
    } else {
      stallTimer = window.setTimeout(() => {
        if (video.readyState < 2) showFallback();
      }, STALL_TIMEOUT_MS);
      const onPlaying = () => window.clearTimeout(stallTimer);
      const onEnded = () => {
        holdTimer = window.setTimeout(() => finish(), END_HOLD_MS);
      };
      const onError = () => {
        window.clearTimeout(stallTimer);
        showFallback();
      };
      video.addEventListener("playing", onPlaying);
      video.addEventListener("ended", onEnded);
      video.addEventListener("error", onError);
      video.play().catch(onError);

      return () => {
        window.removeEventListener("keydown", onKey);
        video.removeEventListener("playing", onPlaying);
        video.removeEventListener("ended", onEnded);
        video.removeEventListener("error", onError);
        window.clearTimeout(stallTimer);
        window.clearTimeout(holdTimer);
      };
    }

    return () => {
      window.removeEventListener("keydown", onKey);
      window.clearTimeout(stallTimer);
      window.clearTimeout(holdTimer);
    };
  }, [finish]);

  return (
    <div
      className="intro-overlay fixed inset-0 z-50 items-center justify-center bg-[var(--intro-bg)]"
      role="dialog"
      aria-modal="true"
      aria-label={t.label}
      data-testid="intro-overlay"
    >
      {fallback ? (
        // eslint-disable-next-line @next/next/no-img-element -- static brand mark, no optimisation needed
        <img
          src="/brand/mark-on-dark.png"
          alt="ChakraView"
          className="h-40 w-auto"
          data-testid="intro-fallback"
        />
      ) : (
        // Wide screens get the original 1080p (2 MB); everything else the 720p encodes
        // (WebM ~270 KB, MP4 ~330 KB). Browsers pick the first <source> they can play.
        <video
          ref={videoRef}
          className="h-full w-full object-contain"
          muted
          playsInline
          preload="auto"
          disablePictureInPicture
          aria-hidden="true"
          tabIndex={-1}
          data-testid="intro-video"
        >
          <source src="/brand/intro.mp4" type="video/mp4" media="(min-width: 1280px)" />
          <source src="/brand/intro-720.webm" type="video/webm" />
          <source src="/brand/intro-720.mp4" type="video/mp4" />
        </video>
      )}
      <button
        ref={skipRef}
        type="button"
        onClick={() => finish(true)}
        className="absolute right-4 bottom-4 rounded-[var(--radius-control)] border border-white/30 bg-black/40 px-4 py-2 text-sm font-medium text-white backdrop-blur-sm transition-colors hover:bg-black/60 sm:right-8 sm:bottom-8"
      >
        {t.skip}
      </button>
    </div>
  );
}
