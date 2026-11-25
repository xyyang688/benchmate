/**
 * Benchmate database schema (all tables).
 *
 * Relationships at a glance:
 * - profiles 1 ── * labs                  (many-to-one: a lab is run by one PI)
 * - labs     1 ── * positions             (many-to-one: a position belongs to one lab)
 * - positions * ── * topics               (many-to-many through `position_topics`)
 * - profiles  * ── * positions            (many-to-many through `applications`)
 * - profiles  * ── * positions            (many-to-many through `bookmarks`)
 *
 * Push this schema to Supabase with:
 * ```
 * npx drizzle-kit push
 * ```
 */

import {
  boolean,
  integer,
  pgEnum,
  pgTable,
  primaryKey,
  serial,
  text,
  timestamp,
  unique,
} from "drizzle-orm/pg-core";

/** A user is either a student looking for research or a PI who runs labs. */
export const roleEnum = pgEnum("user_role", ["student", "pi"]);

/** Lifecycle of an application, from the student's submission onward. */
export const applicationStatusEnum = pgEnum("application_status", [
  "submitted",
  "reviewing",
  "interview",
  "accepted",
  "declined",
  "withdrawn",
]);

/** One row per Supabase Auth user. `id` equals `auth.users.id`. */
export const profilesTable = pgTable("profiles", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  role: roleEnum("role").notNull(),
  department: text("department"),
  classYear: text("class_year"),
  bio: text("bio"),
  resumePath: text("resume_path"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

/** A research lab, owned by exactly one PI (profile with role = 'pi'). */
export const labsTable = pgTable("labs", {
  id: serial("id").primaryKey(),
  piId: text("pi_id")
    .notNull()
    .references(() => profilesTable.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  department: text("department").notNull(),
  summary: text("summary").notNull(),
  website: text("website"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

/** An open research position posted by a lab. */
export const positionsTable = pgTable("positions", {
  id: serial("id").primaryKey(),
  labId: integer("lab_id")
    .notNull()
    .references(() => labsTable.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  description: text("description").notNull(),
  hoursPerWeek: integer("hours_per_week").notNull(),
  compensation: text("compensation").notNull(), // "paid" | "credit" | "volunteer"
  isOpen: boolean("is_open").default(true).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

/** Research topic tags (e.g. "Machine Learning", "Neuroscience"). */
export const topicsTable = pgTable("topics", {
  id: serial("id").primaryKey(),
  name: text("name").notNull().unique(),
});

/** Junction table: positions <-> topics. */
export const positionTopicsTable = pgTable(
  "position_topics",
  {
    positionId: integer("position_id")
      .notNull()
      .references(() => positionsTable.id, { onDelete: "cascade" }),
    topicId: integer("topic_id")
      .notNull()
      .references(() => topicsTable.id, { onDelete: "cascade" }),
  },
  (t) => [primaryKey({ columns: [t.positionId, t.topicId] })],
);

/** Junction table with payload: a student's application to a position. */
export const applicationsTable = pgTable(
  "applications",
  {
    id: serial("id").primaryKey(),
    positionId: integer("position_id")
      .notNull()
      .references(() => positionsTable.id, { onDelete: "cascade" }),
    studentId: text("student_id")
      .notNull()
      .references(() => profilesTable.id, { onDelete: "cascade" }),
    statement: text("statement").notNull(),
    resumePath: text("resume_path"),
    status: applicationStatusEnum("status").default("submitted").notNull(),
    piNote: text("pi_note"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (t) => [unique("one_application_per_position").on(t.positionId, t.studentId)],
);

/** Junction table: positions a student has bookmarked. */
export const bookmarksTable = pgTable(
  "bookmarks",
  {
    profileId: text("profile_id")
      .notNull()
      .references(() => profilesTable.id, { onDelete: "cascade" }),
    positionId: integer("position_id")
      .notNull()
      .references(() => positionsTable.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (t) => [primaryKey({ columns: [t.profileId, t.positionId] })],
);
