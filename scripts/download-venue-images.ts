import { loadEnvConfig } from "@next/env";
import { PrismaClient } from "@prisma/client";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

loadEnvConfig(process.cwd());

const prisma = new PrismaClient();

const UPLOADS_DIR = path.join(process.cwd(), "public", "uploads", "venues");

const GALLERY_PRESET = {
  maxDimension: 1600,
  quality: 76,
  thumbDimension: 420,
  thumbQuality: 64,
};

async function downloadBuffer(url: string): Promise<Buffer | null> {
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(30000) });
    if (!res.ok) return null;
    return Buffer.from(await res.arrayBuffer());
  } catch {
    return null;
  }
}

async function compressAndSave(
  originalBuffer: Buffer,
  directory: string,
  baseName: string
): Promise<{ url: string; bytes: number } | null> {
  try {
    const image = sharp(originalBuffer, { failOn: "none" }).rotate();

    const outputBuffer = await image
      .resize({
        width: GALLERY_PRESET.maxDimension,
        height: GALLERY_PRESET.maxDimension,
        fit: "inside",
        withoutEnlargement: true,
      })
      .webp({ quality: GALLERY_PRESET.quality, effort: 4 })
      .toBuffer();

    const thumbBuffer = await sharp(originalBuffer, { failOn: "none" })
      .rotate()
      .resize({
        width: GALLERY_PRESET.thumbDimension,
        height: GALLERY_PRESET.thumbDimension,
        fit: "inside",
        withoutEnlargement: true,
      })
      .webp({ quality: GALLERY_PRESET.thumbQuality, effort: 4 })
      .toBuffer();

    const fileName = `${baseName}.webp`;
    const thumbFileName = `${baseName}.thumb.webp`;

    await mkdir(directory, { recursive: true });
    await Promise.all([
      writeFile(path.join(directory, fileName), outputBuffer),
      writeFile(path.join(directory, thumbFileName), thumbBuffer),
    ]);

    const relativeDir = directory.replace(path.join(process.cwd(), "public"), "");
    const url = `${relativeDir}/${fileName}`;

    return { url, bytes: outputBuffer.byteLength };
  } catch {
    return null;
  }
}

async function main() {
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL is not configured.");
  }

  const venues = await prisma.venue.findMany({
    include: { gallery: { orderBy: { sortOrder: "asc" } } },
  });

  console.log(`Found ${venues.length} venues to process.\n`);

  let totalImages = 0;
  let totalBytes = 0;
  let failed = 0;

  const dir = path.join(UPLOADS_DIR, "imported");

  for (const venue of venues) {
    const externalUrls = [
      ...(venue.imageUrl && !venue.imageUrl.startsWith("/uploads/") ? [venue.imageUrl] : []),
      ...venue.gallery
        .filter((img) => !img.url.startsWith("/uploads/"))
        .map((img) => img.url),
    ];

    if (externalUrls.length === 0) {
      console.log(`[skip] ${venue.name} — already local`);
      continue;
    }

    console.log(`[${venue.id}] ${venue.name} — ${externalUrls.length} images`);

    const newGalleryUrls: { oldUrl: string; newUrl: string }[] = [];

    for (let i = 0; i < venue.gallery.length; i++) {
      const img = venue.gallery[i];

      if (img.url.startsWith("/uploads/")) {
        console.log(`  [${i + 1}] already local, skip`);
        continue;
      }

      const baseName = `v${venue.id}-${i}-${Date.now()}`;
      const buf = await downloadBuffer(img.url);

      if (!buf) {
        console.log(`  [${i + 1}] FAILED to download`);
        failed++;
        continue;
      }

      const result = await compressAndSave(buf, dir, baseName);

      if (!result) {
        console.log(`  [${i + 1}] FAILED to compress`);
        failed++;
        continue;
      }

      newGalleryUrls.push({ oldUrl: img.url, newUrl: result.url });
      totalBytes += result.bytes;
      totalImages++;

      console.log(`  [${i + 1}] ${(buf.byteLength / 1024).toFixed(0)}KB → ${(result.bytes / 1024).toFixed(0)}KB webp`);
    }

    // Update gallery URLs in DB
    for (const { oldUrl, newUrl } of newGalleryUrls) {
      await prisma.venueImage.updateMany({
        where: { venueId: venue.id, url: oldUrl },
        data: { url: newUrl },
      });
    }

    // Update cover imageUrl (use first gallery image)
    const firstLocal = newGalleryUrls[0]?.newUrl;
    if (firstLocal) {
      await prisma.venue.update({
        where: { id: venue.id },
        data: { imageUrl: firstLocal },
      });
    }
  }

  console.log(`\nDone!`);
  console.log(`  Images: ${totalImages} downloaded & compressed`);
  console.log(`  Total size: ${(totalBytes / 1024 / 1024).toFixed(1)}MB`);
  console.log(`  Failed: ${failed}`);
}

main()
  .catch((error) => {
    console.error(error instanceof Error ? error.message : "Failed.");
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
