import { z } from "zod";
import type { VenueCategoryOption } from "@/lib/types";
import { normalizeLocaleText } from "@/lib/i18n/localize";
import { hasDatabaseUrl } from "@/lib/server/env";
import { prisma } from "@/lib/server/prisma";

const categoryNameSchema = z.string().trim().min(1).max(80);
const categorySortOrderSchema = z.number().int().min(0).max(9999);
const categoryNameI18nSchema = z.object({
  uz: categoryNameSchema,
  ru: categoryNameSchema,
});

export const createVenueCategorySchema = z.object({
  name: categoryNameSchema,
  nameI18n: categoryNameI18nSchema.optional(),
  active: z.boolean().optional(),
  sortOrder: categorySortOrderSchema.optional(),
});

export const updateVenueCategorySchema = z
  .object({
    name: categoryNameSchema.optional(),
    nameI18n: categoryNameI18nSchema.optional(),
    active: z.boolean().optional(),
    sortOrder: categorySortOrderSchema.optional(),
  })
  .refine((value) => Object.keys(value).length > 0, {
    message: "At least one field must be provided.",
  });

export interface AdminVenueCategory extends VenueCategoryOption {
  venueCount: number;
}

function slugify(input: string) {
  return input
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^\w\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

function toAdminVenueCategory(record: {
  id: string;
  slug: string;
  name: string;
  nameI18n?: unknown;
  active: boolean;
  sortOrder: number;
  _count: { venues: number };
}): AdminVenueCategory {
  return {
    id: record.id,
    slug: record.slug,
    name: record.name,
    nameI18n: (record.nameI18n as VenueCategoryOption["nameI18n"] | undefined) ?? null,
    active: record.active,
    sortOrder: record.sortOrder,
    venueCount: record._count.venues,
  };
}

async function createUniqueCategorySlug(name: string, excludeId?: string) {
  const baseSlug = slugify(name) || "category";
  let candidate = baseSlug;
  let suffix = 1;

  while (true) {
    const existing = await prisma.venueCategory.findFirst({
      where: {
        slug: candidate,
        ...(excludeId ? { id: { not: excludeId } } : {}),
      },
      select: { id: true },
    });

    if (!existing) {
      return candidate;
    }

    candidate = `${baseSlug}-${suffix}`;
    suffix += 1;
  }
}

async function requireCategoryById(id: string) {
  const category = await prisma.venueCategory.findUnique({
    where: { id },
    include: {
      _count: {
        select: { venues: true },
      },
    },
  });

  if (!category) {
    throw new Error("VENUE_CATEGORY_NOT_FOUND");
  }

  return category;
}

async function ensureUniqueCategoryName(name: string, excludeId?: string) {
  const existing = await prisma.venueCategory.findFirst({
    where: {
      name,
      ...(excludeId ? { id: { not: excludeId } } : {}),
    },
    select: { id: true },
  });

  if (existing) {
    throw new Error("VENUE_CATEGORY_NAME_EXISTS");
  }
}

function resolveCategoryNameInput(input: {
  name?: string;
  nameI18n?: z.infer<typeof categoryNameI18nSchema> | null;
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

export async function getAdminVenueCategories() {
  if (!hasDatabaseUrl) {
    throw new Error("DATABASE_URL is not configured.");
  }

  const categories = await prisma.venueCategory.findMany({
    include: {
      _count: {
        select: { venues: true },
      },
    },
    orderBy: [{ active: "desc" }, { sortOrder: "asc" }, { name: "asc" }],
  });

  return categories.map(toAdminVenueCategory);
}

export async function getVenueCategoryOptions() {
  if (!hasDatabaseUrl) {
    throw new Error("DATABASE_URL is not configured.");
  }

  return prisma.venueCategory.findMany({
    select: {
      id: true,
      slug: true,
      name: true,
      nameI18n: true,
      active: true,
      sortOrder: true,
    },
    orderBy: [{ active: "desc" }, { sortOrder: "asc" }, { name: "asc" }],
  });
}

export async function requireVenueCategory(id: string) {
  if (!hasDatabaseUrl) {
    throw new Error("DATABASE_URL is not configured.");
  }

  const category = await prisma.venueCategory.findUnique({
    where: { id },
    select: { id: true, slug: true, name: true, active: true },
  });

  if (!category) {
    throw new Error("VENUE_CATEGORY_NOT_FOUND");
  }

  return category;
}

export async function createVenueCategory(input: z.infer<typeof createVenueCategorySchema>) {
  if (!hasDatabaseUrl) {
    throw new Error("DATABASE_URL is not configured.");
  }

  const { name, nameI18n } = resolveCategoryNameInput(input);
  categoryNameSchema.parse(name);
  await ensureUniqueCategoryName(name);

  const category = await prisma.venueCategory.create({
    data: {
      name,
      nameI18n,
      slug: await createUniqueCategorySlug(name),
      active: input.active ?? true,
      sortOrder: input.sortOrder ?? 0,
    },
    include: {
      _count: {
        select: { venues: true },
      },
    },
  });

  return toAdminVenueCategory(category);
}

export async function updateVenueCategory(
  id: string,
  input: z.infer<typeof updateVenueCategorySchema>
) {
  if (!hasDatabaseUrl) {
    throw new Error("DATABASE_URL is not configured.");
  }

  const currentCategory = await requireCategoryById(id);
  const data: Parameters<typeof prisma.venueCategory.update>[0]["data"] = {};

  if (input.name !== undefined) {
    const { name, nameI18n } = resolveCategoryNameInput({
      name: input.name,
      nameI18n: input.nameI18n,
      fallback: currentCategory.name,
    });
    categoryNameSchema.parse(name);
    await ensureUniqueCategoryName(name, id);
    data.name = name;
    data.nameI18n = nameI18n;
    data.slug = await createUniqueCategorySlug(name, id);
  } else if (input.nameI18n !== undefined) {
    const { name, nameI18n } = resolveCategoryNameInput({
      nameI18n: input.nameI18n,
      fallback: currentCategory.name,
    });
    categoryNameSchema.parse(name);
    await ensureUniqueCategoryName(name, id);
    data.name = name;
    data.nameI18n = nameI18n;
    data.slug = await createUniqueCategorySlug(name, id);
  }

  if (input.active !== undefined) {
    data.active = input.active;
  }

  if (input.sortOrder !== undefined) {
    data.sortOrder = input.sortOrder;
  }

  const category = await prisma.venueCategory.update({
    where: { id },
    data,
    include: {
      _count: {
        select: { venues: true },
      },
    },
  });

  return toAdminVenueCategory(category);
}

export async function deleteVenueCategory(id: string) {
  if (!hasDatabaseUrl) {
    throw new Error("DATABASE_URL is not configured.");
  }

  const category = await requireCategoryById(id);

  if (category._count.venues > 0) {
    throw new Error("VENUE_CATEGORY_IN_USE");
  }

  await prisma.venueCategory.delete({
    where: { id },
  });
}
