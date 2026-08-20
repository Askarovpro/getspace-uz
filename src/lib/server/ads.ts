import { z } from "zod";
import type { PublicLocale } from "@/lib/i18n/config";
import { localizeText, normalizeLocaleText, type LocaleText } from "@/lib/i18n/localize";
import type { AdBannerPlacement, PublicAdBanner } from "@/lib/types";
import { hasDatabaseUrl } from "@/lib/server/env";
import { prisma } from "@/lib/server/prisma";
import { isSupportedVenueImageUrl } from "@/lib/upload-urls";

const AD_BANNER_PLACEMENTS = ["listing_inline"] as const;

const adBannerPlacementSchema = z.enum(AD_BANNER_PLACEMENTS);
const brandLabelSchema = z.string().trim().min(1).max(120);
const adTitleSchema = z.string().trim().min(1).max(140);
const adDescriptionSchema = z.string().trim().min(1).max(400);
const adCtaSchema = z.string().trim().min(1).max(40);
const adSortOrderSchema = z.number().int().min(0).max(9999);
const localizedTitleSchema = z.object({
  uz: adTitleSchema,
  ru: adTitleSchema,
});
const localizedDescriptionSchema = z.object({
  uz: adDescriptionSchema,
  ru: adDescriptionSchema,
});
const localizedCtaSchema = z.object({
  uz: adCtaSchema,
  ru: adCtaSchema,
});

function isSupportedBannerTargetUrl(url: string) {
  if (url.startsWith("/")) {
    return true;
  }

  try {
    const parsedUrl = new URL(url);
    return parsedUrl.protocol === "http:" || parsedUrl.protocol === "https:";
  } catch {
    return false;
  }
}

const adImageUrlSchema = z
  .string()
  .trim()
  .max(1000)
  .refine(isSupportedVenueImageUrl, { message: "Invalid image URL" });

const targetUrlSchema = z
  .string()
  .trim()
  .max(1000)
  .refine(isSupportedBannerTargetUrl, { message: "Invalid target URL" });

export const createAdBannerSchema = z.object({
  placement: adBannerPlacementSchema,
  brandLabel: brandLabelSchema,
  title: adTitleSchema,
  titleI18n: localizedTitleSchema.optional(),
  description: adDescriptionSchema,
  descriptionI18n: localizedDescriptionSchema.optional(),
  ctaLabel: adCtaSchema,
  ctaLabelI18n: localizedCtaSchema.optional(),
  targetUrl: targetUrlSchema,
  imageUrl: adImageUrlSchema,
  active: z.boolean().optional(),
  sortOrder: adSortOrderSchema.optional(),
});

export const updateAdBannerSchema = z
  .object({
    placement: adBannerPlacementSchema.optional(),
    brandLabel: brandLabelSchema.optional(),
    title: adTitleSchema.optional(),
    titleI18n: localizedTitleSchema.optional(),
    description: adDescriptionSchema.optional(),
    descriptionI18n: localizedDescriptionSchema.optional(),
    ctaLabel: adCtaSchema.optional(),
    ctaLabelI18n: localizedCtaSchema.optional(),
    targetUrl: targetUrlSchema.optional(),
    imageUrl: adImageUrlSchema.optional(),
    active: z.boolean().optional(),
    sortOrder: adSortOrderSchema.optional(),
  })
  .refine((value) => Object.keys(value).length > 0, {
    message: "At least one field must be provided.",
  });

