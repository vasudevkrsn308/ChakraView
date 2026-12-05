"use client";

import { Check, Share2 } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useDict } from "@/components/i18n/use-dict";

/** Share via the phone's share sheet (e.g. WhatsApp), or copy the link on desktop. */
export function ShareButton({ title }: { title: string }) {
  const [copied, setCopied] = useState(false);
  const t = useDict().guides;
  const share = async () => {
    const url = window.location.href.split("#")[0] ?? window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title, text: `${title} (ChakraView)`, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      /* user cancelled the share sheet: nothing to do */
    }
  };
  return (
    <Button variant="secondary" onClick={share} aria-live="polite">
      {copied ? <Check aria-hidden="true" className="size-4" /> : <Share2 aria-hidden="true" className="size-4" />}
      {copied ? t.linkCopied : t.share}
    </Button>
  );
}
