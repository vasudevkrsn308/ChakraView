"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useDict } from "@/components/i18n/use-dict";
import { INTRO_SEEN_KEY } from "./prepaint";

const STALL_TIMEOUT_MS = 2500; // no first frame by then → static fallback
const FALLBACK_HOLD_MS = 900; // how long the static mark shows when the video can't play
const END_HOLD_MS = 300; // pause on the final frame before leaving
const LEAVE_MS = 560; // matches --dur-large
// The brand video is 10 s. With no Skip control (owner decision 2026-12-06) it plays at double speed
// so the whole intro stays within 5 s, as WCAG 2.2.2 requires for moving content that can't be paused.
const PLAYBACK_RATE = 2;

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
  const overlayRef = useRef<HTMLDivElement>(null);
  const finishing = useRef(false);
  const [fallback, setFallback] = useState(false);

  const finish = useCallback(() => {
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
      LEAVE_MS,
    );
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (root.getAttribute("data-intro") !== "play") return;

    const page = document.getElementById("page");
    page?.setAttribute("inert", "");
    overlayRef.current?.focus({ preventScroll: true });

    const video = videoRef.current;
    let stallTimer = 0;
    let holdTimer = 0;

    const showFallback = () => {
      if (finishing.current) return;
      setFallback(true);
      holdTimer = window.setTimeout(() => finish(), FALLBACK_HOLD_MS);
    };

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
      video.playbackRate = PLAYBACK_RATE;
      video.play().catch(onError);

      return () => {
        video.removeEventListener("playing", onPlaying);
        video.removeEventListener("ended", onEnded);
        video.removeEventListener("error", onError);
        window.clearTimeout(stallTimer);
        window.clearTimeout(holdTimer);
      };
    }

    return () => {
      window.clearTimeout(stallTimer);
      window.clearTimeout(holdTimer);
    };
  }, [finish]);

  return (
    <div
      ref={overlayRef}
      tabIndex={-1}
      className="intro-overlay outline-none fixed inset-0 z-50 items-center justify-center bg-[var(--intro-bg)]"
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
    </div>
  );
}
