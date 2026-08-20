import { ZodError } from "zod";
import { NextRequest, NextResponse } from "next/server";
import {
  updateInquiryStatus,
  updateInquiryStatusSchema,
} from "@/lib/server/inquiries";
import { getAdminSessionFromRequest } from "@/lib/server/admin-auth";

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
    const inquiryId = Number(id);

    if (!Number.isInteger(inquiryId) || inquiryId <= 0) {
      return NextResponse.json(
        { error: "Некорректный идентификатор заявки." },
        { status: 400 }
      );
    }

    const body = await request.json();
    const { status } = updateInquiryStatusSchema.parse(body);
    const inquiry = await updateInquiryStatus(inquiryId, status);

    return NextResponse.json({ inquiry });
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json(
        { error: "Некорректный статус заявки." },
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

    console.error("Failed to update inquiry status.", error);
    return NextResponse.json(
      { error: "Не удалось обновить статус заявки." },
      { status: 500 }
    );
  }
}
