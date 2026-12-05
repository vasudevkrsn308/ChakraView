"use client";

import NextLink from "next/link";
import type { ComponentProps } from "react";
import { localePath } from "@/i18n/config";
import { useLang } from "./lang-context";

/**
 * Drop-in for next/link that keeps visitors in their language: "/check" becomes "/hi/check" on
 * Hindi pages. External links, hashes and /api paths pass through unchanged.
 */
export default function Link({ href, ...rest }: ComponentProps<typeof NextLink>) {
  const lang = useLang();
  const to = typeof href === "string" ? localePath(lang, href) : href;
  return <NextLink href={to} {...rest} />;
}
