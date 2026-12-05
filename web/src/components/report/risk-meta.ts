import {
  CircleAlert, CircleHelp, Info, OctagonAlert, ShieldCheck, TriangleAlert, type LucideIcon,
} from "lucide-react"; // prettier-ignore
import type { Classification } from "@/lib/api/assessment";

/** DESIGN.md §4.3: risk is always label + icon + colour, never colour alone. Never "safe".
 * Labels are in the dictionaries (report.risk). */
export const RISK: Record<
  Classification,
  { icon: LucideIcon; color: string; band: string }
> = {
  critical: {
    icon: OctagonAlert,
    color: "var(--risk-critical)",
    band: "repeating-linear-gradient(135deg, var(--risk-critical) 0 6px, transparent 6px 10px)",
  },
  high: { icon: TriangleAlert, color: "var(--risk-high)", band: "var(--risk-high)" },
  medium: {
    icon: CircleAlert,
    color: "var(--risk-medium)",
    band: "repeating-linear-gradient(180deg, var(--risk-medium) 0 10px, transparent 10px 14px)",
  },
  low: {
    icon: Info,
    color: "var(--risk-low)",
    band: "repeating-linear-gradient(180deg, var(--risk-low) 0 3px, transparent 3px 7px)",
  },
  no_known_threat: {
    icon: ShieldCheck,
    color: "var(--risk-none)",
    band: "transparent",
  },
  unable_to_verify: {
    icon: CircleHelp,
    color: "var(--risk-unknown)",
    band: "transparent",
  },
};

/** Date and time in the page's language (e.g. "en-IN", "hi-IN"). */
export function formatTime(iso: string, locale = "en-IN"): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString(locale, {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}
