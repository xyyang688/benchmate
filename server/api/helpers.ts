import { TRPCError } from "@trpc/server";
import { db } from "@/server/db";

/** Loads the signed-in user's profile or throws if it does not exist. */
export async function getProfileOrThrow(id: string) {
  const profile = await db.query.profilesTable.findFirst({ where: { id } });
  if (!profile) {
    throw new TRPCError({ code: "NOT_FOUND", message: "Profile not found." });
  }
  return profile;
}

/** Ensures the signed-in user has the given role. */
export async function requireRole(id: string, role: "student" | "pi") {
  const profile = await getProfileOrThrow(id);
  if (profile.role !== role) {
    throw new TRPCError({
      code: "FORBIDDEN",
      message: `Only ${role === "pi" ? "PIs" : "students"} can do this.`,
    });
  }
  return profile;
}

/** Ensures the lab exists and is owned by the given PI. */
export async function requireOwnedLab(labId: number, piId: string) {
  const lab = await db.query.labsTable.findFirst({ where: { id: labId } });
  if (!lab) throw new TRPCError({ code: "NOT_FOUND", message: "Lab not found." });
  if (lab.piId !== piId) {
    throw new TRPCError({ code: "FORBIDDEN", message: "You do not run this lab." });
  }
  return lab;
}

/** Ensures the position exists and belongs to a lab run by the given PI. */
export async function requireOwnedPosition(positionId: number, piId: string) {
  const position = await db.query.positionsTable.findFirst({
    where: { id: positionId },
    with: { lab: true },
  });
  if (!position) {
    throw new TRPCError({ code: "NOT_FOUND", message: "Position not found." });
  }
  if (position.lab.piId !== piId) {
    throw new TRPCError({ code: "FORBIDDEN", message: "You do not run this lab." });
  }
  return position;
}
