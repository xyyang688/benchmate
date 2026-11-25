/**
 * Zod models that validate the input of every tRPC procedure.
 */

import { z } from "zod";

export const Role = z.enum(["student", "pi"]);
export const Compensation = z.enum(["paid", "credit", "volunteer"]);
export const ApplicationStatus = z.enum([
  "submitted",
  "reviewing",
  "interview",
  "accepted",
  "declined",
  "withdrawn",
]);

export const IdInput = z.object({ id: z.number().int().positive() });
export const ProfileIdInput = z.object({ profileId: z.string().min(1) });

export const NewProfile = z.object({
  name: z.string().trim().min(1).max(80),
  role: Role,
});

export const ProfileUpdate = z.object({
  name: z.string().trim().min(1).max(80),
  department: z.string().trim().max(80).nullish(),
  classYear: z.string().trim().max(20).nullish(),
  bio: z.string().trim().max(1000).nullish(),
});

export const ResumeInput = z.object({ resumePath: z.string().nullish() });

export const LabDraft = z.object({
  name: z.string().trim().min(2).max(120),
  department: z.string().trim().min(2).max(80),
  summary: z.string().trim().min(10).max(2000),
  website: z.string().trim().url().nullish().or(z.literal("")),
});

export const PositionDraft = z.object({
  labId: z.number().int().positive(),
  title: z.string().trim().min(3).max(120),
  description: z.string().trim().min(10).max(4000),
  hoursPerWeek: z.number().int().min(1).max(40),
  compensation: Compensation,
  topics: z.array(z.string().trim().min(1).max(40)).max(8),
});

export const PositionSearch = z.object({
  query: z.string().trim().max(100).default(""),
  topicIds: z.array(z.number().int()).default([]),
  compensation: Compensation.nullish(),
  includeClosed: z.boolean().default(false),
});

export const ApplicationDraft = z.object({
  positionId: z.number().int().positive(),
  statement: z.string().trim().min(20).max(3000),
});

export const ApplicationReview = z.object({
  id: z.number().int().positive(),
  status: ApplicationStatus.exclude(["withdrawn"]),
  piNote: z.string().trim().max(1000).nullish(),
});
