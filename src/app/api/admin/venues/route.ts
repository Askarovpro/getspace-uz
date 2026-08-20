import { ZodError } from "zod";
import { NextRequest, NextResponse } from "next/server";
import { getAdminSessionFromRequest } from "@/lib/server/admin-session";
import { canViewVenueSalesInfo } from "@/lib/server/admin-session";
import { getAmenityOptions } from "@/lib/server/amenities";
import { getVenueCategoryOptions } from "@/lib/server/categories";
import { getActiveEventOptions } from "@/lib/server/event-options";
import {
  createAdminVenue,
  createAdminVenueSchema,
  getAdminVenues,
} from "@/lib/server/venues";

export async function GET(request: NextRequest) {
  const session = await getAdminSessionFromRequest(request);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const [venues, amenityOptions, categoryOptions, eventOptions] = await Promise.all([
      getAdminVenues(session),
      Promise.resolve(getAmenityOptions()),
      getVenueCategoryOptions(),
      getActiveEventOptions(),
    ]);
    return NextResponse.json({
      venues,
      amenityOptions,
      categoryOptions,
      eventOptions: eventOptions.map((eventOption) => eventOption.name),
      permissions: {
        canViewVenueSalesInfo: canViewVenueSalesInfo(session),
      },
    });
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

    console.error("Failed to load admin venues.", error);
    return NextResponse.json(
      { error: "Не удалось загрузить площадки." },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  const session = await getAdminSessionFromRequest(request);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const input = createAdminVenueSchema.parse(body);
    const venue = await createAdminVenue(input, session);

    return NextResponse.json({ venue }, { status: 201 });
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

    console.error("Failed to create venue.", error);
    return NextResponse.json(
      { error: "Не удалось создать площадку." },
      { status: 500 }
    );
  }
}
