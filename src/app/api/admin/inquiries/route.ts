import { NextRequest, NextResponse } from "next/server";
import { getAdminSessionFromRequest } from "@/lib/server/admin-auth";
import { getAdminInquiries } from "@/lib/server/inquiries";

export async function GET(request: NextRequest) {
  const session = await getAdminSessionFromRequest(request);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const inquiries = await getAdminInquiries();
    return NextResponse.json({ inquiries });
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

    console.error("Failed to load admin inquiries.", error);
    return NextResponse.json(
      { error: "Не удалось загрузить заявки." },
      { status: 500 }
    );
  }
}
