import type { UserRole } from "@prisma/client";
import { getSession } from "@/server/auth";

export class AuthError extends Error {
  status: number;
  constructor(message: string, status = 401) {
    super(message);
    this.status = status;
  }
}

export async function requireUser() {
  const session = await getSession();
  if (!session?.user?.id) throw new AuthError("Sign in required", 401);
  return session.user;
}

export async function requireRole(...roles: UserRole[]) {
  const user = await requireUser();
  if (!roles.includes(user.role)) {
    throw new AuthError(`Requires role: ${roles.join(", ")}`, 403);
  }
  return user;
}

export function isAdmin(role: UserRole | undefined | null) {
  return role === "ADMIN";
}

export function isOrganizerOrAdmin(role: UserRole | undefined | null) {
  return role === "ADMIN" || role === "ORGANIZER";
}
