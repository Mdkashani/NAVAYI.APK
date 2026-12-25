import { describe, expect, it, vi } from "vitest";
import type { Request, Response } from "express";
import { createSecurityHeadersMiddleware } from "../server/_core/security-headers";

describe("API security headers", () => {
  it("sets baseline hardening headers", () => {
    const setHeader = vi.fn();
    const next = vi.fn();
    const middleware = createSecurityHeadersMiddleware(false);
    middleware({} as Request, { setHeader } as unknown as Response, next);
    expect(setHeader).toHaveBeenCalledWith("X-Content-Type-Options", "nosniff");
    expect(setHeader).toHaveBeenCalledWith("X-Frame-Options", "DENY");
    expect(setHeader).toHaveBeenCalledWith("Referrer-Policy", "strict-origin-when-cross-origin");
    expect(next).toHaveBeenCalledOnce();
  });

  it("adds HSTS only in production", () => {
    const setHeader = vi.fn();
    const next = vi.fn();
    createSecurityHeadersMiddleware(true)({} as Request, { setHeader } as unknown as Response, next);
    expect(setHeader).toHaveBeenCalledWith("Strict-Transport-Security", "max-age=31536000");
  });
});
