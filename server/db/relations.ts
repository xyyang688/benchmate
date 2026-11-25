/**
 * Drizzle relations (Relational Queries v2). These do not change the database
 * structure; they let `db.query.<table>` load nested data with `with: {...}`.
 */

import { defineRelations } from "drizzle-orm";
import * as schema from "./schema";

export const relations = defineRelations(schema, (r) => ({
  profilesTable: {
    labs: r.many.labsTable({
      from: r.profilesTable.id,
      to: r.labsTable.piId,
    }),
    applications: r.many.applicationsTable({
      from: r.profilesTable.id,
      to: r.applicationsTable.studentId,
    }),
    bookmarkedPositions: r.many.positionsTable({
      from: r.profilesTable.id.through(r.bookmarksTable.profileId),
      to: r.positionsTable.id.through(r.bookmarksTable.positionId),
    }),
  },

  labsTable: {
    pi: r.one.profilesTable({
      from: r.labsTable.piId,
      to: r.profilesTable.id,
      optional: false,
    }),
    positions: r.many.positionsTable({
      from: r.labsTable.id,
      to: r.positionsTable.labId,
    }),
  },

  positionsTable: {
    lab: r.one.labsTable({
      from: r.positionsTable.labId,
      to: r.labsTable.id,
      optional: false,
    }),
    topics: r.many.topicsTable({
      from: r.positionsTable.id.through(r.positionTopicsTable.positionId),
      to: r.topicsTable.id.through(r.positionTopicsTable.topicId),
    }),
    applications: r.many.applicationsTable({
      from: r.positionsTable.id,
      to: r.applicationsTable.positionId,
    }),
  },

  topicsTable: {
    positions: r.many.positionsTable({
      from: r.topicsTable.id.through(r.positionTopicsTable.topicId),
      to: r.positionsTable.id.through(r.positionTopicsTable.positionId),
    }),
  },

  applicationsTable: {
    student: r.one.profilesTable({
      from: r.applicationsTable.studentId,
      to: r.profilesTable.id,
      optional: false,
    }),
    position: r.one.positionsTable({
      from: r.applicationsTable.positionId,
      to: r.positionsTable.id,
      optional: false,
    }),
  },
}));
