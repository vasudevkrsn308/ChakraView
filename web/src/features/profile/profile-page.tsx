"use client";

import { ArrowRight } from "lucide-react";
import Link from "@/components/i18n/link";
import { useLang } from "@/components/i18n/lang-context";
import { useToast } from "@/components/ui/toast";
import { profileFor } from "@/content/profile";
import { ProfileName } from "@/features/dashboard/profile-name";
import { cn } from "@/lib/cn";
import { AVATAR_IDS, Avatar, AvatarArt, useProfile } from "./avatars";

/** Profile page: avatar (built-in only), display name, account facts, link to settings. */
export function ProfilePage() {
  const lang = useLang();
  const t = profileFor(lang);
  const toast = useToast();
  const [profile, setProfile] = useProfile();

  const choose = (avatar: string | null) => {
    setProfile({ avatar });
    toast({ kind: "success", title: t.saved });
  };

  const current = profile?.avatar ?? null;
  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col items-start gap-5 sm:flex-row sm:items-center">
        <Avatar avatar={current} name={profile?.display_name || "ChakraView"} className="size-24 text-2xl" />
        <div className="flex min-w-0 flex-col gap-1">
          <h1 tabIndex={-1} className="text-3xl font-medium text-ink-900 outline-none">
            {profile?.display_name || t.title}
          </h1>
          <p className="text-sm text-ink-500">{t.onDevice}</p>
        </div>
      </div>

      <section aria-labelledby="avatar-h" className="flex flex-col gap-4 rounded-[var(--radius-card)] border border-line bg-surface p-6">
        <div className="flex flex-col gap-1">
          <h2 id="avatar-h" className="text-xl font-medium text-ink-900">{t.choose}</h2>
          <p className="text-sm text-ink-700">{t.chooseHint}</p>
        </div>
        <div role="radiogroup" aria-labelledby="avatar-h" className="grid grid-cols-4 gap-3 sm:grid-cols-6 lg:grid-cols-12">
          {AVATAR_IDS.map((id, i) => {
            const on = current === id;
            return (
              <button
                key={id}
                type="button"
                role="radio"
                aria-checked={on}
                aria-label={t.avatarN(i + 1)}
                onClick={() => choose(id)}
                className={cn(
                  "aspect-square overflow-hidden rounded-2xl ring-offset-2 ring-offset-[var(--surface)] transition-transform hover:scale-105 active:scale-95",
                  on ? "ring-2 ring-ink-900" : "ring-1 ring-line",
                )}
              >
                <AvatarArt id={id} />
              </button>
            );
          })}
        </div>
        {current && (
          <button type="button" onClick={() => choose(null)} className="self-start text-sm text-ink-700 underline underline-offset-2">
            {t.initials}
          </button>
        )}
      </section>

      <section aria-label={t.title} className="rounded-[var(--radius-card)] border border-line bg-surface p-6">
        <ProfileName />
      </section>

      <Link href="/settings" className="flex items-center justify-between gap-3 rounded-[var(--radius-card)] border border-line bg-surface p-5 font-medium text-ink-900 hover:border-ink-700">
        {t.settings}
        <ArrowRight aria-hidden="true" className="size-4 text-ink-500" />
      </Link>
    </div>
  );
}
