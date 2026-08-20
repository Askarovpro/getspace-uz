import { z } from "zod";
import { AMENITY_ICON_OPTIONS, AMENITY_ICONS } from "@/lib/data/venues";
import { normalizeLocaleText } from "@/lib/i18n/localize";
import { hasDatabaseUrl } from "@/lib/server/env";
import { prisma } from "@/lib/server/prisma";

const amenityNameSchema = z.string().trim().min(1).max(80);
const amenityNameI18nSchema = z.object({
  uz: amenityNameSchema,
  ru: amenityNameSchema,
});
const allowedAmenityIcons = new Set(AMENITY_ICON_OPTIONS.map((option) => option.path));
const amenityIconSchema = z
  .string()
  .trim()
  .refine((value) => allowedAmenityIcons.has(value), {
    message: "Invalid amenity icon.",
  });

export const createAmenitySchema = z.object({
  name: amenityNameSchema,
  nameI18n: amenityNameI18nSchema.optional(),
  iconKey: amenityIconSchema.nullable().optional(),
});

export const updateAmenitySchema = z.object({
  name: amenityNameSchema,
  nameI18n: amenityNameI18nSchema.optional(),
  iconKey: amenityIconSchema.nullable().optional(),
});

export interface AdminAmenity {
  id: string;
  name: string;
  nameI18n?: Record<"uz" | "ru", string> | null;
  iconKey: string | null;
  venueCount: number;
}

function toAdminAmenity(record: {
  id: string;
  name: string;
  nameI18n?: unknown;
  iconKey: string | null;
  _count: { venues: number };
}): AdminAmenity {
  return {
    id: record.id,
    name: record.name,
    nameI18n: (record.nameI18n as AdminAmenity["nameI18n"] | undefined) ?? null,
    iconKey: record.iconKey,
    venueCount: record._count.venues,
  };
}

function getAmenityIconKey(name: string) {
  return AMENITY_ICONS[name] ?? null;
}

function resolveAmenityNameInput(input: {
  name?: string;
  nameI18n?: z.infer<typeof amenityNameI18nSchema> | null;
  fallback?: string;
}) {
  const localized = normalizeLocaleText(input.nameI18n, input.name ?? input.fallback ?? "");
  const name = (input.name?.trim() || localized.uz || input.fallback || "").trim();

  return {
    name,
    nameI18n: {
      uz: localized.uz || name,
      ru: localized.ru || localized.uz || name,
    },
  };
}

async function requireAmenityById(id: string) {
  const amenity = await prisma.amenity.findUnique({
    where: { id },
    include: {
      _count: {
        select: { venues: true },
      },
    },
  });

  if (!amenity) {
    throw new Error("AMENITY_NOT_FOUND");
  }

  return amenity;
}

export async function getAdminAmenities() {
  if (!hasDatabaseUrl) {
    throw new Error("DATABASE_URL is not configured.");
  }

  const amenities = await prisma.amenity.findMany({
    include: {
      _count: {
        select: { venues: true },
      },
    },
    orderBy: { name: "asc" },
  });

  return amenities.map(toAdminAmenity);
}

export async function getAmenityOptions() {
  if (!hasDatabaseUrl) {
    throw new Error("DATABASE_URL is not configured.");
  }

  const amenities = await prisma.amenity.findMany({
    select: { name: true },
    orderBy: { name: "asc" },
  });

  return amenities.map((amenity) => amenity.name);
}

function resolveAmenityIconKey(name: string, iconKey?: string | null) {
  if (iconKey === undefined) {
    return getAmenityIconKey(name);
  }

  return iconKey;
}

export async function createAmenity(
  name: string,
  iconKey?: string | null,
  nameI18n?: z.infer<typeof amenityNameI18nSchema>
) {
  if (!hasDatabaseUrl) {
    throw new Error("DATABASE_URL is not configured.");
  }

  const resolved = resolveAmenityNameInput({ name, nameI18n });
  const normalizedName = amenityNameSchema.parse(resolved.name);
  const existing = await prisma.amenity.findUnique({
    where: { name: normalizedName },
    select: { id: true },
  });

  if (existing) {
    throw new Error("AMENITY_NAME_EXISTS");
  }

  const amenity = await prisma.amenity.create({
    data: {
      name: normalizedName,
      nameI18n: resolved.nameI18n,
      iconKey: resolveAmenityIconKey(normalizedName, iconKey),
    },
    include: {
      _count: {
        select: { venues: true },
      },
    },
  });

  return toAdminAmenity(amenity);
}

export async function updateAmenity(
  id: string,
  name: string,
  iconKey?: string | null,
  nameI18n?: z.infer<typeof amenityNameI18nSchema>
) {
  if (!hasDatabaseUrl) {
    throw new Error("DATABASE_URL is not configured.");
  }

  const currentAmenity = await requireAmenityById(id);
  const resolved = resolveAmenityNameInput({
    name,
    nameI18n,
    fallback: currentAmenity.name,
  });
  const normalizedName = amenityNameSchema.parse(resolved.name);

  const existing = await prisma.amenity.findFirst({
    where: {
      name: normalizedName,
      id: { not: id },
    },
    select: { id: true },
  });

  if (existing) {
    throw new Error("AMENITY_NAME_EXISTS");
  }

  const amenity = await prisma.amenity.update({
    where: { id },
    data: {
      name: normalizedName,
      nameI18n: resolved.nameI18n,
      iconKey:
        iconKey === undefined
          ? currentAmenity.iconKey ?? getAmenityIconKey(normalizedName)
          : iconKey,
    },
    include: {
      _count: {
        select: { venues: true },
      },
    },
  });

  return toAdminAmenity(amenity);
}

export async function deleteAmenity(id: string) {
  if (!hasDatabaseUrl) {
    throw new Error("DATABASE_URL is not configured.");
  }

  const amenity = await requireAmenityById(id);

  if (amenity._count.venues > 0) {
    throw new Error("AMENITY_IN_USE");
  }

  await prisma.amenity.delete({
    where: { id },
  });
}
