import { z, ZodError } from "zod";
import { NextResponse } from "next/server";
import {
  authenticateAdmin,
  getAdminSessionCookieName,
  getAdminSessionCookieOptions,
  signAdminSession,
} from "@/lib/server/admin-auth";
import { getClientIp, rateLimit } from "@/lib/server/rate-limit";
import {
  isBodyTooLarge,
  payloadTooLargeResponse,
  tooManyRequestsResponse,
} from "@/lib/server/request-guards";

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1).max(256),
});

const MAX_LOGIN_BODY_BYTES = 8 * 1024;

export async function POST(request: Request) {
  try {
    if (isBodyTooLarge(request, MAX_LOGIN_BODY_BYTES)) {
      return payloadTooLargeResponse();
    }

    const body = await request.json();
    const { email, password } = loginSchema.parse(body);
    const normalizedEmail = email.trim().toLowerCase();
    const ip = getClientIp(request);
    const ipGate = rateLimit(`admin-login:ip:${ip}`, 8, 60_000);
    const accountGate = rateLimit(
      `admin-login:account:${normalizedEmail}`,
      5,
      60_000
    );

    if (!ipGate.allowed || !accountGate.allowed) {
      return tooManyRequestsResponse("Too many login attempts.", [
        ipGate,
        accountGate,
      ]);
    }

    const session = await authenticateAdmin(email, password);

    if (!session) {
      return NextResponse.json(
        { error: "Неверный email или пароль." },
        { status: 401 }
      );
    }

    const response = NextResponse.json({ session });
    const token = await signAdminSession(session);
    response.cookies.set(
      getAdminSessionCookieName(),
      token,
      getAdminSessionCookieOptions()
    );

    return response;
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json(
        { error: "Неверные данные для входа." },
        { status: 400 }
      );
    }

    if (
      error instanceof Error &&
      error.message === "DATABASE_URL is not configured."
    ) {
      return NextResponse.json(
        { error: "База данных ещё не настроена." },
        { status: 503 }
      );
    }

    console.error("Failed to authenticate admin.", error);
    return NextResponse.json(
      { error: "Не удалось выполнить вход." },
      { status: 500 }
    );
  }
}
