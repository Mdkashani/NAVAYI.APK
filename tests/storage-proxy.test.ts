import { describe, expect, it, vi } from "vitest";
import type { Express, Request, RequestHandler, Response } from "express";
import { registerStorageProxy } from "../server/_core/storageProxy";

function harness(overrides: {
  authenticate?: () => Promise<{ id: number }>;
  canAccess?: (userId: number, key: string) => Promise<boolean>;
  getSignedUrl?: (key: string) => Promise<string>;
} = {}) {
  let handler: RequestHandler | undefined;
  const app = {
    get: (_path: string, value: RequestHandler) => { handler = value; },
  } as unknown as Express;
  const authenticate = overrides.authenticate ?? vi.fn(async () => ({ id: 7 }));
  const canAccess = overrides.canAccess ?? vi.fn(async () => true);
  const getSignedUrl = overrides.getSignedUrl ?? vi.fn(async () => "https://storage.example.test/signed");
  registerStorageProxy(app, { authenticate, canAccess, getSignedUrl });
  const req = { params: { "0": "private/user-7/audio.mp3" } } as unknown as Parameters<RequestHandler>[0];
  const res = {
    status: vi.fn().mockReturnThis(),
    send: vi.fn().mockReturnThis(),
    set: vi.fn().mockReturnThis(),
    redirect: vi.fn().mockReturnThis(),
  } as unknown as Response;
  return { handler: handler!, req, res, authenticate, canAccess, getSignedUrl };
}

describe("storage proxy access control", () => {
  it("rejects unauthenticated requests before signing a storage URL", async () => {
    const h = harness({ authenticate: async () => { throw new Error("unauthenticated"); } });
    await h.handler(h.req, h.res, vi.fn());
    expect(h.res.status).toHaveBeenCalledWith(401);
    expect(h.getSignedUrl).not.toHaveBeenCalled();
  });

  it("does not disclose storage objects that are not public or owned by the caller", async () => {
    const h = harness({ canAccess: async () => false });
    await h.handler(h.req, h.res, vi.fn());
    expect(h.res.status).toHaveBeenCalledWith(404);
    expect(h.getSignedUrl).not.toHaveBeenCalled();
  });

  it("returns a no-store redirect only after authentication and ownership checks", async () => {
    const h = harness();
    await h.handler(h.req, h.res, vi.fn());
    expect(h.canAccess).toHaveBeenCalledWith(7, "private/user-7/audio.mp3");
    expect(h.getSignedUrl).toHaveBeenCalledWith("private/user-7/audio.mp3");
    expect(h.res.set).toHaveBeenCalledWith("Cache-Control", "no-store");
    expect(h.res.redirect).toHaveBeenCalledWith(307, "https://storage.example.test/signed");
  });

  it("rejects path traversal before authorization or signing", async () => {
    const h = harness();
    h.req.params["0"] = "private/../other/secret.mp3";
    await h.handler(h.req, h.res, vi.fn());
    expect(h.res.status).toHaveBeenCalledWith(400);
    expect(h.canAccess).not.toHaveBeenCalled();
    expect(h.getSignedUrl).not.toHaveBeenCalled();
  });
});
