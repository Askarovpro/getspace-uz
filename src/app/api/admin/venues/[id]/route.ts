import { ZodError } from "zod";
import { NextRequest, NextResponse } from "next/server";
import { getAdminSessionFromRequest } from "@/lib/server/admin-session";
import { updateAdminVenue, updateAdminVenueSchema } from "@/lib/server/venues";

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
    const venueId = Number(id);

    if (!Number.isInteger(venueId) || venueId <= 0) {
      return NextResponse.json(
        { error: "Некорректный идентификатор площадки." },
        { status: 400 }
      );
    }

    const body = await request.json();
    const input = updateAdminVenueSchema.parse(body);
    const venue = await updateAdminVenue(venueId, input, session);

    return NextResponse.json({ venue });
  } catch (error) {
    if (error instanceof ZodError) {
      const fieldErrors = error.issues.map((e) => `${e.path.join(".")}: ${e.message}`);
      return NextResponse.json(
        { error: `Некорректные данные: ${fieldErrors.join("; ")}` },
        { status: 400 }
      );
    }

    if (
      error instanceof Error &&
      error.message === "VENUE_CATEGORY_NOT_FOUND"
    ) {
      return NextResponse.json(
        { error: "Выбранная категория не найдена." },
        { status: 404 }
      );
    }

    if (error instanceof Error && error.message === "VENUE_SALES_FORBIDDEN") {
      return NextResponse.json(
        { error: "Sotuvchilar ma'lumotlarini saqlashga ruxsat yo‘q." },
        { status: 403 }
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

    console.error("Failed to update venue.", error);
    return NextResponse.json(
      { error: "Не удалось обновить площадку." },
      { status: 500 }
    );
  }
}
