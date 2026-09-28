import { integer, jsonb, pgTable, timestamp, uuid } from "drizzle-orm/pg-core";
import { usersTable } from "./users";

export type StoredPreferences = {
  name: string;
  goal: "strength" | "energy" | "endurance" | "balanced";
  experience: "beginner" | "intermediate" | "advanced";
  equipment: "bodyweight" | "dumbbells" | "gym";
  days: number;
  length: number;
};

export type StoredCompletion = {
  id: string;
  date: string;
  day: number;
  title: string;
  duration: number;
  sets: number;
};

export type StoredSession = {
  key: string;
  exercise: number;
  completedSets: string[];
  startedAt: number;
  revision: number;
};

export const fitnessStatesTable = pgTable("fitness_user_state", {
  userId: uuid("user_id")
    .primaryKey()
    .references(() => usersTable.id, { onDelete: "cascade" }),
  preferences: jsonb("preferences").$type<StoredPreferences | null>(),
  history: jsonb("history").$type<StoredCompletion[]>().notNull().default([]),
  session: jsonb("session").$type<StoredSession | null>(),
  sessionRevision: integer("session_revision").notNull().default(0),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});