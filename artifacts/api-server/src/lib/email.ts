import { createHash, randomBytes } from "node:crypto";
import { ReplitConnectors } from "@replit/connectors-sdk";
import { and, desc, eq, gt, ne } from "drizzle-orm";
import { db, emailChallengesTable, usersTable } from "@workspace/db";
import { logger } from "./logger";

export type EmailPurpose = "verification" | "recovery";
export const EMAIL_TOKEN_LIFETIME_MS = 15 * 60 * 1000;
const SEND_COOLDOWN_MS = 10 * 60 * 1000;

export const tokenDigest = (token: string) => createHash("sha256").update(token, "utf8").digest("hex");

export class EmailUnavailableError extends Error {}

export async function sendChallenge(user: { id: string; email: string }, purpose: EmailPurpose): Promise<"sent" | "cooldown"> {
  const from = process.env.BBF_EMAIL_FROM?.trim();
  if (!from) throw new EmailUnavailableError("Email delivery is not configured yet. Please try again later.");
  try {
    return await db.transaction(async (tx) => {
      await tx.select({ id: usersTable.id }).from(usersTable).where(eq(usersTable.id, user.id)).for("update");
      const [latest] = await tx.select({ createdAt: emailChallengesTable.createdAt })
        .from(emailChallengesTable)
        .where(and(eq(emailChallengesTable.userId, user.id), eq(emailChallengesTable.purpose, purpose), gt(emailChallengesTable.expiresAt, new Date())))
        .orderBy(desc(emailChallengesTable.createdAt)).limit(1);
      if (latest && Date.now() - latest.createdAt.getTime() < SEND_COOLDOWN_MS) return "cooldown";

      const token = randomBytes(16).toString("base64url");
      const [challenge] = await tx.insert(emailChallengesTable).values({
        userId: user.id, purpose, tokenDigest: tokenDigest(token),
        expiresAt: new Date(Date.now() + EMAIL_TOKEN_LIFETIME_MS),
      }).returning({ id: emailChallengesTable.id });
      const subject = purpose === "verification" ? "Verify your Brown Bro Fitness email" : "Recover your Brown Bro Fitness member code";
      const text = purpose === "verification"
        ? `Your email verification code is: ${token}\n\nEnter it in Brown Bro Fitness within 15 minutes. If you did not create an account, you can ignore this email.`
        : `Your member-code recovery code is: ${token}\n\nEnter it in Brown Bro Fitness within 15 minutes. If you did not request this, you can ignore this email.`;
      const response = await new ReplitConnectors().proxy("resend", "/emails", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ from, to: [user.email], subject, text }),
      });
      if (!response.ok) {
        logger.error({ status: response.status }, "Resend email delivery failed");
        throw new EmailUnavailableError("Email could not be sent. Please try again later.");
      }
      await tx.delete(emailChallengesTable).where(and(
        eq(emailChallengesTable.userId, user.id),
        eq(emailChallengesTable.purpose, purpose),
        ne(emailChallengesTable.id, challenge.id),
      ));
      return "sent";
    });
  } catch (error) {
    if (error instanceof EmailUnavailableError) throw error;
    logger.error({ err: error }, "Resend email delivery failed");
    throw new EmailUnavailableError("Email could not be sent. Please try again later.");
  }
}