import { loadEnvConfig } from "@next/env";
import { PrismaClient } from "@prisma/client";
import { readdir, stat } from "node:fs/promises";
import path from "node:path";
import { getManagedOriginalUrl, isManagedUploadUrl } from "../src/lib/upload-urls";
import {
  getManagedUploadsDirectory,
  removeManagedUploadFiles,
} from "../src/lib/server/uploads";

const DEFAULT_MIN_AGE_HOURS = 24;
const DRY_RUN_FLAG = "--dry-run";
const MIN_AGE_ARG_PREFIX = "--min-age-hours=";

loadEnvConfig(process.cwd());

function readMinAgeHours() {
  const minAgeArgument = process.argv.find((argument) =>
    argument.startsWith(MIN_AGE_ARG_PREFIX)
  );
  const rawValue =
    minAgeArgument?.slice(MIN_AGE_ARG_PREFIX.length) ??
    process.env.UPLOAD_CLEANUP_MIN_AGE_HOURS ??
    String(DEFAULT_MIN_AGE_HOURS);
  const value = Number(rawValue);

  if (!Number.isFinite(value) || value <= 0) {
    throw new Error("MIN_AGE_HOURS must be a positive number.");
  }

  return value;
}

function toManagedUrl(absolutePath: string) {
  const relativePath = path.relative(path.join(process.cwd(), "public"), absolutePath);
  return `/${relativePath.split(path.sep).join("/")}`;
}

async function collectManagedFilesystemEntries(rootDirectory: string) {
  const queue = [rootDirectory];
  const uploads = new Map<string, number>();

  while (queue.length > 0) {
    const currentDirectory = queue.pop();

    if (!currentDirectory) {
      continue;
    }

    const entries = await readdir(currentDirectory, { withFileTypes: true });

    for (const entry of entries) {
      const absolutePath = path.join(currentDirectory, entry.name);

      if (entry.isDirectory()) {
        queue.push(absolutePath);
        continue;
      }

      if (!entry.isFile() || !entry.name.endsWith(".webp")) {
        continue;
      }

      const url = toManagedUrl(absolutePath);

      if (!isManagedUploadUrl(url)) {
        continue;
      }

      const fileStats = await stat(absolutePath);
      const originalUrl = getManagedOriginalUrl(url);
      const currentTimestamp = uploads.get(originalUrl) ?? 0;

      uploads.set(originalUrl, Math.max(currentTimestamp, fileStats.mtimeMs));
    }
  }

  return uploads;
}

async function getReferencedManagedUploads(prisma: PrismaClient) {
  const [coverImages, galleryImages] = await Promise.all([
    prisma.venue.findMany({
      where: {
        imageUrl: {
          startsWith: "/uploads/venues/",
        },
      },
      select: {
        imageUrl: true,
      },
    }),
    prisma.venueImage.findMany({
      where: {
        url: {
          startsWith: "/uploads/venues/",
        },
      },
      select: {
        url: true,
      },
    }),
  ]);

  return new Set(
    [
      ...coverImages.flatMap((venue) => (venue.imageUrl ? [venue.imageUrl] : [])),
      ...galleryImages.map((image) => image.url),
    ].map((url) => getManagedOriginalUrl(url))
  );
}

async function directoryExists(directory: string) {
  try {
    const directoryStats = await stat(directory);
    return directoryStats.isDirectory();
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") {
      return false;
    }

    throw error;
  }
}

async function main() {
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL is not configured.");
  }

  const uploadsDirectory = getManagedUploadsDirectory();
  const minAgeHours = readMinAgeHours();
  const cutoffTimestamp = Date.now() - minAgeHours * 60 * 60 * 1000;
  const isDryRun = process.argv.includes(DRY_RUN_FLAG);

  if (!(await directoryExists(uploadsDirectory))) {
    console.log(`No uploads directory found at ${uploadsDirectory}.`);
    return;
  }

  const prisma = new PrismaClient({ log: ["error"] });

  try {
    const [filesystemUploads, referencedUploads] = await Promise.all([
      collectManagedFilesystemEntries(uploadsDirectory),
      getReferencedManagedUploads(prisma),
    ]);

    const orphanedUploads = [...filesystemUploads.entries()]
      .filter(
        ([url, lastModifiedAt]) =>
          !referencedUploads.has(url) && lastModifiedAt <= cutoffTimestamp
      )
      .map(([url]) => url)
      .sort();

    if (orphanedUploads.length === 0) {
      console.log(
        `No orphaned uploads older than ${minAgeHours}h found in ${uploadsDirectory}.`
      );
      return;
    }

    if (isDryRun) {
      console.log(
        `[dry-run] Found ${orphanedUploads.length} orphaned uploads older than ${minAgeHours}h.`
      );
    } else {
      await removeManagedUploadFiles(orphanedUploads);
      console.log(
        `Removed ${orphanedUploads.length} orphaned uploads older than ${minAgeHours}h.`
      );
    }

    for (const url of orphanedUploads) {
      console.log(`${isDryRun ? "[stale]" : "[removed]"} ${url}`);
    }

    console.log(`Scanned ${filesystemUploads.size} managed upload groups.`);
    console.log(`Referenced in database: ${referencedUploads.size}.`);
  } finally {
    await prisma.$disconnect();
  }
}

void main().catch((error) => {
  console.error(error instanceof Error ? error.message : "Cleanup failed.");
  process.exitCode = 1;
});
