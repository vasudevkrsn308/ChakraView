"use client";

import { ErrorView } from "@/features/errors/error-view";

/** Shown when a page fails to render. Never shows the error itself (AGENTS.md §5). */
export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <ErrorView code="500" onRetry={reset} />;
}
