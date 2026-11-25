/**
 * Lab procedures. Anyone can browse labs; only PIs can create and edit
 * the labs they run.
 */

import { TRPCError } from "@trpc/server";
import { eq } from "drizzle-orm";
import { db } from "@/server/db";
import { labsTable } from "@/server/db/schema";
import { IdInput, LabDraft } from "@/server/models/inputs";
import { requireOwnedLab, requireRole } from "../helpers";
import { createTRPCRouter, protectedProcedure, publicProcedure } from "../trpc";

const list = publicProcedure.query(async () => {
  const labs = await db.query.labsTable.findMany({
    orderBy: { name: "asc" },
    with: {
      pi: { columns: { id: true, name: true } },
      positions: { columns: { id: true, isOpen: true } },
    },
  });
  return labs.map(({ positions, ...lab }) => ({
    ...lab,
    openPositions: positions.filter((p) => p.isOpen).length,
  }));
});

const byId = publicProcedure.input(IdInput).query(async ({ input }) => {
  const lab = await db.query.labsTable.findFirst({
    where: { id: input.id },
    with: {
      pi: { columns: { id: true, name: true, department: true, bio: true } },
      positions: {
        orderBy: { createdAt: "desc" },
        with: { topics: true },
      },
    },
  });
  if (!lab) throw new TRPCError({ code: "NOT_FOUND", message: "Lab not found." });
  return lab;
});

/** Labs run by the signed-in PI, with each position's applicant count. */
const mine = protectedProcedure.query(async ({ ctx }) => {
  await requireRole(ctx.subject.id, "pi");
  return db.query.labsTable.findMany({
    where: { piId: ctx.subject.id },
    orderBy: { createdAt: "asc" },
    with: {
      positions: {
        orderBy: { createdAt: "desc" },
        with: {
          topics: true,
          applications: { columns: { id: true, status: true } },
        },
      },
    },
  });
});

const create = protectedProcedure
  .input(LabDraft)
  .mutation(async ({ ctx, input }) => {
    await requireRole(ctx.subject.id, "pi");
    const [lab] = await db
      .insert(labsTable)
      .values({ ...input, website: input.website || null, piId: ctx.subject.id })
      .returning({ id: labsTable.id });
    return lab;
  });

const update = protectedProcedure
  .input(LabDraft.extend({ id: IdInput.shape.id }))
  .mutation(async ({ ctx, input }) => {
    const { id, ...fields } = input;
    await requireOwnedLab(id, ctx.subject.id);
    await db
      .update(labsTable)
      .set({ ...fields, website: fields.website || null })
      .where(eq(labsTable.id, id));
  });

const remove = protectedProcedure
  .input(IdInput)
  .mutation(async ({ ctx, input }) => {
    await requireOwnedLab(input.id, ctx.subject.id);
    await db.delete(labsTable).where(eq(labsTable.id, input.id));
  });

export const labsRouter = createTRPCRouter({
  list,
  byId,
  mine,
  create,
  update,
  remove,
});
