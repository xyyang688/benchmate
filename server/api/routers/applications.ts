/**
 * Application procedures: students apply, track and withdraw; PIs review
 * applicants for the positions in their labs.
 */

import { TRPCError } from "@trpc/server";
import { eq } from "drizzle-orm";
import { db } from "@/server/db";
import { applicationsTable } from "@/server/db/schema";
import {
  ApplicationDraft,
  ApplicationReview,
  IdInput,
} from "@/server/models/inputs";
import { requireOwnedPosition, requireRole } from "../helpers";
import { createTRPCRouter, protectedProcedure } from "../trpc";

/** Submits an application. The student's current resume is attached. */
const submit = protectedProcedure
  .input(ApplicationDraft)
  .mutation(async ({ ctx, input }) => {
    const student = await requireRole(ctx.subject.id, "student");
    const position = await db.query.positionsTable.findFirst({
      where: { id: input.positionId },
    });
    if (!position || !position.isOpen) {
      throw new TRPCError({
        code: "BAD_REQUEST",
        message: "This position is not accepting applications.",
      });
    }
    const existing = await db.query.applicationsTable.findFirst({
      where: { positionId: input.positionId, studentId: student.id },
    });
    if (existing && existing.status !== "withdrawn") {
      throw new TRPCError({
        code: "CONFLICT",
        message: "You already applied to this position.",
      });
    }
    const values = {
      statement: input.statement,
      resumePath: student.resumePath,
      status: "submitted" as const,
      piNote: null,
      updatedAt: new Date(),
    };
    if (existing) {
      await db
        .update(applicationsTable)
        .set(values)
        .where(eq(applicationsTable.id, existing.id));
      return { id: existing.id };
    }
    const [created] = await db
      .insert(applicationsTable)
      .values({ ...values, positionId: input.positionId, studentId: student.id })
      .returning({ id: applicationsTable.id });
    return created;
  });

/** All applications submitted by the signed-in student. */
const mine = protectedProcedure.query(async ({ ctx }) => {
  await requireRole(ctx.subject.id, "student");
  return db.query.applicationsTable.findMany({
    where: { studentId: ctx.subject.id },
    orderBy: { updatedAt: "desc" },
    with: {
      position: {
        columns: { id: true, title: true, isOpen: true },
        with: { lab: { columns: { id: true, name: true } } },
      },
    },
  });
});

const withdraw = protectedProcedure
  .input(IdInput)
  .mutation(async ({ ctx, input }) => {
    const application = await db.query.applicationsTable.findFirst({
      where: { id: input.id },
    });
    if (!application || application.studentId !== ctx.subject.id) {
      throw new TRPCError({ code: "NOT_FOUND", message: "Application not found." });
    }
    await db
      .update(applicationsTable)
      .set({ status: "withdrawn", updatedAt: new Date() })
      .where(eq(applicationsTable.id, input.id));
  });

/** Applicants for one position. Only the PI who runs the lab can see them. */
const forPosition = protectedProcedure
  .input(IdInput)
  .query(async ({ ctx, input }) => {
    const position = await requireOwnedPosition(input.id, ctx.subject.id);
    const applications = await db.query.applicationsTable.findMany({
      where: { positionId: input.id },
      orderBy: { createdAt: "asc" },
      with: {
        student: {
          columns: { id: true, name: true, department: true, classYear: true, bio: true },
        },
      },
    });
    return {
      position: { id: position.id, title: position.title, isOpen: position.isOpen, lab: position.lab },
      applications,
    };
  });

/** PI moves an applicant through the pipeline and leaves an optional note. */
const review = protectedProcedure
  .input(ApplicationReview)
  .mutation(async ({ ctx, input }) => {
    const application = await db.query.applicationsTable.findFirst({
      where: { id: input.id },
    });
    if (!application) {
      throw new TRPCError({ code: "NOT_FOUND", message: "Application not found." });
    }
    await requireOwnedPosition(application.positionId, ctx.subject.id);
    if (application.status === "withdrawn") {
      throw new TRPCError({
        code: "BAD_REQUEST",
        message: "The student withdrew this application.",
      });
    }
    await db
      .update(applicationsTable)
      .set({ status: input.status, piNote: input.piNote || null, updatedAt: new Date() })
      .where(eq(applicationsTable.id, input.id));
  });

export const applicationsRouter = createTRPCRouter({
  submit,
  mine,
  withdraw,
  forPosition,
  review,
});
