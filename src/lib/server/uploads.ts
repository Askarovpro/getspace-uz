import { mkdir, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import {
  getManagedThumbnailUrl,
  getManagedUploadVariants,
  isManagedUploadUrl,
} from "@/lib/upload-urls";

const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;
const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
]);

type UploadPurpose = "cover" | "gallery";

const VARIANT_PRESETS: Record<
  UploadPurpose,
  {
    maxDimension: number;
    quality: number;
    thumbDimension: number;
    thumbQuality: number;
  }
> = {
  cover: {
    maxDimension: 2200,
    quality: 84,
    thumbDimension: 560,
    thumbQuality: 72,
  },
  gallery: {
    maxDimension: 1600,
    quality: 76,
    thumbDimension: 420,
    thumbQuality: 64,
  },
};

export interface UploadedImageResult {
  url: string;
  thumbnailUrl: string;
  width: number;
  height: number;
  originalBytes: number;
  compressedBytes: number;
  purpose: UploadPurpose;
}

export function getManagedUploadsDirectory() {
  return path.join(process.cwd(), "public", "uploads", "venues");
}

function getDatedDirectoryParts() {
  const now = new Date();
  const year = String(now.getFullYear());
  const month = String(now.getMonth() + 1).padStart(2, "0");

  return { year, month };
}

function validateImageFile(file: File) {
  if (!ALLOWED_MIME_TYPES.has(file.type)) {
    throw new Error("UNSUPPORTED_IMAGE_TYPE");
  }

  if (file.size > MAX_UPLOAD_BYTES) {
    throw new Error("IMAGE_TOO_LARGE");
  }
}

function toAbsoluteManagedPath(url: string) {
  return path.join(process.cwd(), "public", url.replace(/^\//, ""));
}

export async function compressAndStoreImage(
  file: File,
  purpose: UploadPurpose
): Promise<UploadedImageResult> {
  validateImageFile(file);

  const originalBuffer = Buffer.from(await file.arrayBuffer());
  const preset = VARIANT_PRESETS[purpose];
  const image = sharp(originalBuffer, { failOn: "none" }).rotate();
  const outputBuffer = await image
    .resize({
      width: preset.maxDimension,
      height: preset.maxDimension,
      fit: "inside",
      withoutEnlargement: true,
    })
    .webp({
      quality: preset.quality,
      effort: 5,
    })
    .toBuffer();
  const thumbnailBuffer = await sharp(originalBuffer, { failOn: "none" })
    .rotate()
    .resize({
      width: preset.thumbDimension,
      height: preset.thumbDimension,
      fit: "inside",
      withoutEnlargement: true,
    })
    .webp({
      quality: preset.thumbQuality,
      effort: 5,
    })
    .toBuffer();
  const processedMetadata = await sharp(outputBuffer).metadata();

  const { year, month } = getDatedDirectoryParts();
  const directory = path.join(getManagedUploadsDirectory(), year, month);
  const baseName = `${Date.now()}-${crypto.randomUUID()}`;
  const fileName = `${baseName}.webp`;
  const thumbnailFileName = `${baseName}.thumb.webp`;
  const absolutePath = path.join(directory, fileName);
  const thumbnailAbsolutePath = path.join(directory, thumbnailFileName);

  await mkdir(directory, { recursive: true });
  await Promise.all([
    writeFile(absolutePath, outputBuffer),
    writeFile(thumbnailAbsolutePath, thumbnailBuffer),
  ]);

  const url = `/uploads/venues/${year}/${month}/${fileName}`;
  const thumbnailUrl = getManagedThumbnailUrl(url);

  return {
    url,
    thumbnailUrl,
    width: processedMetadata.width ?? 0,
    height: processedMetadata.height ?? 0,
    originalBytes: originalBuffer.byteLength,
    compressedBytes: outputBuffer.byteLength,
    purpose,
  };
}

export async function removeManagedUploadFiles(urls: string[]) {
  const managedUrls = [...new Set(urls.filter(isManagedUploadUrl))];

  await Promise.all(
    managedUrls.flatMap((url) =>
      getManagedUploadVariants(url).map((variantUrl) =>
        rm(toAbsoluteManagedPath(variantUrl), { force: true })
      )
    )
  );
}
