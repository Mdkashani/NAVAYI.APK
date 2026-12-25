import type { RequestHandler } from "express";

export function createSecurityHeadersMiddleware(isProduction: boolean): RequestHandler {
  return (_req, res, next) => {
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("X-Frame-Options", "DENY");
    res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
    if (isProduction) {
      // The production ingress must redirect HTTP to HTTPS before this header is relied upon.
      res.setHeader("Strict-Transport-Security", "max-age=31536000");
    }
    next();
  };
}
