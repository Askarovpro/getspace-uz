import { ZodError } from "zod";
import { NextResponse } from "next/server";
import {
  createChatMessageSchema,
  createChatTurn,
  getPublicChatHistory,
} from "@/lib/server/chat-messages";
import { getClientIp, rateLimit } from "@/lib/server/rate-limit";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const visitorId = searchParams.get("visitorId")?.trim();
    if (!visitorId) {
      return NextResponse.json(
        { error: "visitorId ko'rsatilmagan." },
        { status: 400 }
      );
    }
    const conversation = await getPublicChatHistory(visitorId);
    return NextResponse.json({ conversation });
  } catch (error) {
    if (
      error instanceof Error &&
      error.message === "DATABASE_URL is not configured."
    ) {
      return NextResponse.json({ error: "Baza sozlanmagan." }, { status: 503 });
    }
    console.error("Failed to load chat history.", error);
    return NextResponse.json(
      { error: "Chat tarixini yuklab bo'lmadi." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const input = createChatMessageSchema.parse(body);

    const ip = getClientIp(request);
    const visitorGate = rateLimit(`chat:v:${input.visitorId}`, 12, 60_000);
    const ipGate = rateLimit(`chat:ip:${ip}`, 40, 60_000);
    if (!visitorGate.allowed || !ipGate.allowed) {
      const retryAfter = Math.max(
        visitorGate.retryAfterSeconds,
        ipGate.retryAfterSeconds
      );
      return NextResponse.json(
        { error: "Juda tez yubordingiz. Bir oz kuting." },
        { status: 429, headers: { "Retry-After": String(retryAfter) } }
      );
    }

    const result = await createChatTurn(input);
    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json(
        { error: "Xabar noto'g'ri formatda." },
        { status: 400 }
      );
    }
    if (error instanceof Error && error.message === "GATE_NOT_PASSED") {
      return NextResponse.json(
        { error: "Avval chat'ni boshlang." },
        { status: 403 }
      );
    }
    if (
      error instanceof Error &&
      error.message === "DATABASE_URL is not configured."
    ) {
      return NextResponse.json({ error: "Baza sozlanmagan." }, { status: 503 });
    }
    console.error("Failed to create chat message.", error);
    return NextResponse.json(
      { error: "Xabar yuborilmadi. Qaytadan urinib ko'ring." },
      { status: 500 }
    );
  }
}
