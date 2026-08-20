import { ZodError } from "zod";
import { NextResponse } from "next/server";
import { createInquiry, createInquirySchema } from "@/lib/server/inquiries";
import { getClientIp, rateLimit } from "@/lib/server/rate-limit";
import {
  isBodyTooLarge,
  payloadTooLargeResponse,
  tooManyRequestsResponse,
} from "@/lib/server/request-guards";

const MAX_INQUIRY_BODY_BYTES = 16 * 1024;

export async function POST(request: Request) {
  try {
    if (isBodyTooLarge(request, MAX_INQUIRY_BODY_BYTES)) {
      return payloadTooLargeResponse();
    }

    const body = await request.json();
    const input = createInquirySchema.parse(body);
    const ip = getClientIp(request);
    const ipGate = rateLimit(`inquiry:ip:${ip}`, 8, 60_000);
    const phoneGate = rateLimit(`inquiry:phone:${input.phone.trim()}`, 3, 60_000);

    if (!ipGate.allowed || !phoneGate.allowed) {
      return tooManyRequestsResponse("Juda tez urinyapsiz. Bir oz kuting.", [
        ipGate,
        phoneGate,
      ]);
    }

    const inquiry = await createInquiry(input);

    return NextResponse.json({ inquiry }, { status: 201 });
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json(
        { error: "Неверные данные заявки." },
        { status: 400 }
      );
    }

    if (error instanceof Error && error.message === "Venue not found.") {
      return NextResponse.json(
        { error: "Площадка не найдена." },
        { status: 404 }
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

    console.error("Failed to create inquiry.", error);
    return NextResponse.json(
      { error: "Не удалось отправить заявку." },
      { status: 500 }
    );
  }
}
