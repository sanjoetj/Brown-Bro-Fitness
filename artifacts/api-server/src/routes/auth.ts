import { randomBytes } from "node:crypto";
import { Router, type IRouter } from "express";
import { and, eq, ne } from "drizzle-orm";
import {
  LoginBody,
  LoginResponse,
  LogoutResponse,
  RegisterBody,
  RegisterResponse,
  RotateCodeResponse,
  GetMeResponse,
} from "@workspace/api-zod";
import { authSessionsTable, db, fitnessStatesTable, usersTable } from "@workspace/db";
import { boundedRateLimit } from "../middlewares/security";
import {
  clearSessionCookie,
  createMemberCode,
  createSession,
  digestSessionToken,
  hashMemberCode,
  normalizeEmail,
  requireMember,
  requireMemberIdentity,
  setSessionCookie,
  SESSION_LIFETIME_MS,
  verifyMemberCode,
} from "../lib/auth";

const router: IRouter = Router();
const registerLimit = boundedRateLimit("register", 5, 60 * 60 * 1000);
const loginLimit = boundedRateLimit("login", 10, 15 * 60 * 1000);

router.post("/auth/register", registerLimit, async (req, res): Promise<void> => {
  const parsed = RegisterBody.safeParse(req.body);
  if (!parsed.success) {
    req.log.warn("Invalid registration request");
    res.status(400).json({ error: "Invalid request" });
    return;
  }

  const email = normalizeEmail(parsed.data.email);
  const code = createMemberCode();
  const { salt, hash } = await hashMemberCode(code);
  try {
    const created = await db.transaction(async (tx) => {
      const [user] = await tx.insert(usersTable).values({ email, codeSalt: salt, codeHash: hash }).returning({
        id: usersTable.id,
        email: usersTable.email,
      });
      await tx.insert(fitnessStatesTable).values({
        userId: user.id,
        preferences: null,
        history: [],
        session: null,
      });
      const token = randomBytes(32).toString("base64url");
      const digest = digestSessionToken(token);
      await tx.insert(authSessionsTable).values({
        userId: user.id,
        tokenDigest: digest,
        expiresAt: new Date(Date.now() + SESSION_LIFETIME_MS),
      });
      return { user, token };
    });
    setSessionCookie(res, req, created.token);
    res.status(201).json(RegisterResponse.parse({ ...created.user, code }));
  } catch (error) {
    if (typeof error === "object" && error !== null && "code" in error && error.code === "23505") {
      res.status(409).json({ error: "An account with this email already exists" });
      return;
    }
    throw error;
  }
});

router.post("/auth/login", loginLimit, async (req, res): Promise<void> => {
  const parsed = LoginBody.safeParse(req.body);
  if (!parsed.success) {
    req.log.warn("Invalid login request");
    res.status(400).json({ error: "Invalid request" });
    return;
  }

  const email = normalizeEmail(parsed.data.email);
  const [user] = await db.select().from(usersTable).where(eq(usersTable.email, email)).limit(1);
  const valid = user
    ? await verifyMemberCode(parsed.data.code, user.codeSalt, user.codeHash)
    : await verifyMemberCode(parsed.data.code, "MDEyMzQ1Njc4OWFiY2RlZg", Buffer.alloc(64).toString("base64url"));
  if (!user || !valid) {
    res.status(401).json({ error: "Invalid email or access code" });
    return;
  }

  const session = await createSession(user.id);
  setSessionCookie(res, req, session.token);
  res.json(LoginResponse.parse({ id: user.id, email: user.email }));
});

router.get("/auth/me", requireMember, (req, res): void => {
  res.json(GetMeResponse.parse(req.authenticatedUser));
});

router.post("/auth/logout", requireMember, requireMemberIdentity, async (req, res): Promise<void> => {
  await db.delete(authSessionsTable).where(eq(authSessionsTable.tokenDigest, req.sessionDigest!));
  clearSessionCookie(res, req);
  LogoutResponse.parse(undefined);
  res.status(204).end();
});

router.post("/auth/rotate-code", requireMember, requireMemberIdentity, async (req, res): Promise<void> => {
  const code = createMemberCode();
  const { salt, hash } = await hashMemberCode(code);
  const user = req.authenticatedUser!;
  await db.transaction(async (tx) => {
    await tx.update(usersTable).set({ codeSalt: salt, codeHash: hash }).where(eq(usersTable.id, user.id));
    await tx
      .delete(authSessionsTable)
      .where(and(eq(authSessionsTable.userId, user.id), ne(authSessionsTable.tokenDigest, req.sessionDigest!)));
  });
  res.json(RotateCodeResponse.parse({ ...user, code }));
});

export default router;