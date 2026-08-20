import { ZodError } from "zod";
import { NextResponse } from "next/server";
import {
  createVenueReview,
  createVenueReviewSchema,
} from "@/lib/server/reviews";
import { getClientIp, rateLimit } from "@/lib/server/rate-limit";
import {
  isBodyTooLarge,
  payloadTooLargeResponse,
  tooManyRequestsResponse,
} from "@/lib/server/request-guards";

const MAX_REVIEW_BODY_BYTES = 24 * 1024;

export async function POST(request: Request) {
  try {
    if (isBodyTooLarge(request, MAX_REVIEW_BODY_BYTES)) {
      return payloadTooLargeResponse();
    }

    const body = await request.json();
    const input = createVenueReviewSchema.parse(body);
    const ip = getClientIp(request);
    const ipGate = rateLimit(`review:ip:${ip}`, 5, 60_000);
    const phoneGate = rateLimit(`review:phone:${input.phone.trim()}`, 2, 60_000);

    if (!ipGate.allowed || !phoneGate.allowed) {
      return tooManyRequestsResponse("Juda tez yubordingiz. Bir oz kuting.", [
        ipGate,
        phoneGate,
      ]);
    }

    const review = await createVenueReview(input);

    return NextResponse.json({ review }, { status: 201 });
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json(
        { error: "Sharh ma’lumotlari noto‘g‘ri yuborildi." },
        { status: 400 }
      );
    }

    if (error instanceof Error && error.message === "VENUE_NOT_FOUND") {
      return NextResponse.json(
        { error: "Joy topilmadi." },
        { status: 404 }
      );
    }

    if (
      error instanceof Error &&
      error.message === "DATABASE_URL is not configured."
    ) {
      return NextResponse.json(
        { error: "Baza hali sozlanmagan." },
        { status: 503 }
      );
    }

    console.error("Failed to create venue review.", error);
    return NextResponse.json(
      { error: "Sharhni yuborib bo‘lmadi." },
      { status: 500 }
    );
  }
}
