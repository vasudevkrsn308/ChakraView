"use client";

import { BookOpen, FileText, GraduationCap, History, Search, type LucideIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { useLang, useLocalePath } from "@/components/i18n/lang-context";
import { useDict } from "@/components/i18n/use-dict";
import { Dialog } from "@/components/ui/dialog";
import { searchFor } from "@/content/search";
import { localePath } from "@/i18n/config";
import { apiGet } from "@/lib/api/client";
import { cn } from "@/lib/cn";

export type SearchPage = { label: string; href: string; icon: LucideIcon };
type Hit = { group: string; label: string; sub?: string; href: string; icon: LucideIcon };
type IndexItem = { kind: "guide" | "lesson"; title: string; text: string; href: string };
type Scan = { id: string; subject_label: string; input_kind: string; report_id: string | null };
type Report = { id: string; title: string };

/**
 * Global search (Ctrl/⌘+K): pages and tools, the user's own checks and saved reports, and the
 * safety guides and lessons in the page language. Arrow keys move, Enter opens.
 */
export function GlobalSearch({ pages }: { pages: SearchPage[] }) {
  const lang = useLang();
  const lp = useLocalePath();
  const s = searchFor(lang);
  const t = useDict().app;
  const kinds = useDict().dashboard.kinds as Record<string, string>;
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [sel, setSel] = useState(0);
  const [index, setIndex] = useState<IndexItem[] | null>(null);
  const [mine, setMine] = useState<{ scans: Scan[]; reports: Report[] } | null>(null);
  const list = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // Load the searchable records the first time the palette opens.
  useEffect(() => {
    if (!open) return;
    const ac = new AbortController();
    if (!index)
      fetch(localePath(lang, "/search-index"), { signal: ac.signal })
        .then((r) => r.json() as Promise<IndexItem[]>)
        .then(setIndex)
        .catch(() => undefined);
    if (!mine)
      Promise.all([apiGet<Scan[]>("/scans?limit=100", ac.signal), apiGet<Report[]>("/reports", ac.signal)])
        .then(([scans, reports]) => setMine({ scans, reports }))
        .catch(() => undefined);
    return () => ac.abort();
  }, [open, index, mine, lang]);

  const hits = useMemo<Hit[]>(() => {
    const n = q.trim().toLowerCase();
    const has = (...xs: (string | undefined)[]) => !n || xs.some((x) => x?.toLowerCase().includes(n));
    const out: Hit[] = pages.filter((p) => has(p.label)).map((p) => ({ group: s.pages, label: p.label, href: p.href, icon: p.icon }));
    if (n) {
      for (const r of mine?.reports ?? []) if (has(r.title)) out.push({ group: s.reports, label: r.title, href: `/dashboard/report?id=${r.id}`, icon: FileText });
      for (const c of mine?.scans ?? [])
        if (has(c.subject_label, kinds[c.input_kind]))
          out.push({ group: s.checks, label: c.subject_label, sub: kinds[c.input_kind], href: c.report_id ? `/dashboard/report?id=${c.report_id}` : "/dashboard/history", icon: History });
      for (const i of index ?? [])
        if (has(i.title, i.text)) out.push({ group: i.kind === "guide" ? s.guides : s.lessons, label: i.title, sub: i.text, href: i.href, icon: i.kind === "guide" ? BookOpen : GraduationCap });
    }
    return out.slice(0, 40);
  }, [q, pages, mine, index, s, kinds]);

  useEffect(() => {
    list.current?.querySelector<HTMLElement>(`[data-i="${sel}"]`)?.scrollIntoView({ block: "nearest" });
  }, [sel]);

  const go = (href: string) => {
    setOpen(false);
    setQ("");
    router.push(lp(href));
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(o) => {
        setOpen(o);
        if (!o) setQ("");
      }}
      title={t.search}
      trigger={
        <button
          type="button"
          className="inline-flex h-10 w-full max-w-xs items-center gap-2 rounded-[var(--radius-control)] border border-line bg-surface px-3 text-[0.9375rem] text-ink-500 transition-colors hover:border-line-strong hover:text-ink-700"
        >
          <Search aria-hidden="true" className="size-4" />
          <span className="flex-1 text-left">{t.search}</span>
          <kbd className="hidden rounded border border-line px-1.5 font-mono text-xs text-ink-500 sm:inline">{t.shortcut}</kbd>
        </button>
      }
    >
      <input
        autoFocus
        role="combobox"
        aria-expanded="true"
        aria-controls="global-search-results"
        aria-activedescendant={hits[sel] ? `gs-${sel}` : undefined}
        value={q}
        onChange={(e) => {
          setQ(e.target.value);
          setSel(0);
        }}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown") {
            e.preventDefault();
            setSel((i) => Math.min(hits.length - 1, i + 1));
          } else if (e.key === "ArrowUp") {
            e.preventDefault();
            setSel((i) => Math.max(0, i - 1));
          } else if (e.key === "Enter" && hits[sel]) {
            e.preventDefault();
            go(hits[sel].href);
          }
        }}
        aria-label={t.searchPlaceholder}
        placeholder={t.searchPlaceholder}
        className="h-11 w-full rounded-[var(--radius-control)] border border-line-strong bg-surface px-3 text-ink-900"
      />
      <p className="text-xs text-ink-500">{q && !mine ? s.loading : s.hint}</p>
      {hits.length === 0 ? (
        <p className="py-4 text-ink-500">{t.noResults}</p>
      ) : (
        <ul ref={list} id="global-search-results" role="listbox" aria-label={t.search} className="flex max-h-[50vh] flex-col gap-0.5 overflow-y-auto">
          {hits.map((h, i) => {
            const header = i === 0 || hits[i - 1]?.group !== h.group ? h.group : null;
            const Icon = h.icon;
            return (
              <li key={`${h.href}-${i}`} role="presentation">
                {header && <p className="px-3 pt-3 pb-1 text-xs font-medium text-ink-500">{header}</p>}
                <div
                  id={`gs-${i}`}
                  data-i={i}
                  role="option"
                  aria-selected={i === sel}
                  onMouseEnter={() => setSel(i)}
                  onClick={() => go(h.href)}
                  className={cn("flex cursor-pointer items-center gap-3 rounded-[var(--radius-control)] px-3 py-2 text-left text-ink-900", i === sel && "bg-paper-sunken")}
                >
                  <Icon aria-hidden="true" className="size-4 shrink-0 text-ink-500" />
                  <span className="flex min-w-0 flex-col">
                    <span className="truncate">{h.label}</span>
                    {h.sub && <span className="truncate text-xs text-ink-500">{h.sub}</span>}
                  </span>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </Dialog>
  );
}
