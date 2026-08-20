import { ZodError } from "zod";
import { NextRequest, NextResponse } from "next/server";
import { getAdminSessionFromRequest } from "@/lib/server/admin-session";
import {
  deleteAmenity,
  updateAmenity,
  updateAmenitySchema,
} from "@/lib/server/amenities";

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
    const { name, nameI18n, iconKey } = updateAmenitySchema.parse(body);
    const amenity = await updateAmenity(id, name, iconKey, nameI18n);

    return NextResponse.json({ amenity });
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json(
        { error: "Некорректные данные удобства." },
        { status: 400 }
      );
    }

    if (error instanceof Error && error.message === "AMENITY_NOT_FOUND") {
      return NextResponse.json(
        { error: "Удобство не найдено." },
        { status: 404 }
      );
    }

    if (error instanceof Error && error.message === "AMENITY_NAME_EXISTS") {
      return NextResponse.json(
        { error: "Такое удобство уже существует." },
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

    console.error("Failed to update amenity.", error);
    return NextResponse.json(
      { error: "Не удалось обновить удобство." },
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
    await deleteAmenity(id);

    return NextResponse.json({ success: true });
  } catch (error) {
    if (error instanceof Error && error.message === "AMENITY_NOT_FOUND") {
      return NextResponse.json(
        { error: "Удобство не найдено." },
        { status: 404 }
      );
    }

    if (error instanceof Error && error.message === "AMENITY_IN_USE") {
      return NextResponse.json(
        { error: "Нельзя удалить удобство, пока оно используется в площадках." },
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

    console.error("Failed to delete amenity.", error);
    return NextResponse.json(
      { error: "Не удалось удалить удобство." },
      { status: 500 }
    );
  }
}
