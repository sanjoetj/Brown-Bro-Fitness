import { Router, type IRouter, type Request, type Response } from "express";
import { eq } from "drizzle-orm";
import {
  CompleteWorkoutBody,
  CompleteWorkoutResponse,
  DeleteFitnessSessionHeader,
  DeleteFitnessSessionResponse,
  DeleteFitnessStateResponse,
  GetFitnessStateResponse,
  ImportFitnessStateBody,
  ImportFitnessStateResponse,
  PutFitnessPreferencesBody,
  PutFitnessPreferencesResponse,
  PutFitnessSessionBody,
  PutFitnessSessionResponse,
} from "@workspace/api-zod";
import { db, fitnessStatesTable, type StoredCompletion } from "@workspace/db";
import { requireMember, requireMemberIdentity, requireVerifiedMember } from "../lib/auth";

const router: IRouter = Router();
router.use("/fitness", requireMember, (req, res, next) => {
  // A new member may bring over local workouts during sign-up before confirming email.
  if (req.path === "/import" && req.method === "POST") return next();
  return requireVerifiedMember(req, res, next);
});

type FitnessData = {
  preferences: typeof fitnessStatesTable.$inferSelect.preferences;
  history: StoredCompletion[];
  session: typeof fitnessStatesTable.$inferSelect.session;
};

function validatedState(data: FitnessData) {
  return GetFitnessStateResponse.parse({
    preferences: data.preferences,
    history: data.history,
    session: data.session,
  });
}

async function lockedState(tx: Parameters<Parameters<typeof db.transaction>[0]>[0], userId: string) {
  const [state] = await tx
    .select()
    .from(fitnessStatesTable)
    .where(eq(fitnessStatesTable.userId, userId))
    .for("update")
    .limit(1);
  if (!state) throw new Error("Fitness state row missing for authenticated member");
  return state;
}

function sessionConflict(res: Response): void {
  res.status(409).json({
    error: "Workout changed on another device. Reload and try again.",
    code: "SESSION_CHANGED",
  });
}

function expectedRevision(req: Request): number | null {
  const memberId = req.get("x-bbf-member-id");
  const header = req.get("x-bbf-session-revision");
  if (!memberId || !header || !/^[1-9]\d*$/.test(header)) return null;
  const parsed = DeleteFitnessSessionHeader.safeParse({
    "X-BBF-Member-Id": memberId,
    "X-BBF-Session-Revision": Number(header),
  });
  return parsed.success ? parsed.data["X-BBF-Session-Revision"] : null;
}

router.get("/fitness/state", requireMember, async (req, res): Promise<void> => {
  const [state] = await db
    .select()
    .from(fitnessStatesTable)
    .where(eq(fitnessStatesTable.userId, req.authenticatedUser!.id))
    .limit(1);
  if (!state) {
    req.log.error({ userId: req.authenticatedUser!.id }, "Fitness state row is missing");
    res.status(500).json({ error: "Member fitness data is unavailable" });
    return;
  }
  res.json(validatedState(state));
});

router.put("/fitness/preferences", requireMember, requireMemberIdentity, async (req, res): Promise<void> => {
  const parsed = PutFitnessPreferencesBody.safeParse(req.body);
  if (!parsed.success) {
    req.log.warn({ errors: parsed.error.message }, "Invalid fitness preferences");
    res.status(400).json({ error: "Invalid request" });
    return;
  }
  const state = await db.transaction(async (tx) => {
    const current = await lockedState(tx, req.authenticatedUser!.id);
    const [updated] = await tx
      .update(fitnessStatesTable)
      .set({
        preferences: parsed.data,
        session: null,
        sessionRevision: current.sessionRevision + 1,
        updatedAt: new Date(),
      })
      .where(eq(fitnessStatesTable.userId, current.userId))
      .returning();
    return updated;
  });
  res.json(PutFitnessPreferencesResponse.parse(state));
});

router.put("/fitness/session", requireMember, requireMemberIdentity, async (req, res): Promise<void> => {
  const parsed = PutFitnessSessionBody.safeParse(req.body);
  if (!parsed.success) {
    req.log.warn({ errors: parsed.error.message }, "Invalid workout session");
    res.status(400).json({ error: "Invalid request" });
    return;
  }
  const result = await db.transaction(async (tx) => {
    const current = await lockedState(tx, req.authenticatedUser!.id);
    const incomingRevision = parsed.data.revision;
    if (current.session === null) {
      if (incomingRevision !== undefined) return { conflict: true, state: current };
      const revision = current.sessionRevision + 1;
      const [updated] = await tx
        .update(fitnessStatesTable)
        .set({
          session: { ...parsed.data, revision },
          sessionRevision: revision,
          updatedAt: new Date(),
        })
        .where(eq(fitnessStatesTable.userId, current.userId))
        .returning();
      return { conflict: false, state: updated };
    }
    if (
      incomingRevision !== current.session.revision ||
      current.sessionRevision !== current.session.revision
    ) {
      return { conflict: true, state: current };
    }
    const revision = current.sessionRevision + 1;
    const [updated] = await tx
      .update(fitnessStatesTable)
      .set({
        session: { ...parsed.data, revision },
        sessionRevision: revision,
        updatedAt: new Date(),
      })
      .where(eq(fitnessStatesTable.userId, current.userId))
      .returning();
    return { conflict: false, state: updated };
  });
  if (result.conflict) {
    sessionConflict(res);
    return;
  }
  res.json(PutFitnessSessionResponse.parse(result.state));
});

