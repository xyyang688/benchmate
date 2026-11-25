/**
 * Profile procedures: create the profile after sign-up, read and edit it.
 */

import { TRPCError } from "@trpc/server";
import { eq } from "drizzle-orm";
import { db } from "@/server/db";
import { profilesTable } from "@/server/db/schema";
import {
  NewProfile,
  ProfileIdInput,
  ProfileUpdate,
  ResumeInput,
} from "@/server/models/inputs";
import { createTRPCRouter, protectedProcedure, publicProcedure } from "../trpc";

/** The signed-in user's profile, or null if signed out / not finished sign-up. */
const me = publicProcedure.query(async ({ ctx }) => {
  if (!ctx.subject) return null;
  const profile = await db.query.profilesTable.findFirst({
    where: { id: ctx.subject.id },
  });
  return profile ?? null;
});

/** A public profile (resume is hidden from the public view). */
const byId = publicProcedure.input(ProfileIdInput).query(async ({ input }) => {
  const profile = await db.query.profilesTable.findFirst({
    where: { id: input.profileId },
    columns: { resumePath: false },
    with: { labs: true },
  });
  if (!profile) {
    throw new TRPCError({ code: "NOT_FOUND", message: "Profile not found." });
  }
  return profile;
});

/** Creates the profile row right after Supabase Auth sign-up. */
const create = protectedProcedure
  .input(NewProfile)
  .mutation(async ({ ctx, input }) => {
    await db
      .insert(profilesTable)
      .values({ id: ctx.subject.id, name: input.name, role: input.role })
      .onConflictDoNothing({ target: profilesTable.id });
  });

const update = protectedProcedure
  .input(ProfileUpdate)
  .mutation(async ({ ctx, input }) => {
    await db
      .update(profilesTable)
      .set({
        name: input.name,
        department: input.department || null,
        classYear: input.classYear || null,
        bio: input.bio || null,
      })
      .where(eq(profilesTable.id, ctx.subject.id));
  });

/** Saves (or clears) the storage path of the user's uploaded resume PDF. */
const setResume = protectedProcedure
  .input(ResumeInput)
  .mutation(async ({ ctx, input }) => {
    await db
      .update(profilesTable)
      .set({ resumePath: input.resumePath ?? null })
      .where(eq(profilesTable.id, ctx.subject.id));
  });

export const profilesRouter = createTRPCRouter({
  me,
  byId,
  create,
  update,
  setResume,
});
