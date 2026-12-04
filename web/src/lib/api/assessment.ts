/**
 * Assessment schema shared by every analysis engine (API.md §2).
 * Hand-written for now; replace with types generated from the API's OpenAPI schema
 * once the analysis endpoints exist (AGENTS.md §4).
 */
export type Classification =
  | "critical"
  | "high"
  | "medium"
  | "low"
  | "no_known_threat"
  | "unable_to_verify";

export type SourceType = "provider" | "deterministic" | "heuristic" | "ai_inference" | "user_provided";

export type ProviderStatus =
  | "match"
  | "no_match"
  | "error"
  | "timeout"
  | "not_configured"
  | "skipped_cached";

export interface Indicator {
  code: string;
  title: string;
  explanation: string;
  severity: "info" | "low" | "medium" | "high" | "critical";
  source_type: SourceType;
}

export interface Evidence {
  source_type: SourceType;
  source_name: string;
  finding: string;
  detail?: string;
  observed_at: string;
}

export interface ProviderResult {
  name: string;
  status: ProviderStatus;
  category?: string;
  checked_at?: string;
  cache_age_s?: number;
}

export interface Recommendation {
  priority: 1 | 2 | 3;
  text: string;
  link?: string;
}

export interface OfficialResource {
  code: string;
  name: string;
  value: string;
  verified_on: string;
}

export interface Assessment {
  id: string;
  input_kind: "url" | "message" | "screenshot" | "qr" | "call";
  context: string;
  subject: { display: string; normalized?: string; registrable_domain?: string };
  classification: Classification;
  summary: string;
  confidence: { level: "low" | "medium" | "high"; reasons: string[] };
  indicators: Indicator[];
  evidence: Evidence[];
  providers: ProviderResult[];
  recommendations: Recommendation[];
  limitations: string[];
  official_resources: OfficialResource[];
  demo: boolean;
  engine_version: string;
  prompt_version?: string;
  analyzed_at: string;
}