router.delete("/fitness/session", requireMember, requireMemberIdentity, async (req, res): Promise<void> => {
  const revision = expectedRevision(req);
  const result = await db.transaction(async (tx) => {
    const current = await lockedState(tx, req.authenticatedUser!.id);
    if (
      current.session === null ||
      revision !== current.session.revision ||
      current.sessionRevision !== current.session.revision
    ) {
      return { conflict: true, state: current };
    }
    const [updated] = await tx
      .update(fitnessStatesTable)
      .set({
        session: null,
        sessionRevision: current.sessionRevision + 1,
        updatedAt: new Date(),
      })
      .where(eq(fitnessStatesTable.userId, current.userId))
      .returning();
    return { conflict: false, state: updated };
  });
  if (result.conflict) {
    sessionConflict(res);
    return;
  }
  res.json(DeleteFitnessSessionResponse.parse(result.state));
});

router.post("/fitness/complete", requireMember, requireMemberIdentity, async (req, res): Promise<void> => {
  const parsed = CompleteWorkoutBody.safeParse(req.body);
  if (!parsed.success) {
    req.log.warn({ errors: parsed.error.message }, "Invalid workout completion");
    res.status(400).json({ error: "Invalid request" });
    return;
  }
  const result = await db.transaction(async (tx) => {
    const current = await lockedState(tx, req.authenticatedUser!.id);
    const history = current.history;
    const alreadyRecorded = history.some((entry) => entry.id === parsed.data.id);
    if (alreadyRecorded) return { conflict: false, state: current };
    if (
      current.session === null ||
      current.session.key !== parsed.data.id ||
      expectedRevision(req) !== current.session.revision ||
      current.sessionRevision !== current.session.revision
    ) {
      return { conflict: true, state: current };
    }
    const revision = current.sessionRevision + 1;
    const [updated] = await tx
      .update(fitnessStatesTable)
      .set({
        history: [
          ...history,
          {
            ...parsed.data,
            sets: new Set(current.session.completedSets).size,
          },
        ],
        session: null,
        sessionRevision: revision,
        updatedAt: new Date(),
      })
      .where(eq(fitnessStatesTable.userId, current.userId))
      .returning();
    return { conflict: false, state: updated };
  });
  if (result.conflict) {
    sessionConflict(res);
    return;
  }
  res.json(CompleteWorkoutResponse.parse(result.state));
});

router.post("/fitness/import", requireMember, requireMemberIdentity, async (req, res): Promise<void> => {
  const parsed = ImportFitnessStateBody.safeParse(req.body);
  if (!parsed.success) {
    req.log.warn({ errors: parsed.error.message }, "Invalid fitness state import");
    res.status(400).json({ error: "Invalid request" });
    return;
  }
  const imported = await db.transaction(async (tx) => {
    const current = await lockedState(tx, req.authenticatedUser!.id);
    const empty =
      current.preferences === null &&
      current.history.length === 0 &&
      current.session === null;
    if (!empty) return null;
    const [updated] = await tx
      .update(fitnessStatesTable)
      .set({
        preferences: parsed.data.preferences,
        history: parsed.data.history,
        session: parsed.data.session
          ? { ...parsed.data.session, revision: current.sessionRevision + 1 }
          : null,
        sessionRevision: parsed.data.session
          ? current.sessionRevision + 1
          : current.sessionRevision,
        updatedAt: new Date(),
      })
      .where(eq(fitnessStatesTable.userId, current.userId))
      .returning();
    return updated;
  });
  if (!imported) {
    res.status(409).json({ error: "Fitness data already exists for this account" });
    return;
  }
  res.json(ImportFitnessStateResponse.parse(imported));
});

router.delete("/fitness/state", requireMember, requireMemberIdentity, async (req, res): Promise<void> => {
  const state = await db.transaction(async (tx) => {
    const current = await lockedState(tx, req.authenticatedUser!.id);
    const [updated] = await tx
      .update(fitnessStatesTable)
      .set({
        preferences: null,
        history: [],
        session: null,
        sessionRevision: current.sessionRevision + 1,
        updatedAt: new Date(),
      })
      .where(eq(fitnessStatesTable.userId, current.userId))
      .returning();
    return updated;
  });
  res.json(DeleteFitnessStateResponse.parse(state));
});

export default router;