import { SignJWT, jwtVerify } from "jose";
import type { NextRequest } from "next/server";
import { cookies } from "next/headers";
import { AdminRole } from "@prisma/client";
import { requireEnv } from "@/lib/server/env";

const ADMIN_SESSION_COOKIE = "getspace_admin_session";
const SESSION_MAX_AGE = 60 * 60 * 24 * 7;

export interface AdminSession {
  adminId: string;
  email: string;
  name: string;
  role: AdminRole;
}

function getSecretKey() {
  return new TextEncoder().encode(requireEnv("AUTH_SECRET"));
}

export function getAdminSessionCookieName() {
  return ADMIN_SESSION_COOKIE;
}

export function getAdminSessionCookieOptions() {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_MAX_AGE,
  };
}

export async function signAdminSession(session: AdminSession) {
  return new SignJWT({
    adminId: session.adminId,
    email: session.email,
    name: session.name,
    role: session.role,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_MAX_AGE}s`)
    .sign(getSecretKey());
}

export async function verifyAdminSession(token?: string | null) {
  if (!token) return null;

  try {
    const { payload } = await jwtVerify(token, getSecretKey());

    if (
      typeof payload.adminId !== "string" ||
      typeof payload.email !== "string" ||
      typeof payload.name !== "string"
    ) {
      return null;
    }

    const role =
      typeof payload.role === "string" &&
      Object.values(AdminRole).includes(payload.role as AdminRole)
        ? (payload.role as AdminRole)
        : AdminRole.OWNER;

    return {
      adminId: payload.adminId,
      email: payload.email,
      name: payload.name,
      role,
    } satisfies AdminSession;
  } catch {
    return null;
  }
}

export function canViewVenueSalesInfo(session: Pick<AdminSession, "role">) {
  return session.role === AdminRole.OWNER || session.role === AdminRole.SALES;
}

export async function getAdminSession() {
  const cookieStore = await cookies();
  return verifyAdminSession(cookieStore.get(ADMIN_SESSION_COOKIE)?.value);
}

export async function getAdminSessionFromRequest(request: NextRequest) {
  return verifyAdminSession(request.cookies.get(ADMIN_SESSION_COOKIE)?.value);
}

export async function setAdminSessionCookie(session: AdminSession) {
  const cookieStore = await cookies();
  const token = await signAdminSession(session);

  cookieStore.set(ADMIN_SESSION_COOKIE, token, getAdminSessionCookieOptions());
}

export async function clearAdminSessionCookie() {
  const cookieStore = await cookies();
  cookieStore.delete(ADMIN_SESSION_COOKIE);
}
