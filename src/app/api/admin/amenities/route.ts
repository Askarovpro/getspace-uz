import { ZodError } from "zod";
import { NextRequest, NextResponse } from "next/server";
import { getAdminSessionFromRequest } from "@/lib/server/admin-session";
import {
  createAmenity,
  createAmenitySchema,
  getAdminAmenities,
} from "@/lib/server/amenities";

export async function GET(request: NextRequest) {
  const session = await getAdminSessionFromRequest(request);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const amenities = await getAdminAmenities();
    return NextResponse.json({ amenities });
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

    console.error("Failed to load admin amenities.", error);
    return NextResponse.json(
      { error: "Не удалось загрузить удобства." },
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
    const { name, nameI18n, iconKey } = createAmenitySchema.parse(body);
    const amenity = await createAmenity(name, iconKey, nameI18n);

    return NextResponse.json({ amenity }, { status: 201 });
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json(
        { error: "Некорректные данные удобства." },
        { status: 400 }
      );
    }

    if (
      error instanceof Error &&
      error.message === "AMENITY_NAME_EXISTS"
    ) {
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

    console.error("Failed to create amenity.", error);
    return NextResponse.json(
      { error: "Не удалось создать удобство." },
      { status: 500 }
    );
  }
}
