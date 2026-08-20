import { ZodError } from "zod";
import { NextResponse } from "next/server";
import {
  startChatConversation,
  startChatSchema,
} from "@/lib/server/chat-messages";
import { getClientIp, rateLimit } from "@/lib/server/rate-limit";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const input = startChatSchema.parse(body);

    const ip = getClientIp(request);
    const visitorGate = rateLimit(`start:v:${input.visitorId}`, 3, 60_000);
    const ipGate = rateLimit(`start:ip:${ip}`, 10, 60_000);

    if (!visitorGate.allowed || !ipGate.allowed) {
      const retryAfter = Math.max(
        visitorGate.retryAfterSeconds,
        ipGate.retryAfterSeconds
      );
      return NextResponse.json(
        { error: "Juda tez urinyapsiz. Bir oz kuting." },
        {
          status: 429,
          headers: { "Retry-After": String(retryAfter) },
        }
      );
    }

    const result = await startChatConversation(input);
    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json(
        { error: "Formada xato ma'lumot bor." },
        { status: 400 }
      );
    }
    if (error instanceof Error && error.message === "INVALID_PHONE") {
      return NextResponse.json(
        { error: "Telefon raqami noto'g'ri. +998 bilan to'g'ri 9 raqam yozing." },
        { status: 400 }
      );
    }
    if (
      error instanceof Error &&
      error.message === "DATABASE_URL is not configured."
    ) {
      return NextResponse.json({ error: "Baza sozlanmagan." }, { status: 503 });
    }
    console.error("Failed to start chat.", error);
    return NextResponse.json({ error: "Chat'ni boshlab bo'lmadi." }, { status: 500 });
  }
}
