/**
 * Position procedures: searching and viewing research positions (public),
 * posting and managing them (PIs), and bookmarking them (students).
 */

import { TRPCError } from "@trpc/server";
import { and, eq, inArray } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/server/db";
import {
  bookmarksTable,
  positionsTable,
  positionTopicsTable,
  topicsTable,
} from "@/server/db/schema";
import { IdInput, PositionDraft, PositionSearch } from "@/server/models/inputs";
import { requireOwnedLab, requireOwnedPosition, requireRole } from "../helpers";
import { createTRPCRouter, protectedProcedure, publicProcedure } from "../trpc";

type Tx = Parameters<Parameters<typeof db.transaction>[0]>[0];

/** Finds or creates each topic by name and links them to the position. */
async function setPositionTopics(tx: Tx, positionId: number, names: string[]) {
  const unique = [...new Map(names.map((n) => [n.toLowerCase(), n])).values()];
  await tx
    .delete(positionTopicsTable)
    .where(eq(positionTopicsTable.positionId, positionId));
  if (unique.length === 0) return;

  await tx
    .insert(topicsTable)
    .values(unique.map((name) => ({ name })))
    .onConflictDoNothing({ target: topicsTable.name });
  const topics = await tx
    .select({ id: topicsTable.id })
    .from(topicsTable)
    .where(inArray(topicsTable.name, unique));
  await tx
    .insert(positionTopicsTable)
    .values(topics.map((t) => ({ positionId, topicId: t.id })))
    .onConflictDoNothing();
}

/** Full-text-ish search over title, description, lab name and department. */
const search = publicProcedure
  .input(PositionSearch)
  .query(async ({ input }) => {
    const positions = await db.query.positionsTable.findMany({
      where: {
        ...(input.includeClosed ? {} : { isOpen: true }),
        ...(input.compensation ? { compensation: input.compensation } : {}),
      },
      orderBy: { createdAt: "desc" },
      with: {
        lab: { columns: { id: true, name: true, department: true } },
        topics: true,
        applications: { columns: { id: true } },
      },
    });

    const q = input.query.toLowerCase();
    return positions
      .filter((p) => {
        const text =
          `${p.title} ${p.description} ${p.lab.name} ${p.lab.department}`.toLowerCase();
        const matchesQuery = !q || text.includes(q);
        const matchesTopics =
          input.topicIds.length === 0 ||
          p.topics.some((t) => input.topicIds.includes(t.id));
        return matchesQuery && matchesTopics;
      })
      .map(({ applications, ...p }) => ({
        ...p,
        applicantCount: applications.length,
      }));
  });

/**
 * A single position. When the caller is signed in, also returns whether they
 * bookmarked it and their own application (if any).
 */
const byId = publicProcedure.input(IdInput).query(async ({ ctx, input }) => {
  const position = await db.query.positionsTable.findFirst({
    where: { id: input.id },
    with: {
      lab: { with: { pi: { columns: { id: true, name: true } } } },
      topics: true,
    },
  });
  if (!position) {
    throw new TRPCError({ code: "NOT_FOUND", message: "Position not found." });
  }

  let viewer = null;
  if (ctx.subject) {
    const [bookmark, application] = await Promise.all([
      db.query.bookmarksTable.findFirst({
        where: { profileId: ctx.subject.id, positionId: input.id },
      }),
      db.query.applicationsTable.findFirst({
        where: { studentId: ctx.subject.id, positionId: input.id },
      }),
    ]);
    viewer = {
      isOwner: position.lab.piId === ctx.subject.id,
      bookmarked: Boolean(bookmark),
      application: application ?? null,
    };
  }
  return { ...position, viewer };
});

const create = protectedProcedure
  .input(PositionDraft)
  .mutation(async ({ ctx, input }) => {
    await requireRole(ctx.subject.id, "pi");
    await requireOwnedLab(input.labId, ctx.subject.id);
    const { topics, ...fields } = input;
    return db.transaction(async (tx) => {
      const [position] = await tx
        .insert(positionsTable)
        .values(fields)
        .returning({ id: positionsTable.id });
      await setPositionTopics(tx, position.id, topics);
      return position;
    });
  });

const update = protectedProcedure
  .input(PositionDraft.omit({ labId: true }).extend({ id: IdInput.shape.id }))
  .mutation(async ({ ctx, input }) => {
    const { id, topics, ...fields } = input;
    await requireOwnedPosition(id, ctx.subject.id);
    await db.transaction(async (tx) => {
      await tx.update(positionsTable).set(fields).where(eq(positionsTable.id, id));
      await setPositionTopics(tx, id, topics);
    });
  });

const setOpen = protectedProcedure
  .input(IdInput.extend({ isOpen: z.boolean() }))
  .mutation(async ({ ctx, input }) => {
    await requireOwnedPosition(input.id, ctx.subject.id);
    await db
      .update(positionsTable)
      .set({ isOpen: input.isOpen })
      .where(eq(positionsTable.id, input.id));
  });

const remove = protectedProcedure
  .input(IdInput)
  .mutation(async ({ ctx, input }) => {
    await requireOwnedPosition(input.id, ctx.subject.id);
    await db.delete(positionsTable).where(eq(positionsTable.id, input.id));
  });

/** Adds or removes a bookmark. Returns the new bookmarked state. */
const toggleBookmark = protectedProcedure
  .input(IdInput)
  .mutation(async ({ ctx, input }) => {
    const where = and(
      eq(bookmarksTable.profileId, ctx.subject.id),
      eq(bookmarksTable.positionId, input.id),
    );
    const deleted = await db.delete(bookmarksTable).where(where).returning();
    if (deleted.length > 0) return { bookmarked: false };
    await db
      .insert(bookmarksTable)
      .values({ profileId: ctx.subject.id, positionId: input.id })
      .onConflictDoNothing();
    return { bookmarked: true };
  });

const bookmarks = protectedProcedure.query(async ({ ctx }) => {
  const profile = await db.query.profilesTable.findFirst({
    where: { id: ctx.subject.id },
    with: {
      bookmarkedPositions: {
        with: {
          lab: { columns: { id: true, name: true, department: true } },
          topics: true,
        },
      },
    },
  });
  return profile?.bookmarkedPositions ?? [];
});

export const positionsRouter = createTRPCRouter({
  search,
  byId,
  create,
  update,
  setOpen,
  remove,
  toggleBookmark,
  bookmarks,
});
