import { createHash, randomBytes, scrypt as scryptCallback, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import type { Request, Response, RequestHandler } from "express";
import { and, eq, gt } from "drizzle-orm";
import { authSessionsTable, db, usersTable } from "@workspace/db";

const scrypt = promisify(scryptCallback);
export const SESSION_COOKIE = "bbf_session";
export const SESSION_LIFETIME_MS = 30 * 24 * 60 * 60 * 1000;

declare global {
  namespace Express {
    interface Request {
      authenticatedUser?: { id: string; email: string; emailVerified: boolean; verificationRequired: boolean };
      sessionDigest?: string;
    }
  }
}

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export async function hashMemberCode(code: string): Promise<{ salt: string; hash: string }> {
  const salt = randomBytes(16).toString("base64url");
  const derived = (await scrypt(code, Buffer.from(salt, "base64url"), 64)) as Buffer;
  return { salt, hash: derived.toString("base64url") };
}

export async function verifyMemberCode(
  code: string,
  salt: string,
  expectedHash: string,
): Promise<boolean> {
  const actual = (await scrypt(code, Buffer.from(salt, "base64url"), 64)) as Buffer;
  const expected = Buffer.from(expectedHash, "base64url");
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}

export function createMemberCode(): string {
  // 128 random bits; base64url yields a compact, reusable code with no padding.
  return randomBytes(16).toString("base64url");
}

export function digestSessionToken(token: string): string {
  return createHash("sha256").update(token, "utf8").digest("hex");
}

export async function createSession(userId: string): Promise<{ token: string; digest: string }> {
  const token = randomBytes(32).toString("base64url");
  const digest = digestSessionToken(token);
  await db.insert(authSessionsTable).values({
    userId,
    tokenDigest: digest,
    expiresAt: new Date(Date.now() + SESSION_LIFETIME_MS),
  });
  return { token, digest };
}

export function setSessionCookie(res: Response, req: Request, token: string): void {
  const secure = process.env.NODE_ENV === "production" || req.secure;
  res.cookie(SESSION_COOKIE, token, {
    httpOnly: true,
    secure,
    sameSite: "strict",
    path: "/api",
    maxAge: SESSION_LIFETIME_MS,
  });
}

export function clearSessionCookie(res: Response, req: Request): void {
  res.clearCookie(SESSION_COOKIE, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production" || req.secure,
    sameSite: "strict",
    path: "/api",
  });
}

export function readSessionToken(req: Request): string | undefined {
  const cookieHeader = req.get("cookie");
  if (!cookieHeader) return undefined;
  const item = cookieHeader
    .split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${SESSION_COOKIE}=`));
  return item?.slice(SESSION_COOKIE.length + 1);
}

export const requireMember: RequestHandler = async (req, res, next) => {
  try {
    const token = readSessionToken(req);
    if (!token || !/^[A-Za-z0-9_-]{40,60}$/.test(token)) {
      res.status(401).json({ error: "Not authenticated" });
      return;
    }
    const digest = digestSessionToken(token);
    const [record] = await db
      .select({ id: usersTable.id, email: usersTable.email, emailVerifiedAt: usersTable.emailVerifiedAt, verificationRequired: usersTable.verificationRequired, digest: authSessionsTable.tokenDigest })
      .from(authSessionsTable)
      .innerJoin(usersTable, eq(usersTable.id, authSessionsTable.userId))
      .where(and(eq(authSessionsTable.tokenDigest, digest), gt(authSessionsTable.expiresAt, new Date())))
      .limit(1);
    if (!record) {
      res.status(401).json({ error: "Not authenticated" });
      return;
    }
    req.authenticatedUser = { id: record.id, email: record.email, emailVerified: !!record.emailVerifiedAt, verificationRequired: record.verificationRequired };
    req.sessionDigest = record.digest;
    next();
  } catch (error) {
    next(error);
  }
};

export const requireVerifiedMember: RequestHandler = (req, res, next) => {
  if (req.authenticatedUser?.verificationRequired && !req.authenticatedUser.emailVerified) {
    res.status(403).json({ error: "Verify your email before using your workout account." });
    return;
  }
  next();
};

export const requireMemberIdentity: RequestHandler = (req, res, next) => {
  if (req.get("x-bbf-member-id") !== req.authenticatedUser?.id) {
    res.status(409).json({
      error: "Account changed in another tab. Reload to continue.",
      code: "ACCOUNT_CHANGED",
    });
    return;
  }
  next();
};