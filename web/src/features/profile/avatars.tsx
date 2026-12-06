"use client";

import { useEffect, useState } from "react";
import { apiGet } from "@/lib/api/client";
import { cn } from "@/lib/cn";

/**
 * Built-in illustrated avatars (owner, 2026-12-06: no photo uploads). Twelve small robot faces in
 * ChakraView colours, no blue. Ids "bot-1" … "bot-12" match AVATARS in api/app/modules/me/router.py.
 * Avatar colours are illustration colours, kept here with the drawings rather than as UI tokens.
 */
const TILES = ["#7a1e1e", "#2e2e31", "#1b7a70", "#c98a1b", "#d8cfc0", "#ededee", "#a4472f", "#5b6b2a", "#5a2a4a", "#6b6b70", "#c46a6a", "#2f5d3a"];
const EYES = ["ring", "dot", "happy", "line"] as const;

export const AVATAR_IDS = TILES.map((_, i) => `bot-${i + 1}`);

function light(hex: string): boolean {
  const n = parseInt(hex.slice(1), 16);
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 150;
}

function Face({ index }: { index: number }) {
  const tile = TILES[index] ?? TILES[0];
  const eye = EYES[index % EYES.length];
  const shell = light(tile) ? "#2e2e31" : "#f4f4f2";
  const glow = "#f4f4f2";
  return (
    <svg viewBox="0 0 64 64" className="size-full" aria-hidden="true">
      <rect width="64" height="64" fill={tile} />
      <line x1="32" y1="10" x2="32" y2="16" stroke={shell} strokeWidth="2" strokeLinecap="round" />
      <circle cx="32" cy="9" r="2.6" fill="#3fd0bd" />
      <rect x="9" y="27" width="6" height="12" rx="3" fill={shell} opacity="0.85" />
      <rect x="49" y="27" width="6" height="12" rx="3" fill={shell} opacity="0.85" />
      <rect x="13" y="16" width="38" height="34" rx="15" fill={shell} />
      <rect x="17" y="22" width="30" height="20" rx="10" fill="#0b0b0c" />
      {eye === "ring" && (
        <>
          <circle cx="26" cy="31" r="3.4" fill="none" stroke={glow} strokeWidth="1.8" />
          <circle cx="38" cy="31" r="3.4" fill="none" stroke={glow} strokeWidth="1.8" />
        </>
      )}
      {eye === "dot" && (
        <>
          <circle cx="26" cy="31" r="2.6" fill={glow} />
          <circle cx="38" cy="31" r="2.6" fill={glow} />
        </>
      )}
      {eye === "happy" && (
        <>
          <path d="M22.5 32 q3.5 -4.5 7 0" fill="none" stroke={glow} strokeWidth="1.8" strokeLinecap="round" />
          <path d="M34.5 32 q3.5 -4.5 7 0" fill="none" stroke={glow} strokeWidth="1.8" strokeLinecap="round" />
        </>
      )}
      {eye === "line" && <rect x="22" y="30" width="20" height="2.6" rx="1.3" fill={glow} />}
      <path d="M28 37 q4 3 8 0" fill="none" stroke={glow} strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

function initials(name: string): string {
  const words = name.trim().split(/[\s@._-]+/).filter(Boolean);
  return (words[0]?.[0] ?? "?").toUpperCase() + (words[1]?.[0] ?? "").toUpperCase();
}

/** The user's avatar: their chosen robot, or initials until they pick one. */
export function Avatar({ avatar, name, className }: { avatar: string | null | undefined; name: string; className?: string }) {
  const index = avatar ? AVATAR_IDS.indexOf(avatar) : -1;
  return (
    <span className={cn("relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-paper-sunken font-semibold text-ink-900 ring-1 ring-line", className)}>
      {index >= 0 ? <Face index={index} /> : <span aria-hidden="true">{initials(name)}</span>}
    </span>
  );
}

/** Just the drawing, for the picker. */
export function AvatarArt({ id }: { id: string }) {
  return <Face index={Math.max(0, AVATAR_IDS.indexOf(id))} />;
}

export type Profile = { display_name: string | null; avatar: string | null };

/** Loads /me/profile once; `set` updates the local copy after a save. */
export function useProfile(enabled: boolean): [Profile | null, (p: Profile) => void] {
  const [profile, setProfile] = useState<Profile | null>(null);
  useEffect(() => {
    if (!enabled) return;
    const ac = new AbortController();
    apiGet<Profile>("/me/profile", ac.signal)
      .then(setProfile)
      .catch(() => undefined);
    const onChange = (e: Event) => setProfile((e as CustomEvent<Profile>).detail);
    window.addEventListener("cv:profile", onChange);
    return () => {
      ac.abort();
      window.removeEventListener("cv:profile", onChange);
    };
  }, [enabled]);
  const set = (p: Profile) => {
    setProfile(p);
    window.dispatchEvent(new CustomEvent<Profile>("cv:profile", { detail: p }));
  };
  return [profile, set];
}
