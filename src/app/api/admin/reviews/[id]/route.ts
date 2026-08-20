import { ZodError } from "zod";
import { NextRequest, NextResponse } from "next/server";
import { getAdminSessionFromRequest } from "@/lib/server/admin-session";
import {
  updateVenueReviewStatus,
  updateVenueReviewStatusSchema,
} from "@/lib/server/reviews";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  const session = await getAdminSessionFromRequest(request);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    const body = await request.json();
    const input = updateVenueReviewStatusSchema.parse(body);
    const review = await updateVenueReviewStatus(id, input);

    return NextResponse.json({ review });
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json(
        { error: "Sharh statusi noto‘g‘ri yuborildi." },
        { status: 400 }
      );
    }

    if (error instanceof Error && error.message === "REVIEW_NOT_FOUND") {
      return NextResponse.json(
        { error: "Sharh topilmadi." },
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

    console.error("Failed to update venue review.", error);
    return NextResponse.json(
      { error: "Sharh statusini saqlab bo‘lmadi." },
      { status: 500 }
    );
  }
}
