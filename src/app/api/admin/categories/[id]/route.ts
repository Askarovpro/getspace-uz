import { ZodError } from "zod";
import { NextRequest, NextResponse } from "next/server";
import { getAdminSessionFromRequest } from "@/lib/server/admin-session";
import {
  deleteVenueCategory,
  updateVenueCategory,
  updateVenueCategorySchema,
} from "@/lib/server/categories";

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
    const input = updateVenueCategorySchema.parse(body);
    const category = await updateVenueCategory(id, input);

    return NextResponse.json({ category });
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json(
        { error: "Некорректные данные категории." },
        { status: 400 }
      );
    }

    if (
      error instanceof Error &&
      error.message === "VENUE_CATEGORY_NOT_FOUND"
    ) {
      return NextResponse.json(
        { error: "Категория не найдена." },
        { status: 404 }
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

    console.error("Failed to update venue category.", error);
    return NextResponse.json(
      { error: "Не удалось обновить категорию." },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest, context: RouteContext) {
  const session = await getAdminSessionFromRequest(request);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    await deleteVenueCategory(id);

    return NextResponse.json({ success: true });
  } catch (error) {
    if (
      error instanceof Error &&
      error.message === "VENUE_CATEGORY_NOT_FOUND"
    ) {
      return NextResponse.json(
        { error: "Категория не найдена." },
        { status: 404 }
      );
    }

    if (
      error instanceof Error &&
      error.message === "VENUE_CATEGORY_IN_USE"
    ) {
      return NextResponse.json(
        { error: "Нельзя удалить категорию, пока она используется в площадках." },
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

    console.error("Failed to delete venue category.", error);
    return NextResponse.json(
      { error: "Не удалось удалить категорию." },
      { status: 500 }
    );
  }
}
