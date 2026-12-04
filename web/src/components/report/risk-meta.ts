import {
  CircleAlert, CircleHelp, Info, OctagonAlert, ShieldCheck, TriangleAlert, type LucideIcon,
} from "lucide-react"; // prettier-ignore
import type { Classification, SourceType } from "@/lib/api/assessment";

/** DESIGN.md §4.3: risk is always label + icon + colour, never colour alone. Never "safe". */
export const RISK: Record<
  Classification,
  { label: string; icon: LucideIcon; color: string; band: string }
> = {
  critical: {
    label: "Critical risk",
    icon: OctagonAlert,
    color: "var(--risk-critical)",
    band: "repeating-linear-gradient(135deg, var(--risk-critical) 0 6px, transparent 6px 10px)",
  },
  high: { label: "High risk", icon: TriangleAlert, color: "var(--risk-high)", band: "var(--risk-high)" },
  medium: {
    label: "Medium risk",
    icon: CircleAlert,
    color: "var(--risk-medium)",
    band: "repeating-linear-gradient(180deg, var(--risk-medium) 0 10px, transparent 10px 14px)",
  },
  low: {
    label: "Low risk",
    icon: Info,
    color: "var(--risk-low)",
    band: "repeating-linear-gradient(180deg, var(--risk-low) 0 3px, transparent 3px 7px)",
  },
  no_known_threat: {
    label: "No known threat detected",
    icon: ShieldCheck,
    color: "var(--risk-none)",
    band: "transparent",
  },
  unable_to_verify: {
    label: "Unable to verify",
    icon: CircleHelp,
    color: "var(--risk-unknown)",
    band: "transparent",
  },
};

export const SOURCE_LABEL: Record<SourceType, string> = {
  provider: "Provider",
  deterministic: "Technical check",
  heuristic: "Pattern",
  ai_inference: "AI interpretation",
  user_provided: "You said",
};

export function formatTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}
