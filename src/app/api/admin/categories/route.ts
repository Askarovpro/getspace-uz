import { ZodError } from "zod";
import { NextRequest, NextResponse } from "next/server";
import { getAdminSessionFromRequest } from "@/lib/server/admin-session";
import {
  createVenueCategory,
  createVenueCategorySchema,
  getAdminVenueCategories,
} from "@/lib/server/categories";

export async function GET(request: NextRequest) {
  const session = await getAdminSessionFromRequest(request);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const categories = await getAdminVenueCategories();
    return NextResponse.json({ categories });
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

    console.error("Failed to load venue categories.", error);
    return NextResponse.json(
      { error: "Не удалось загрузить категории площадок." },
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
    const input = createVenueCategorySchema.parse(body);
    const category = await createVenueCategory(input);

    return NextResponse.json({ category }, { status: 201 });
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json(
        { error: "Некорректные данные категории." },
        { status: 400 }
      );
    }

    if (
      error instanceof Error &&
      error.message === "VENUE_CATEGORY_NAME_EXISTS"
    ) {
      return NextResponse.json(
        { error: "Такая категория уже существует." },
        { status: 409 }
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

    console.error("Failed to create venue category.", error);
    return NextResponse.json(
      { error: "Не удалось создать категорию." },
      { status: 500 }
    );
  }
}