export interface AdminAdBanner extends PublicAdBanner {
  active: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

const FALLBACK_INLINE_AD_BANNER = {
  id: "fallback-inline-ad",
  placement: "listing_inline",
  brandLabel: "eventmaker.uz",
  title: "To‘ylarni turnkey tashkil qilish",
  titleI18n: {
    uz: "To‘ylarni turnkey tashkil qilish",
    ru: "Организация свадеб под ключ",
  },
  description:
    "Dekor, koordinatsiya, banket — 500+ mehmon uchun. 200 dan ortiq muvaffaqiyatli tadbir.",
  descriptionI18n: {
    uz: "Dekor, koordinatsiya, banket — 500+ mehmon uchun. 200 dan ortiq muvaffaqiyatli tadbir.",
    ru: "Декор, координация, банкет — от 500 гостей. Более 200 успешных мероприятий.",
  },
  ctaLabel: "Batafsil",
  ctaLabelI18n: {
    uz: "Batafsil",
    ru: "Узнать больше",
  },
  targetUrl: "https://eventmaker.uz/",
  imageUrl:
    "https://images.unsplash.com/photo-1519741497674-611481863552?w=1200&h=400&fit=crop&q=80",
  active: true,
  sortOrder: 0,
  createdAt: new Date(0).toISOString(),
  updatedAt: new Date(0).toISOString(),
} satisfies AdminAdBanner;

function resolveLocalizedField<T extends z.ZodType<string>>(params: {
  value?: string;
  i18n?: z.infer<typeof localizedTitleSchema> | z.infer<typeof localizedDescriptionSchema> | z.infer<typeof localizedCtaSchema> | LocaleText | null;
  fallback?: string;
  schema: T;
}) {
  const localized = normalizeLocaleText(params.i18n, params.value ?? params.fallback ?? "");
  const base = (params.value?.trim() || localized.uz || params.fallback || "").trim();
  params.schema.parse(base);

  return {
    base,
    i18n: {
      uz: localized.uz || base,
      ru: localized.ru || localized.uz || base,
    },
  };
}

function toPublicAdBanner(
  record: {
    id: string;
    placement: string;
    brandLabel: string;
    title: string;
    titleI18n?: unknown;
    description: string;
    descriptionI18n?: unknown;
    ctaLabel: string;
    ctaLabelI18n?: unknown;
    targetUrl: string;
    imageUrl: string;
  },
  locale?: PublicLocale
): PublicAdBanner {
  return {
    id: record.id,
    placement: record.placement as AdBannerPlacement,
    brandLabel: record.brandLabel,
    title: locale
      ? localizeText(locale, record.titleI18n as LocaleText | undefined, record.title)
      : record.title,
    titleI18n: (record.titleI18n as LocaleText | undefined) ?? null,
    description: locale
      ? localizeText(
          locale,
          record.descriptionI18n as LocaleText | undefined,
          record.description
        )
      : record.description,
    descriptionI18n: (record.descriptionI18n as LocaleText | undefined) ?? null,
    ctaLabel: locale
      ? localizeText(locale, record.ctaLabelI18n as LocaleText | undefined, record.ctaLabel)
      : record.ctaLabel,
    ctaLabelI18n: (record.ctaLabelI18n as LocaleText | undefined) ?? null,
    targetUrl: record.targetUrl,
    imageUrl: record.imageUrl,
  };
}

function toAdminAdBanner(record: {
  id: string;
  placement: string;
  brandLabel: string;
  title: string;
  titleI18n?: unknown;
  description: string;
  descriptionI18n?: unknown;
  ctaLabel: string;
  ctaLabelI18n?: unknown;
  targetUrl: string;
  imageUrl: string;
  active: boolean;
  sortOrder: number;
  createdAt: Date;
  updatedAt: Date;
}): AdminAdBanner {
  return {
    ...toPublicAdBanner(record),
    active: record.active,
    sortOrder: record.sortOrder,
    createdAt: record.createdAt.toISOString(),
    updatedAt: record.updatedAt.toISOString(),
  };
}

async function requireAdBannerById(id: string) {
  const banner = await prisma.adBanner.findUnique({
    where: { id },
  });

  if (!banner) {
    throw new Error("AD_BANNER_NOT_FOUND");
  }

  return banner;
}

export async function getAdminAdBanners() {
  if (!hasDatabaseUrl) {
    throw new Error("DATABASE_URL is not configured.");
  }

  const banners = await prisma.adBanner.findMany({
    orderBy: [{ active: "desc" }, { placement: "asc" }, { sortOrder: "asc" }, { createdAt: "desc" }],
  });

  return banners.map(toAdminAdBanner);
}

export async function getPublicAdBanner(
  placement: AdBannerPlacement,
  locale: PublicLocale
) {
  if (!hasDatabaseUrl) {
    return null;
  }

  try {
    const banner = await prisma.adBanner.findFirst({
      where: {
        placement,
        active: true,
      },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
    });

    return banner ? toPublicAdBanner(banner, locale) : null;
  } catch (error) {
    console.error("Database query failed for ad banner.", error);
    return null;
  }
}

export async function createAdBanner(input: z.infer<typeof createAdBannerSchema>) {
  if (!hasDatabaseUrl) {
    throw new Error("DATABASE_URL is not configured.");
  }

  const title = resolveLocalizedField({
    value: input.title,
    i18n: input.titleI18n,
    schema: adTitleSchema,
  });
  const description = resolveLocalizedField({
    value: input.description,
    i18n: input.descriptionI18n,
    schema: adDescriptionSchema,
  });
  const ctaLabel = resolveLocalizedField({
    value: input.ctaLabel,
    i18n: input.ctaLabelI18n,
    schema: adCtaSchema,
  });

  const banner = await prisma.adBanner.create({
    data: {
      placement: input.placement,
      brandLabel: input.brandLabel.trim(),
      title: title.base,
      titleI18n: title.i18n,
      description: description.base,
      descriptionI18n: description.i18n,
      ctaLabel: ctaLabel.base,
      ctaLabelI18n: ctaLabel.i18n,
      targetUrl: input.targetUrl.trim(),
      imageUrl: input.imageUrl.trim(),
      active: input.active ?? true,
      sortOrder: input.sortOrder ?? 0,
    },
  });

  return toAdminAdBanner(banner);
}

export async function updateAdBanner(
  id: string,
  input: z.infer<typeof updateAdBannerSchema>
) {
  if (!hasDatabaseUrl) {
    throw new Error("DATABASE_URL is not configured.");
  }

  const currentBanner = await requireAdBannerById(id);
  const data: Parameters<typeof prisma.adBanner.update>[0]["data"] = {};

  if (input.placement !== undefined) data.placement = input.placement;
  if (input.brandLabel !== undefined) data.brandLabel = input.brandLabel.trim();
  if (input.targetUrl !== undefined) data.targetUrl = input.targetUrl.trim();
  if (input.imageUrl !== undefined) data.imageUrl = input.imageUrl.trim();
  if (input.active !== undefined) data.active = input.active;
  if (input.sortOrder !== undefined) data.sortOrder = input.sortOrder;

  if (input.title !== undefined || input.titleI18n !== undefined) {
    const title = resolveLocalizedField({
      value: input.title,
      i18n: (input.titleI18n as LocaleText | undefined) ??
        (currentBanner.titleI18n as LocaleText | undefined) ??
        null,
      fallback: currentBanner.title,
      schema: adTitleSchema,
    });
    data.title = title.base;
    data.titleI18n = title.i18n;
  }

  if (input.description !== undefined || input.descriptionI18n !== undefined) {
    const description = resolveLocalizedField({
      value: input.description,
      i18n: (input.descriptionI18n as LocaleText | undefined) ??
        (currentBanner.descriptionI18n as LocaleText | undefined) ??
        null,
      fallback: currentBanner.description,
      schema: adDescriptionSchema,
    });
    data.description = description.base;
    data.descriptionI18n = description.i18n;
  }

  if (input.ctaLabel !== undefined || input.ctaLabelI18n !== undefined) {
    const ctaLabel = resolveLocalizedField({
      value: input.ctaLabel,
      i18n: (input.ctaLabelI18n as LocaleText | undefined) ??
        (currentBanner.ctaLabelI18n as LocaleText | undefined) ??
        null,
      fallback: currentBanner.ctaLabel,
      schema: adCtaSchema,
    });
    data.ctaLabel = ctaLabel.base;
    data.ctaLabelI18n = ctaLabel.i18n;
  }

  const banner = await prisma.adBanner.update({
    where: { id },
    data,
  });

  return toAdminAdBanner(banner);
}

export async function deleteAdBanner(id: string) {
  if (!hasDatabaseUrl) {
    throw new Error("DATABASE_URL is not configured.");
  }

  await requireAdBannerById(id);
  await prisma.adBanner.delete({
    where: { id },
  });
}
