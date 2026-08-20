import { NextRequest, NextResponse } from "next/server";
import { getAdminSessionFromRequest } from "@/lib/server/admin-auth";
import { getAdminDashboardSnapshot } from "@/lib/server/inquiries";

export async function GET(request: NextRequest) {
  const session = await getAdminSessionFromRequest(request);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const data = await getAdminDashboardSnapshot();
    return NextResponse.json(data);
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

    console.error("Failed to load admin dashboard snapshot.", error);
    return NextResponse.json(
      { error: "Не удалось загрузить данные админки." },
      { status: 500 }
    );
  }
}
