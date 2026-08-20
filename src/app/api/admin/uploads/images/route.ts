import { NextRequest, NextResponse } from "next/server";
import { getAdminSessionFromRequest } from "@/lib/server/admin-session";
import { compressAndStoreImage } from "@/lib/server/uploads";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  const session = await getAdminSessionFromRequest(request);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const formData = await request.formData();
    const rawPurpose = formData.get("purpose");
    const purpose = rawPurpose === "cover" ? "cover" : "gallery";
    const files = formData
      .getAll("files")
      .filter((entry): entry is File => entry instanceof File);

    if (files.length === 0) {
      return NextResponse.json(
        { error: "Файлы не выбраны." },
        { status: 400 }
      );
    }

    if (files.length > 10) {
      return NextResponse.json(
        { error: "Можно загрузить не больше 10 изображений за раз." },
        { status: 400 }
      );
    }

    const images = await Promise.all(
      files.map((file) => compressAndStoreImage(file, purpose))
    );

    return NextResponse.json({ images }, { status: 201 });
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === "UNSUPPORTED_IMAGE_TYPE") {
        return NextResponse.json(
          { error: "Поддерживаются только JPG, PNG, WebP и AVIF." },
          { status: 400 }
        );
      }

      if (error.message === "IMAGE_TOO_LARGE") {
        return NextResponse.json(
          { error: "Размер файла должен быть меньше 10 МБ." },
          { status: 400 }
        );
      }
    }

    console.error("Failed to upload admin images.", error);
    return NextResponse.json(
      { error: "Не удалось загрузить изображения." },
      { status: 500 }
    );
  }
}
