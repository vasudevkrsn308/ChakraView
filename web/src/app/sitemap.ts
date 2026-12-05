import type { MetadataRoute } from "next";
import { GUIDES } from "@/content/guides";
import { LESSONS } from "@/content/lessons";
import { siteUrl } from "@/lib/site";

/** Public pages only. Account pages are noindex and left out (robots.ts). */
const PAGES: { path: string; priority: number; changeFrequency: "weekly" | "monthly" | "yearly" }[] = [
  { path: "/", priority: 1, changeFrequency: "weekly" },
  { path: "/check", priority: 0.9, changeFrequency: "monthly" },
  { path: "/help", priority: 0.9, changeFrequency: "monthly" },
  { path: "/alerts", priority: 0.8, changeFrequency: "weekly" },
  { path: "/checkup", priority: 0.8, changeFrequency: "monthly" },
  { path: "/tools", priority: 0.7, changeFrequency: "monthly" },
  { path: "/tools/password", priority: 0.7, changeFrequency: "monthly" },
  { path: "/complaint", priority: 0.7, changeFrequency: "monthly" },
  { path: "/guides", priority: 0.7, changeFrequency: "monthly" },
  { path: "/learn", priority: 0.7, changeFrequency: "monthly" },
  { path: "/learn/practice", priority: 0.6, changeFrequency: "monthly" },
  { path: "/about", priority: 0.4, changeFrequency: "yearly" },
  { path: "/privacy", priority: 0.2, changeFrequency: "yearly" },
  { path: "/terms", priority: 0.2, changeFrequency: "yearly" },
];

export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteUrl();
  return [
    ...PAGES.map((p) => ({ url: `${base}${p.path}`, priority: p.priority, changeFrequency: p.changeFrequency })),
    ...GUIDES.map((g) => ({ url: `${base}/guides/${g.slug}`, priority: 0.6, changeFrequency: "monthly" as const })),
    ...LESSONS.map((l) => ({ url: `${base}/learn/${l.slug}`, priority: 0.6, changeFrequency: "monthly" as const })),
  ];
}
