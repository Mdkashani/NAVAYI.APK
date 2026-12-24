import { afterEach, describe, expect, it, vi } from "vitest";

import { createRequestExecutor, BackendError } from "../lib/backend/transport";
import { errorReporter } from "../lib/observability/error-reporter";
import { performanceMonitor } from "../lib/observability/performance-monitor";
import { createSupabaseAuthHeaders, resolveBearerToken } from "../lib/backend/bearer-token";
import { extractAuthenticatedUserToken, isAllowedSupabaseApiKey } from "../supabase/functions/navayi-content-api/bearer-token";

afterEach(() => { vi.restoreAllMocks(); errorReporter.clear(); performanceMonitor.clear(); });

describe("bearer token precedence", () => {
  it("prefers an explicit request token, then the active user session, then the public fallback", () => {
    expect(resolveBearerToken("explicit", "session", "anon")).toBe("explicit");
    expect(resolveBearerToken(undefined, "session", "anon")).toBe("session");
    expect(resolveBearerToken(undefined, undefined, "anon")).toBe("anon");
    expect(resolveBearerToken("  ", " session ", "anon")).toBe("session");
  });

  it("forwards only a real authenticated-user JWT, never a publishable or legacy anon key", () => {
    const makeToken = (claims: Record<string, unknown>) =>
      `header.${btoa(JSON.stringify(claims))}.signature`;
    const userToken = makeToken({ role: "authenticated", sub: "user-123" });
    const anonToken = makeToken({ role: "anon" });

    expect(extractAuthenticatedUserToken(`Bearer   ${userToken}  `)).toBe(userToken);
    expect(extractAuthenticatedUserToken("Bearer sb_publishable_example")).toBeNull();
    expect(extractAuthenticatedUserToken(`Bearer ${anonToken}`)).toBeNull();
    expect(extractAuthenticatedUserToken("Bearer not-a-jwt")).toBeNull();
  });
});

describe("Supabase Edge Function request headers", () => {
  it("sends the publishable key only as apikey and only a user JWT as Authorization", () => {
    expect(createSupabaseAuthHeaders("sb_publishable_public")).toEqual({
      apikey: "sb_publishable_public",
    });
    expect(createSupabaseAuthHeaders("sb_publishable_public", " user-jwt ")).toEqual({
      apikey: "sb_publishable_public",
      Authorization: "Bearer user-jwt",
    });
  });
});

describe("Supabase Edge Function API-key validation", () => {
  it("accepts only configured project API keys and rejects missing or unknown keys", () => {
    const allowed = ["sb_publishable_public", "legacy-anon-jwt"];
    expect(isAllowedSupabaseApiKey("sb_publishable_public", allowed)).toBe(true);
    expect(isAllowedSupabaseApiKey("legacy-anon-jwt", allowed)).toBe(true);
    expect(isAllowedSupabaseApiKey("sb_publishable_wrong", allowed)).toBe(false);
    expect(isAllowedSupabaseApiKey(null, allowed)).toBe(false);
  });
});

describe("shared backend transport contract", () => {
  it("normalizes offline/network failures", async () => {
    const fetcher = vi.fn().mockRejectedValue(new TypeError("Network request failed"));
    const request = createRequestExecutor({ fetcher, timeoutMs: 50, retries: 0 });
    await expect(request("https://api.example.test/items")).rejects.toMatchObject({
      code: "OFFLINE",
      retryable: true,
    });
    expect(errorReporter.getRecent()).toMatchObject([{ source: "backend", code: "BACKEND_OFFLINE", occurrences: 1 }]);
    expect(performanceMonitor.getSummary("backend")).toMatchObject({ samples: 1, failures: 1 });
  });

  it("times out and reports a normalized timeout error", async () => {
    const fetcher = vi.fn((_url: RequestInfo | URL, init?: RequestInit) =>
      new Promise<Response>((_resolve, reject) => {
        init?.signal?.addEventListener("abort", () => reject(new DOMException("Aborted", "AbortError")));
      }),
    );
    const request = createRequestExecutor({ fetcher, timeoutMs: 5, retries: 0 });
    await expect(request("https://api.example.test/items")).rejects.toBeInstanceOf(BackendError);
    await expect(request("https://api.example.test/items")).rejects.toMatchObject({ code: "TIMEOUT" });
  });

  it("retries transient server failures and succeeds", async () => {
    const fetcher = vi.fn()
      .mockResolvedValueOnce(new Response("busy", { status: 503 }))
      .mockResolvedValueOnce(new Response(JSON.stringify({ ok: true }), { status: 200 }));
    const request = createRequestExecutor({ fetcher, timeoutMs: 100, retries: 1, retryDelayMs: 0 });
    await expect(request<{ ok: boolean }>("https://api.example.test/items")).resolves.toEqual({ ok: true });
    expect(fetcher).toHaveBeenCalledTimes(2);
  });

  it("does not retry authentication failures and maps expired sessions", async () => {
    const fetcher = vi.fn().mockResolvedValue(new Response("expired", { status: 401 }));
    const request = createRequestExecutor({ fetcher, timeoutMs: 100, retries: 2, retryDelayMs: 0 });
    await expect(request("https://api.example.test/items")).rejects.toMatchObject({
      code: "SESSION_EXPIRED",
      retryable: false,
    });
    expect(fetcher).toHaveBeenCalledTimes(1);
  });

  it("maps forbidden responses to an explicit unauthorized error", async () => {
    const fetcher = vi.fn().mockResolvedValue(new Response("forbidden", { status: 403 }));
    const request = createRequestExecutor({ fetcher, timeoutMs: 100, retries: 2, retryDelayMs: 0 });
    await expect(request("https://api.example.test/private")).rejects.toMatchObject({
      code: "UNAUTHORIZED",
      status: 403,
      retryable: false,
    });
    expect(fetcher).toHaveBeenCalledTimes(1);
  });

  it("does not retry non-transient client errors", async () => {
    const fetcher = vi.fn().mockResolvedValue(new Response("bad request", { status: 400 }));
    const request = createRequestExecutor({ fetcher, timeoutMs: 100, retries: 2, retryDelayMs: 0 });
    await expect(request("https://api.example.test/items")).rejects.toMatchObject({ code: "REQUEST_FAILED" });
    expect(fetcher).toHaveBeenCalledTimes(1);
  });

  it("does not retry non-idempotent mutations after a transient server failure", async () => {
    const fetcher = vi.fn().mockResolvedValue(new Response("busy", { status: 503 }));
    const request = createRequestExecutor({ fetcher, timeoutMs: 100, retries: 2, retryDelayMs: 0 });
    await expect(
      request("https://api.example.test/items", {
        method: "POST",
        body: JSON.stringify({ name: "once" }),
      }),
    ).rejects.toMatchObject({ code: "REQUEST_FAILED", status: 503 });
    expect(fetcher).toHaveBeenCalledTimes(1);
  });

  it("preserves caller cancellation and never retries an aborted request", async () => {
    const fetcher = vi.fn((_url: RequestInfo | URL, init?: RequestInit) =>
      new Promise<Response>((_resolve, reject) => {
        init?.signal?.addEventListener("abort", () => reject(new DOMException("Aborted", "AbortError")));
      }),
    );
    const request = createRequestExecutor({ fetcher, timeoutMs: 1_000, retries: 2, retryDelayMs: 0 });
    const controller = new AbortController();
    const pending = request("https://api.example.test/items", { signal: controller.signal });
    controller.abort();
    await expect(pending).rejects.toMatchObject({ code: "ABORTED", retryable: false });
    expect(fetcher).toHaveBeenCalledTimes(1);
  });
});
