import { compare } from "bcryptjs";
import { prisma } from "@/lib/server/prisma";
import { hasDatabaseUrl } from "@/lib/server/env";
import type { AdminSession } from "@/lib/server/admin-session";
export {
  clearAdminSessionCookie,
  getAdminSessionCookieOptions,
  getAdminSession,
  getAdminSessionCookieName,
  getAdminSessionFromRequest,
  setAdminSessionCookie,
  signAdminSession,
  verifyAdminSession,
} from "@/lib/server/admin-session";

export async function authenticateAdmin(email: string, password: string) {
  if (!hasDatabaseUrl) {
    throw new Error("DATABASE_URL is not configured.");
  }

  const normalizedEmail = email.trim().toLowerCase();
  const admin = await prisma.adminUser.findUnique({
    where: { email: normalizedEmail },
  });

  if (!admin) {
    return null;
  }

  const isValid = await compare(password, admin.passwordHash);
  if (!isValid) {
    return null;
  }

  return {
    adminId: admin.id,
    email: admin.email,
    name: admin.name,
    role: admin.role,
  } satisfies AdminSession;
}
