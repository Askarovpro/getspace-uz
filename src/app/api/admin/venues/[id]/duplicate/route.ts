import { NextRequest, NextResponse } from "next/server";
import { getAdminSessionFromRequest } from "@/lib/server/admin-session";
import { duplicateAdminVenue } from "@/lib/server/venues";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function POST(request: NextRequest, context: RouteContext) {
  const session = await getAdminSessionFromRequest(request);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    const venueId = Number(id);

    if (!Number.isInteger(venueId) || venueId <= 0) {
      return NextResponse.json(
        { error: "Некорректный идентификатор площадки." },
        { status: 400 }
      );
    }

    const venue = await duplicateAdminVenue(venueId, session);
    return NextResponse.json({ venue }, { status: 201 });
  } catch (error) {
    if (
      error instanceof Error &&
      error.message === "DATABASE_URL is not configured."
    ) {
      return NextResponse.json(
        { error: "База данных ещё не настроена." },
        { status: 503 }
      );
    }

    console.error("Failed to duplicate venue.", error);
    return NextResponse.json(
      { error: "Не удалось скопировать площадку." },
      { status: 500 }
    );
  }
}
