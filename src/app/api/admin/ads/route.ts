import { ZodError } from "zod";
import { NextRequest, NextResponse } from "next/server";
import { getAdminSessionFromRequest } from "@/lib/server/admin-session";
import {
  createAdBanner,
  createAdBannerSchema,
  getAdminAdBanners,
} from "@/lib/server/ads";

export async function GET(request: NextRequest) {
  const session = await getAdminSessionFromRequest(request);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const banners = await getAdminAdBanners();
    return NextResponse.json({ banners });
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

    console.error("Failed to load ad banners.", error);
    return NextResponse.json(
      { error: "Не удалось загрузить рекламные баннеры." },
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
    const input = createAdBannerSchema.parse(body);
    const banner = await createAdBanner(input);

    return NextResponse.json({ banner }, { status: 201 });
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
      error.message === "DATABASE_URL is not configured."
    ) {
      return NextResponse.json(
        { error: "База данных ещё не настроена." },
        { status: 503 }
      );
    }

    console.error("Failed to create ad banner.", error);
    return NextResponse.json(
      { error: "Не удалось создать рекламный баннер." },
      { status: 500 }
    );
  }
}
