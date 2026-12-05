import { isLang, type Lang } from "@/i18n/config";
import { getDict } from "@/i18n/dict";
/** Minimal typed client for the same-origin API (/api/v1, proxied to FastAPI). */

export type ApiFieldIssue = { field: string; issue: string };

export class ApiError extends Error {
  constructor(
    public readonly code: string,
    message: string,
    public readonly status: number,
    public readonly requestId?: string,
    public readonly fields?: ApiFieldIssue[],
    public readonly retryAfterS?: number,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

type ErrorBody = {
  error?: { code?: string; message?: string; request_id?: string; fields?: ApiFieldIssue[] };
};

const CSRF_COOKIE = "cv_csrf";
let csrfPromise: Promise<string> | null = null;

function readCookie(name: string): string | null {
  const match = document.cookie.split("; ").find((c) => c.startsWith(`${name}=`));
  return match ? decodeURIComponent(match.slice(name.length + 1)) : null;
}

/** Double-submit CSRF token (ARCHITECTURE.md §5): cookie set by the API, echoed in a header. */
async function csrfToken(): Promise<string> {
  const existing = readCookie(CSRF_COOKIE);
  if (existing) return existing;
  csrfPromise ??= fetch("/api/v1/auth/csrf", { credentials: "same-origin" })
    .then((r) => r.json() as Promise<{ data: { token: string } }>)
    .then((j) => j.data.token)
    .finally(() => {
      csrfPromise = null;
    });
  return csrfPromise;
}

/** The page language, from <html lang> (e.g. "hi-IN" -> "hi"). */
function pageLang(): Lang {
  const code = typeof document !== "undefined" ? document.documentElement.lang.split("-")[0] : "en";
  return isLang(code) ? code : "en";
}

export async function apiRequest<T>(
  method: "GET" | "POST" | "PUT" | "PATCH" | "DELETE",
  path: string,
  body?: unknown,
  signal?: AbortSignal,
): Promise<T> {
  const lang = pageLang();
  const t = getDict(lang).api;
  // The API writes findings and error messages in this language (falls back to English).
  const headers: Record<string, string> = { "Accept-Language": lang };
  if (body !== undefined) headers["Content-Type"] = "application/json";
  let res: Response;
  try {
    if (method !== "GET") headers["X-CSRF-Token"] = await csrfToken();
    res = await fetch(`/api/v1${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      credentials: "same-origin",
      signal,
    });
  } catch (e) {
    if (e instanceof DOMException && e.name === "AbortError") throw e;
    throw new ApiError("NETWORK", t.network, 0);
  }

  if (res.status === 204) return undefined as T;

  let json: unknown = null;
  try {
    json = await res.json();
  } catch {
    /* non-JSON (e.g. proxy error page) handled below */
  }

  if (!res.ok) {
    const err = (json as ErrorBody | null)?.error;
    const retry = Number(res.headers.get("Retry-After") ?? "");
    if (!err) {
      throw new ApiError(
        res.status >= 500 ? "UNAVAILABLE" : "INTERNAL",
        t.unavailable,
        res.status,
      );
    }
    throw new ApiError(
      err.code ?? "INTERNAL",
      err.message ?? t.generic,
      res.status,
      err.request_id,
      err.fields,
      Number.isFinite(retry) && retry > 0 ? retry : undefined,
    );
  }
  return (json as { data: T }).data;
}

export const apiGet = <T>(path: string, signal?: AbortSignal) => apiRequest<T>("GET", path, undefined, signal);
export const apiPost = <T>(path: string, body: unknown, signal?: AbortSignal) =>
  apiRequest<T>("POST", path, body, signal);
