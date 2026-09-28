import type { RequestHandler } from "express";

export const sameOriginJsonWrites: RequestHandler = (req, res, next) => {
  if (!["POST", "PUT", "PATCH", "DELETE"].includes(req.method)) {
    next();
    return;
  }

  const contentType = req.get("content-type")?.split(";")[0]?.trim().toLowerCase();
  const originHeader = req.get("origin");
  const hasBody = req.get("content-length") !== undefined || req.get("transfer-encoding") !== undefined;
  if ((hasBody && contentType !== "application/json") || (contentType && contentType !== "application/json") || !originHeader) {
    res.status(403).json({ error: "Same-origin JSON request required" });
    return;
  }

  let origin: URL;
  try {
    origin = new URL(originHeader);
  } catch {
    res.status(403).json({ error: "Invalid request origin" });
    return;
  }
  const forwardedProtocol = req.get("x-forwarded-proto")?.split(",")[0]?.trim();
  const protocol = forwardedProtocol || req.protocol;
  if (origin.host !== req.get("host") || origin.protocol !== `${protocol}:`) {
    res.status(403).json({ error: "Cross-origin request denied" });
    return;
  }

  next();
};

type RateWindow = { count: number; expiresAt: number };
const windows = new Map<string, RateWindow>();
const MAX_TRACKED_KEYS = 5_000;

export function boundedRateLimit(
  scope: string,
  limit: number,
  windowMs: number,
): RequestHandler {
  return (req, res, next) => {
    const now = Date.now();
    const key = `${scope}:${req.ip ?? req.socket.remoteAddress ?? "unknown"}`;
    let current = windows.get(key);
    if (!current || current.expiresAt <= now) {
      if (windows.size >= MAX_TRACKED_KEYS) {
        for (const [existingKey, value] of windows) {
          if (value.expiresAt <= now || windows.size >= MAX_TRACKED_KEYS) {
            windows.delete(existingKey);
          }
        }
      }
      current = { count: 0, expiresAt: now + windowMs };
      windows.set(key, current);
    }
    current.count += 1;
    if (current.count > limit) {
      res.setHeader("Retry-After", String(Math.max(1, Math.ceil((current.expiresAt - now) / 1000))));
      res.status(429).json({ error: "Too many requests" });
      return;
    }
    next();
  };
}