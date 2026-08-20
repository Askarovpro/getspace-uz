import { NextRequest, NextResponse } from "next/server";
import { getAdminSessionFromRequest } from "@/lib/server/admin-session";
import { getAdminVenueReviews } from "@/lib/server/reviews";

export async function GET(request: NextRequest) {
  const session = await getAdminSessionFromRequest(request);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const reviews = await getAdminVenueReviews();
    return NextResponse.json({ reviews });
  } catch (error) {
    if (
      error instanceof Error &&
      error.message === "DATABASE_URL is not configured."
    ) {
      return NextResponse.json(
        { error: "Baza hali sozlanmagan." },
        { status: 503 }
      );
    }

    console.error("Failed to load admin reviews.", error);
    return NextResponse.json(
      { error: "Sharhlarni yuklab bo‘lmadi." },
      { status: 500 }
    );
  }
}
