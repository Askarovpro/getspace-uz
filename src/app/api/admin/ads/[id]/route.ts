import { ZodError } from "zod";
import { NextRequest, NextResponse } from "next/server";
import { getAdminSessionFromRequest } from "@/lib/server/admin-session";
import {
  deleteAdBanner,
  updateAdBanner,
  updateAdBannerSchema,
} from "@/lib/server/ads";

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
    const input = updateAdBannerSchema.parse(body);
    const banner = await updateAdBanner(id, input);

    return NextResponse.json({ banner });
  } catch (error) {
    if (error instanceof ZodError) {
      const fieldErrors = error.issues.map((issue) => `${issue.path.join(".")}: ${issue.message}`);
      return NextResponse.json(
        { error: `Некорректные данные баннера: ${fieldErrors.join("; ")}` },
        { status: 400 }
      );
    }

    if (
      error instanceof Error &&
      error.message === "AD_BANNER_NOT_FOUND"
    ) {
      return NextResponse.json(
        { error: "Рекламный баннер не найден." },
        { status: 404 }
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

    console.error("Failed to update ad banner.", error);
    return NextResponse.json(
      { error: "Не удалось обновить рекламный баннер." },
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
    await deleteAdBanner(id);

    return NextResponse.json({ success: true });
  } catch (error) {
    if (
      error instanceof Error &&
      error.message === "AD_BANNER_NOT_FOUND"
    ) {
      return NextResponse.json(
        { error: "Рекламный баннер не найден." },
        { status: 404 }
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

    console.error("Failed to delete ad banner.", error);
    return NextResponse.json(
      { error: "Не удалось удалить рекламный баннер." },
      { status: 500 }
    );
  }
}
