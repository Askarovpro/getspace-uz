import { ZodError } from "zod";
import { NextRequest, NextResponse } from "next/server";
import { getAdminSessionFromRequest } from "@/lib/server/admin-session";
import {
  deleteEventOption,
  updateEventOption,
  updateEventOptionSchema,
} from "@/lib/server/event-options";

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
    const input = updateEventOptionSchema.parse(body);
    const eventOption = await updateEventOption(id, input);

    return NextResponse.json({ eventOption });
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json(
        { error: "Некорректные данные типа события." },
        { status: 400 }
      );
    }

    if (error instanceof Error && error.message === "EVENT_OPTION_NOT_FOUND") {
      return NextResponse.json(
        { error: "Тип события не найден." },
        { status: 404 }
      );
    }

    if (error instanceof Error && error.message === "EVENT_OPTION_NAME_EXISTS") {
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

    console.error("Failed to update event option.", error);
    return NextResponse.json(
      { error: "Не удалось обновить тип события." },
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
    await deleteEventOption(id);

    return NextResponse.json({ success: true });
  } catch (error) {
    if (error instanceof Error && error.message === "EVENT_OPTION_NOT_FOUND") {
      return NextResponse.json(
        { error: "Тип события не найден." },
        { status: 404 }
      );
    }

    if (error instanceof Error && error.message === "EVENT_OPTION_IN_USE") {
      return NextResponse.json(
        { error: "Нельзя удалить тип события, пока он используется в площадках." },
        { status: 409 }
      );
    }

    if (error instanceof Error && error.message === "EVENT_OPTION_ACTIVE") {
      return NextResponse.json(
        { error: "Сначала скройте тип события, затем удалите его." },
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

    console.error("Failed to delete event option.", error);
    return NextResponse.json(
      { error: "Не удалось удалить тип события." },
      { status: 500 }
    );
  }
}
