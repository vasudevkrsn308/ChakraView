"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { Skeleton } from "@/components/ui/states";
import { useAuth } from "./session";

/** Cosmetic guard for private pages; the API enforces access on every request. */
export function RequireAuth({ children }: { children: ReactNode }) {
  const auth = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  useEffect(() => {
    // A deliberate sign-out navigates elsewhere itself; only bounce unexpected sign-outs to login.
    if (auth.status === "signed_out" && !auth.intentional) {
      const here = pathname + (typeof window !== "undefined" ? window.location.search : "");
      router.replace(`/login?next=${encodeURIComponent(here)}`);
    }
  }, [auth.status, auth.intentional, pathname, router]);
  if (auth.status !== "signed_in") {
    return (
      <div className="flex flex-col gap-4" role="status" aria-label="Loading your account">
        <Skeleton className="h-10 w-2/3" />
        <Skeleton className="h-40 w-full" />
      </div>
    );
  }
  return <>{children}</>;
}
