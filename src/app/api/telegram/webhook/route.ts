import { NextResponse } from "next/server";
import { createTelegramChatReply } from "@/lib/server/chat-messages";
import {
  getTelegramIncomingReply,
  validateTelegramWebhookRequest,
} from "@/lib/server/telegram";

export async function POST(request: Request) {
  if (!validateTelegramWebhookRequest(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const update = await request.json();
    const reply = getTelegramIncomingReply(update);
    if (!reply) {
      return NextResponse.json({ ok: true, status: "ignored" });
    }
    const result = await createTelegramChatReply(reply);
    return NextResponse.json({ ok: true, status: result.status });
  } catch (error) {
    console.error("Telegram webhook failed.", error);
    return NextResponse.json(
      { error: "Telegram webhook processing failed." },
      { status: 500 }
    );
  }
}
