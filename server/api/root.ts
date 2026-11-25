/**
 * The primary tRPC router. Every procedure is served at /api/trpc/<router>.<procedure>.
 */

import { createCallerFactory, createTRPCRouter } from "@/server/api/trpc";
import { applicationsRouter } from "./routers/applications";
import { labsRouter } from "./routers/labs";
import { positionsRouter } from "./routers/positions";
import { profilesRouter } from "./routers/profiles";
import { topicsRouter } from "./routers/topics";

export const appRouter = createTRPCRouter({
  profiles: profilesRouter,
  labs: labsRouter,
  positions: positionsRouter,
  topics: topicsRouter,
  applications: applicationsRouter,
});

export type AppRouter = typeof appRouter;
export const createCaller = createCallerFactory(appRouter);
