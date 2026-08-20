import { ZodError } from "zod";
import { NextRequest, NextResponse } from "next/server";
import { getAdminSessionFromRequest } from "@/lib/server/admin-session";
import {
  createEventOption,
  createEventOptionSchema,
  getAdminEventOptions,
} from "@/lib/server/event-options";

export async function GET(request: NextRequest) {
  const session = await getAdminSessionFromRequest(request);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const eventOptions = await getAdminEventOptions();
    return NextResponse.json({ eventOptions });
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

    console.error("Failed to load event options.", error);
    return NextResponse.json(
      { error: "Не удалось загрузить типы событий." },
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
    const input = createEventOptionSchema.parse(body);
    const eventOption = await createEventOption(input);

    return NextResponse.json({ eventOption }, { status: 201 });
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json(
        { error: "Некорректные данные типа события." },
        { status: 400 }
      );
    }

    if (
      error instanceof Error &&
      error.message === "EVENT_OPTION_NAME_EXISTS"
    ) {
      return NextResponse.json(
        { error: "Такой тип события уже существует." },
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

    console.error("Failed to create event option.", error);
    return NextResponse.json(
      { error: "Не удалось создать тип события." },
      { status: 500 }
    );
  }
}
