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

export async function apiPost<T>(path: string, body: unknown, signal?: AbortSignal): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`/api/v1${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal,
    });
  } catch (e) {
    if (e instanceof DOMException && e.name === "AbortError") throw e;
    throw new ApiError("NETWORK", "We couldn't reach ChakraView. Check your internet connection and try again.", 0);
  }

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
        "Our checking service isn't responding right now. Please try again in a minute.",
        res.status,
      );
    }
    throw new ApiError(
      err.code ?? "INTERNAL",
      err.message ?? "Something went wrong. Please try again.",
      res.status,
      err.request_id,
      err.fields,
      Number.isFinite(retry) && retry > 0 ? retry : undefined,
    );
  }
  return (json as { data: T }).data;
}
