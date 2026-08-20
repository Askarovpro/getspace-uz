import { ZodError } from "zod";
import { NextResponse } from "next/server";
import { createLeadInquiry, createLeadInquirySchema } from "@/lib/server/inquiries";
import { getClientIp, rateLimit } from "@/lib/server/rate-limit";
import {
  isBodyTooLarge,
  payloadTooLargeResponse,
  tooManyRequestsResponse,
} from "@/lib/server/request-guards";

const MAX_LEAD_BODY_BYTES = 8 * 1024;

export async function POST(request: Request) {
  try {
    if (isBodyTooLarge(request, MAX_LEAD_BODY_BYTES)) {
      return payloadTooLargeResponse();
    }

    const body = await request.json();
    const input = createLeadInquirySchema.parse(body);
    const ip = getClientIp(request);
    const ipGate = rateLimit(`lead:ip:${ip}`, 8, 60_000);
    const phoneGate = rateLimit(`lead:phone:${input.phone.trim()}`, 3, 60_000);

    if (!ipGate.allowed || !phoneGate.allowed) {
      return tooManyRequestsResponse("Juda tez urinyapsiz. Bir oz kuting.", [
        ipGate,
        phoneGate,
      ]);
    }

    await createLeadInquiry(input);

    return NextResponse.json({ ok: true }, { status: 201 });
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json(
        { error: "Ma'lumotlarni to'g'ri kiriting." },
        { status: 400 }
      );
    }

    if (
      error instanceof Error &&
      error.message === "DATABASE_URL is not configured."
    ) {
      return NextResponse.json(
        { error: "Ma'lumotlar bazasi sozlanmagan." },
        { status: 503 }
      );
    }

    console.error("Failed to create lead.", error);
    return NextResponse.json(
      { error: "Arizani yuborib bo'lmadi." },
      { status: 500 }
    );
  }
}
