"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useLang } from "@/components/i18n/lang-context";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { accountExtrasFor } from "@/content/account-extras";
import { ApiError, apiGet, apiRequest } from "@/lib/api/client";

/** Display name editor (GET/PATCH /me/profile). */
export function ProfileName() {
  const t = accountExtrasFor(useLang()).profile;
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const toast = useToast();

  useEffect(() => {
    const ac = new AbortController();
    apiGet<{ display_name: string | null }>("/me/profile", ac.signal)
      .then((p) => setName(p.display_name ?? ""))
      .catch(() => undefined);
    return () => ac.abort();
  }, []);

  async function save(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      const p = await apiRequest<{ display_name: string | null }>("PATCH", "/me/profile", { display_name: name.trim() || null });
      setName(p.display_name ?? "");
      setMsg("");
      toast({ kind: "success", title: t.saved });
    } catch (err) {
      setMsg(err instanceof ApiError ? err.message : t.failed);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={save} className="flex flex-col gap-2">
      <label htmlFor="display-name" className="font-medium text-ink-900">{t.label}</label>
      <p id="display-name-hint" className="text-sm text-ink-700">{t.hint}</p>
      <div className="flex flex-wrap gap-3">
        <input
          id="display-name"
          aria-describedby="display-name-hint"
          value={name}
          maxLength={60}
          autoComplete="nickname"
          onChange={(e) => setName(e.target.value)}
          className="h-11 min-w-0 flex-1 rounded-[var(--radius-control)] border border-line-strong bg-surface px-3 text-ink-900"
        />
        <Button type="submit" disabled={busy}>{t.save}</Button>
      </div>
      <p role="status" className="text-sm text-ink-700">{msg}</p>
    </form>
  );
}
