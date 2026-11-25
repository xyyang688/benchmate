/**
 * Topic procedures: list research topic tags with how many open positions use them.
 */

import { db } from "@/server/db";
import { createTRPCRouter, publicProcedure } from "../trpc";

const list = publicProcedure.query(async () => {
  const topics = await db.query.topicsTable.findMany({
    orderBy: { name: "asc" },
    with: { positions: { columns: { id: true, isOpen: true } } },
  });
  return topics
    .map((t) => ({
      id: t.id,
      name: t.name,
      openCount: t.positions.filter((p) => p.isOpen).length,
    }))
    .filter((t) => t.openCount > 0);
});

export const topicsRouter = createTRPCRouter({ list });
