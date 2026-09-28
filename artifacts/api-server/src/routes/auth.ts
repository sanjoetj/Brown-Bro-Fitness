import { randomBytes } from "node:crypto";
import { Router, type IRouter } from "express";
import { and, eq, gt, ne } from "drizzle-orm";
import {
  ConfirmCodeRecoveryBody,
  ConfirmCodeRecoveryResponse,
  ConfirmEmailVerificationBody,
  ConfirmEmailVerificationResponse,
  LoginBody,
  LoginResponse,
  LogoutResponse,
  RegisterBody,
  RegisterResponse,
  RequestCodeRecoveryBody,
  RotateCodeResponse,
  GetMeResponse,
} from "@workspace/api-zod";
import { authSessionsTable, db, emailChallengesTable, fitnessStatesTable, usersTable } from "@workspace/db";
import { boundedRateLimit } from "../middlewares/security";
import { EmailUnavailableError, sendChallenge, tokenDigest } from "../lib/email";
import {
  clearSessionCookie,
  createMemberCode,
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
const verificationLimit = boundedRateLimit("email-verification", 6, 60 * 60 * 1000);
const recoveryLimit = boundedRateLimit("email-recovery", 5, 60 * 60 * 1000);
const confirmLimit = boundedRateLimit("email-confirm", 10, 15 * 60 * 1000);

router.post("/auth/register", registerLimit, async (req, res): Promise<void> => {
  const parsed = RegisterBody.safeParse(req.body);
  if (!parsed.success) {
    req.log.warn("Invalid registration request");
    res.status(400).json({ error: "Invalid request" });
    return;
  }
  if (!process.env.BBF_EMAIL_FROM?.trim()) {
    res.status(503).json({ error: "Email delivery is not configured yet. Please try again later." });
    return;
  }

  const email = normalizeEmail(parsed.data.email);
  const code = createMemberCode();
  const { salt, hash } = await hashMemberCode(code);
  try {
    const created = await db.transaction(async (tx) => {
      const [user] = await tx.insert(usersTable).values({ email, codeSalt: salt, codeHash: hash, verificationRequired: true }).returning({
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
    try {
      await sendChallenge(created.user, "verification");
    } catch (error) {
      req.log.error({ err: error }, "Account created but verification email could not be delivered");
      await db.delete(usersTable).where(eq(usersTable.id, created.user.id));
      res.status(503).json({ error: "Verification email could not be delivered. Please try again later." });
      return;
    }
    setSessionCookie(res, req, created.token);
    res.status(201).json(RegisterResponse.parse({ ...created.user, code, emailVerified: false, verificationRequired: true, verificationEmailSent: true }));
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
  const login = await db.transaction(async (tx) => {
    const [user] = await tx.select().from(usersTable).where(eq(usersTable.email, email)).for("update").limit(1);
    const valid = user
      ? await verifyMemberCode(parsed.data.code, user.codeSalt, user.codeHash)
      : await verifyMemberCode(parsed.data.code, "MDEyMzQ1Njc4OWFiY2RlZg", Buffer.alloc(64).toString("base64url"));
    if (!user || !valid) return null;
    const token = randomBytes(32).toString("base64url");
    await tx.insert(authSessionsTable).values({
      userId: user.id, tokenDigest: digestSessionToken(token),
      expiresAt: new Date(Date.now() + SESSION_LIFETIME_MS),
    });
    return { user, token };
  });
  if (!login) {
    res.status(401).json({ error: "Invalid email or access code" });
    return;
  }
  setSessionCookie(res, req, login.token);
  res.json(LoginResponse.parse({ id: login.user.id, email: login.user.email, emailVerified: !!login.user.emailVerifiedAt, verificationRequired: login.user.verificationRequired }));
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

router.post("/auth/verification/send", verificationLimit, requireMember, requireMemberIdentity, async (req, res): Promise<void> => {
  const user = req.authenticatedUser!;
  if (user.emailVerified) { res.status(204).end(); return; }
  try {
    await sendChallenge(user, "verification");
    res.status(204).end();
  } catch (error) {
    if (!(error instanceof EmailUnavailableError)) throw error;
    res.status(503).json({ error: error.message });
  }
});

router.post("/auth/verification/confirm", confirmLimit, requireMember, requireMemberIdentity, async (req, res): Promise<void> => {
  const parsed = ConfirmEmailVerificationBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: "Invalid verification code" }); return; }
  const user = req.authenticatedUser!;
  const confirmed = await db.transaction(async (tx) => {
    await tx.select({ id: usersTable.id }).from(usersTable).where(eq(usersTable.id, user.id)).for("update");
    const [used] = await tx.delete(emailChallengesTable).where(and(
      eq(emailChallengesTable.userId, user.id),
      eq(emailChallengesTable.purpose, "verification"),
      eq(emailChallengesTable.tokenDigest, tokenDigest(parsed.data.token)),
      gt(emailChallengesTable.expiresAt, new Date()),
    )).returning({ id: emailChallengesTable.id });
    if (!used) return false;
    await tx.update(usersTable).set({ emailVerifiedAt: new Date(), verificationRequired: false }).where(eq(usersTable.id, user.id));
    await tx.delete(emailChallengesTable).where(and(eq(emailChallengesTable.userId, user.id), eq(emailChallengesTable.purpose, "verification")));
    return true;
  });
  if (!confirmed) { res.status(400).json({ error: "Invalid or expired verification code. Request a new one." }); return; }
  res.json(ConfirmEmailVerificationResponse.parse({ ...user, emailVerified: true, verificationRequired: false }));
});

router.post("/auth/recovery/request", recoveryLimit, async (req, res): Promise<void> => {
  const parsed = RequestCodeRecoveryBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: "Invalid email address" }); return; }
  if (!process.env.BBF_EMAIL_FROM?.trim()) {
    res.status(503).json({ error: "Email recovery is not available yet. Please try again later." });
    return;
  }
  const [user] = await db.select({ id: usersTable.id, email: usersTable.email, emailVerifiedAt: usersTable.emailVerifiedAt })
    .from(usersTable).where(eq(usersTable.email, normalizeEmail(parsed.data.email))).limit(1);
  if (user?.emailVerifiedAt) {
    try { await sendChallenge(user, "recovery"); }
    catch (error) {
      // Do not disclose whether the address has a verified account.
      req.log.error({ err: error }, "Recovery email delivery failed");
    }
  }
  res.status(202).end();
});

router.post("/auth/recovery/confirm", confirmLimit, async (req, res): Promise<void> => {
  const parsed = ConfirmCodeRecoveryBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: "Invalid recovery code" }); return; }
  const email = normalizeEmail(parsed.data.email);
  const digest = tokenDigest(parsed.data.token);
  const result = await db.transaction(async (tx) => {
    const [user] = await tx.select({ id: usersTable.id }).from(usersTable)
      .where(and(eq(usersTable.email, email), gt(usersTable.emailVerifiedAt, new Date(0))))
      .for("update").limit(1);
    if (!user) return null;
    const [challenge] = await tx.delete(emailChallengesTable).where(and(
      eq(emailChallengesTable.userId, user.id),
      eq(emailChallengesTable.purpose, "recovery"),
      eq(emailChallengesTable.tokenDigest, digest),
      gt(emailChallengesTable.expiresAt, new Date()),
    )).returning({ id: emailChallengesTable.id });
    if (!challenge) return null;
    const code = createMemberCode();
    const { salt, hash } = await hashMemberCode(code);
    await tx.delete(emailChallengesTable).where(and(eq(emailChallengesTable.userId, user.id), eq(emailChallengesTable.purpose, "recovery")));
    await tx.update(usersTable).set({ codeSalt: salt, codeHash: hash }).where(eq(usersTable.id, user.id));
    await tx.delete(authSessionsTable).where(eq(authSessionsTable.userId, user.id));
    const token = randomBytes(32).toString("base64url");
    await tx.insert(authSessionsTable).values({
      userId: user.id, tokenDigest: digestSessionToken(token),
      expiresAt: new Date(Date.now() + SESSION_LIFETIME_MS),
    });
    return { token, code, userId: user.id };
  });
  if (!result) { res.status(400).json({ error: "Invalid or expired recovery code. Request a new one." }); return; }
  setSessionCookie(res, req, result.token);
  res.json(ConfirmCodeRecoveryResponse.parse({ id: result.userId, email, code: result.code, emailVerified: true, verificationRequired: false }));
});

export default router;