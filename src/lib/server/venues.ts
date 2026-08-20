import { z } from "zod";
import { VenueReviewStatus } from "@prisma/client";
import type { Venue } from "@/lib/types";
import type { PublicLocale } from "@/lib/i18n/config";
import {
  localizeText,
  makeLocaleText,
  normalizeLocaleText,
  type LocaleText,
} from "@/lib/i18n/localize";
import { localizeDemoVenue } from "@/lib/i18n/demo-translations";
import {
  AMENITY_ICONS,
  VENUES,
  getVenueById as getFallbackVenueById,
} from "@/lib/data/venues";
import { isManagedUploadUrl, isSupportedVenueImageUrl } from "@/lib/upload-urls";
import { requireVenueCategory } from "@/lib/server/categories";
import { hasDatabaseUrl } from "@/lib/server/env";
import { getEventOptionLocaleMap } from "@/lib/server/event-options";
import type { AdminSession } from "@/lib/server/admin-session";
import { canViewVenueSalesInfo } from "@/lib/server/admin-session";
import { prisma } from "@/lib/server/prisma";
import { removeManagedUploadFiles } from "@/lib/server/uploads";

type DatabaseVenue = Awaited<ReturnType<typeof readDatabaseVenues>>[number];
type AdminDatabaseVenue = Awaited<ReturnType<typeof readAdminDatabaseVenues>>[number];

const latitudeSchema = z.number().min(-90).max(90);
const longitudeSchema = z.number().min(-180).max(180);
const metroSchema = z.number().int().nonnegative();
const localizedShortTextSchema = z.object({
  uz: z.string().trim().min(1).max(120),
  ru: z.string().trim().min(1).max(120),
});
const localizedAddressSchema = z.object({
  uz: z.string().trim().min(1).max(200),
  ru: z.string().trim().min(1).max(200),
});
const localizedDescriptionSchema = z.object({
  uz: z.string().trim().min(1).max(4000),
  ru: z.string().trim().min(1).max(4000),
});
const venueImageUrlSchema = z
  .string()
  .trim()
  .max(1000)
  .refine(isSupportedVenueImageUrl, { message: "Invalid URL" });
const optionalSalesTextSchema = z.string().trim().max(2000).nullable().optional();
const optionalSalesShortTextSchema = z.string().trim().max(240).nullable().optional();
const optionalSalesDateSchema = z.string().date().nullable().optional();
const venueSalesInfoSchema = z.object({
  partnerName: optionalSalesShortTextSchema,
  managerName: optionalSalesShortTextSchema,
  managerPhone: optionalSalesShortTextSchema,
  managerTelegram: optionalSalesShortTextSchema,
  partnerPrice: z.number().int().nonnegative().nullable().optional(),
  priceHalfDay: z.number().int().nonnegative().nullable().optional(),
  priceDay: z.number().int().nonnegative().nullable().optional(),
  minBooking: optionalSalesShortTextSchema,
  commissionPercent: z.number().min(0).max(100).nullable().optional(),
  commissionType: optionalSalesShortTextSchema,
  paymentTerms: optionalSalesTextSchema,
  contractStatus: optionalSalesShortTextSchema,
  includedServices: optionalSalesTextSchema,
  extraServices: optionalSalesTextSchema,
  decisionMakerRole: optionalSalesShortTextSchema,
  salesNotes: optionalSalesTextSchema,
  lastContactAt: optionalSalesDateSchema,
  nextFollowUpAt: optionalSalesDateSchema,
});

const venueWriteShape = {
  name: z.string().trim().min(1).max(120),
  nameI18n: localizedShortTextSchema.optional(),
  studio: z.string().trim().min(1).max(120),
  studioI18n: localizedShortTextSchema.optional(),
  address: z.string().trim().min(1).max(200),
  addressI18n: localizedAddressSchema.optional(),
  price: z.number().int().nonnegative(),
  capacity: z.number().int().nonnegative(),
  area: z.number().int().nonnegative(),
  height: z.number().positive(),
  description: z.string().trim().min(1).max(4000),
  descriptionI18n: localizedDescriptionSchema.optional(),
  categoryId: z.string().trim().min(1),
  imageUrl: z.string().trim().max(1000).refine((value) => value === "" || isSupportedVenueImageUrl(value), {
    message: "Invalid URL",
  }).optional(),
  galleryUrls: z.array(venueImageUrlSchema).max(24).optional(),
  amenities: z.array(z.string().trim().min(1).max(80)).max(32).optional(),
  events: z.array(z.string().trim().min(1).max(80)).max(16).optional(),
  styles: z.array(z.string().trim().min(1).max(80)).max(16).optional(),
  lat: latitudeSchema.nullable().optional(),
  lng: longitudeSchema.nullable().optional(),
  metro: metroSchema.nullable().optional(),
  online: z.boolean().optional(),
  promoted: z.boolean().optional(),
  active: z.boolean().optional(),
  salesInfo: venueSalesInfoSchema.optional(),
} satisfies z.ZodRawShape;

export const createAdminVenueSchema = z.object(venueWriteShape);
export const updateAdminVenueSchema = z
  .object(venueWriteShape)
  .partial()
  .refine((value) => Object.keys(value).length > 0, {
    message: "At least one field must be provided.",
  });

export type AdminVenueWriteInput = z.infer<typeof createAdminVenueSchema>;
export type AdminVenuePatchInput = z.infer<typeof updateAdminVenueSchema>;
export type AdminVenue = Venue & {
  active: boolean;
  createdAt?: string;
  updatedAt?: string;
};

function resolveLocalizedVenueField(
  value: string | undefined,
  i18n:
    | z.infer<typeof localizedShortTextSchema>
    | z.infer<typeof localizedAddressSchema>
    | z.infer<typeof localizedDescriptionSchema>
    | LocaleText
    | null
    | undefined,
  fallback = ""
) {
  const localized = normalizeLocaleText(i18n, value ?? fallback);
  const base = (value?.trim() || localized.uz || fallback).trim();

  return {
    base,
    i18n: {
      uz: localized.uz || base,
      ru: localized.ru || localized.uz || base,
    },
  };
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

function sanitizeStringList(values: string[]) {
  return [...new Set(values.map((value) => value.trim()).filter(Boolean))];
}

function deriveVenueTags({
  online,
  promoted,
}: {
  online: boolean;
  promoted: boolean;
}) {
  const tags: string[] = [];

  if (promoted) tags.push("top");
  if (online) tags.push("online");

  return tags;
}

function countVenueImages(imageUrl: string | null, galleryUrls: string[]) {
  return sanitizeStringList([imageUrl ?? "", ...galleryUrls]).length;
}

async function cleanupUnusedVenueUploads(urls: string[], venueId: number) {
  const candidates = sanitizeStringList(urls).filter(isManagedUploadUrl);

  if (candidates.length === 0) {
    return;
  }

  const removableUrls: string[] = [];

  for (const url of candidates) {
    const [coverReferences, galleryReferences] = await Promise.all([
      prisma.venue.count({
        where: {
          imageUrl: url,
          id: { not: venueId },
        },
      }),
      prisma.venueImage.count({
        where: {
          url,
          venueId: { not: venueId },
        },
      }),
    ]);

    if (coverReferences === 0 && galleryReferences === 0) {
      removableUrls.push(url);
    }
  }

  if (removableUrls.length > 0) {
    await removeManagedUploadFiles(removableUrls);
  }
}

function normalizeNullableText(value: string | null | undefined) {
  const normalized = value?.trim() ?? "";
  return normalized.length > 0 ? normalized : null;
}

function normalizeNullableDate(value: string | null | undefined) {
  return value ? new Date(`${value}T00:00:00.000Z`) : null;
}

function buildSalesInfoData(input: z.infer<typeof venueSalesInfoSchema>) {
  return {
    partnerName: normalizeNullableText(input.partnerName),
    managerName: normalizeNullableText(input.managerName),
    managerPhone: normalizeNullableText(input.managerPhone),
    managerTelegram: normalizeNullableText(input.managerTelegram),
    partnerPrice: input.partnerPrice ?? null,
    priceHalfDay: input.priceHalfDay ?? null,
    priceDay: input.priceDay ?? null,
    minBooking: normalizeNullableText(input.minBooking),
    commissionPercent: input.commissionPercent ?? null,
    commissionType: normalizeNullableText(input.commissionType),
    paymentTerms: normalizeNullableText(input.paymentTerms),
    contractStatus: normalizeNullableText(input.contractStatus),
    includedServices: normalizeNullableText(input.includedServices),
    extraServices: normalizeNullableText(input.extraServices),
    decisionMakerRole: normalizeNullableText(input.decisionMakerRole),
    salesNotes: normalizeNullableText(input.salesNotes),
    lastContactAt: normalizeNullableDate(input.lastContactAt),
    nextFollowUpAt: normalizeNullableDate(input.nextFollowUpAt),
  };
}

function salesInfoHasData(input: z.infer<typeof venueSalesInfoSchema>) {
  const data = buildSalesInfoData(input);
  return Object.values(data).some((value) => value !== null);
}

async function upsertVenueSalesInfo(
  venueId: number,
  input: z.infer<typeof venueSalesInfoSchema>
) {
  if (!salesInfoHasData(input)) {
    await prisma.venueSalesInfo.deleteMany({ where: { venueId } });
    return;
  }

  const data = buildSalesInfoData(input);
  await prisma.venueSalesInfo.upsert({
    where: { venueId },
    create: { venueId, ...data },
    update: data,
  });
}

function assertCanManageSalesInfo(
  session: AdminSession | undefined,
  input: { salesInfo?: unknown }
) {
  if (input.salesInfo !== undefined && (!session || !canViewVenueSalesInfo(session))) {
    throw new Error("VENUE_SALES_FORBIDDEN");
  }
}

function mapBaseVenue(
  record: DatabaseVenue | AdminDatabaseVenue,
  locale: PublicLocale = "uz",
  eventLocaleMap?: Map<string, LocaleText | null>
): Venue {
  const categoryName = localizeText(
    locale,
    record.category.nameI18n as LocaleText | null | undefined,
    record.category.name
  );

  return {
    id: record.id,
    slug: record.slug,
    name: localizeText(locale, record.nameI18n as LocaleText | null | undefined, record.name),
    nameI18n: (record.nameI18n as LocaleText | undefined) ?? null,
    studio: localizeText(
      locale,
      record.studioI18n as LocaleText | null | undefined,
      record.studio
    ),
    studioI18n: (record.studioI18n as LocaleText | undefined) ?? null,
    address: localizeText(
      locale,
      record.addressI18n as LocaleText | null | undefined,
      record.address
    ),
    addressI18n: (record.addressI18n as LocaleText | undefined) ?? null,
    area: record.area,
    height: record.height,
    price: record.price,
    rating: record.rating,
    reviews: record.reviews,
    tags: record.tags,
    online: record.online,
    promoted: record.promoted,
    lat: record.lat,
    lng: record.lng,
    metro: record.metro,
    gradient: record.gradient ?? "linear-gradient(135deg, #062D60 0%, #0A4A8F 50%, #1565C0 100%)",
    type: record.category.slug,
    typeLabel: categoryName,
    categoryId: record.categoryId,
    category: {
      id: record.category.id,
      slug: record.category.slug,
      name: categoryName,
      nameI18n: (record.category.nameI18n as LocaleText | undefined) ?? null,
    },
    capacity: record.capacity,
    description: localizeText(
      locale,
      record.descriptionI18n as LocaleText | null | undefined,
      record.description
    ),
    descriptionI18n: (record.descriptionI18n as LocaleText | undefined) ?? null,
    events: record.events.map((eventName) =>
      localizeText(locale, eventLocaleMap?.get(eventName), eventName)
    ),
    styles: record.styles,
    amenities: record.amenities.map((entry) =>
      localizeText(
        locale,
        entry.amenity.nameI18n as LocaleText | null | undefined,
        entry.amenity.name
      )
    ),
    amenityDetails: record.amenities.map((entry) => ({
      name: localizeText(
        locale,
        entry.amenity.nameI18n as LocaleText | null | undefined,
        entry.amenity.name
      ),
      nameI18n: (entry.amenity.nameI18n as LocaleText | undefined) ?? null,
      iconKey: entry.amenity.iconKey,
    })),
    images: record.images,
    imageUrl: record.imageUrl ?? record.gallery[0]?.url ?? "",
    galleryUrls: record.gallery.map((entry) => entry.url),
    reviewsList: record.reviewEntries.map((entry) => ({
      name: entry.name,
      rating: entry.rating,
      text: entry.text,
      date: entry.dateLabel,
    })),
  };
}

function mapVenue(
  record: DatabaseVenue,
  locale?: PublicLocale,
  eventLocaleMap?: Map<string, LocaleText | null>
): Venue {
  return mapBaseVenue(record, locale, eventLocaleMap);
}

function mapSalesInfo(record: AdminDatabaseVenue["salesInfo"]) {
  if (!record) return null;

  return {
    partnerName: record.partnerName,
    managerName: record.managerName,
    managerPhone: record.managerPhone,
    managerTelegram: record.managerTelegram,
    partnerPrice: record.partnerPrice,
    priceHalfDay: record.priceHalfDay,
    priceDay: record.priceDay,
    minBooking: record.minBooking,
    commissionPercent: record.commissionPercent,
    commissionType: record.commissionType,
    paymentTerms: record.paymentTerms,
    contractStatus: record.contractStatus,
    includedServices: record.includedServices,
    extraServices: record.extraServices,
    decisionMakerRole: record.decisionMakerRole,
    salesNotes: record.salesNotes,
    lastContactAt: record.lastContactAt ? record.lastContactAt.toISOString().slice(0, 10) : null,
    nextFollowUpAt: record.nextFollowUpAt ? record.nextFollowUpAt.toISOString().slice(0, 10) : null,
  };
}

function mapAdminVenue(record: AdminDatabaseVenue, includeSalesInfo = false): AdminVenue {
  const venue = {
    ...mapBaseVenue(record, "uz"),
    active: record.active,
    createdAt: record.createdAt.toISOString(),
    updatedAt: record.updatedAt.toISOString(),
  };

  if (includeSalesInfo) {
    return {
      ...venue,
      salesInfo: mapSalesInfo(record.salesInfo),
    };
  }

  return venue;
}

async function readDatabaseVenues() {
  return prisma.venue.findMany({
    where: { active: true },
    include: {
      category: {
        select: { id: true, slug: true, name: true, nameI18n: true },
      },
      gallery: {
        orderBy: { sortOrder: "asc" },
      },
      amenities: {
        include: { amenity: true },
        orderBy: { sortOrder: "asc" },
      },
      reviewEntries: {
        where: {
          status: VenueReviewStatus.APPROVED,
        },
        orderBy: { sortOrder: "asc" },
      },
    },
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
  });
}

async function readAdminDatabaseVenues() {
  return prisma.venue.findMany({
    include: {
      category: {
        select: { id: true, slug: true, name: true, nameI18n: true },
      },
      gallery: {
        orderBy: { sortOrder: "asc" },
      },
      amenities: {
        include: { amenity: true },
        orderBy: { sortOrder: "asc" },
      },
      reviewEntries: {
        orderBy: { sortOrder: "asc" },
      },
      salesInfo: true,
    },
    orderBy: [{ active: "desc" }, { promoted: "desc" }, { rating: "desc" }, { id: "asc" }],
  });
}

async function upsertAmenityNames(names: string[]) {
  const amenityNames = sanitizeStringList(names);

  for (const amenityName of amenityNames) {
    await prisma.amenity.upsert({
      where: { name: amenityName },
      update: {},
        create: {
          name: amenityName,
          nameI18n: makeLocaleText(amenityName),
          iconKey: AMENITY_ICONS[amenityName] ?? null,
        },
    });
  }

  return prisma.amenity.findMany({
    where: { name: { in: amenityNames } },
    select: { id: true, name: true },
  });
}

async function syncVenueRelations({
  venueId,
  galleryUrls,
  amenities,
}: {
  venueId: number;
  galleryUrls: string[];
  amenities: string[];
}) {
  const normalizedGalleryUrls = sanitizeStringList(galleryUrls);
  const normalizedAmenities = sanitizeStringList(amenities);

  await prisma.venueImage.deleteMany({ where: { venueId } });
  await prisma.venueAmenity.deleteMany({ where: { venueId } });

  if (normalizedGalleryUrls.length > 0) {
    await prisma.venueImage.createMany({
      data: normalizedGalleryUrls.map((url, index) => ({
        venueId,
        url,
        sortOrder: index,
      })),
    });
  }

  if (normalizedAmenities.length > 0) {
    const amenityRecords = await upsertAmenityNames(normalizedAmenities);

    await prisma.venueAmenity.createMany({
      data: normalizedAmenities
        .map((amenityName, index) => {
          const amenity = amenityRecords.find((entry) => entry.name === amenityName);
          if (!amenity) return null;

          return {
            venueId,
            amenityId: amenity.id,
            sortOrder: index,
          };
        })
        .filter((entry) => entry !== null),
    });
  }
}

async function createUniqueSlug(name: string, excludeId?: number) {
  const baseSlug = slugify(name) || "venue";
  let candidate = baseSlug;
  let suffix = 1;

  while (true) {
    const existing = await prisma.venue.findFirst({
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

export async function getPublicVenues(locale?: PublicLocale) {
  if (!hasDatabaseUrl) {
    return [];
  }

  try {
    const venues = await readDatabaseVenues();
    const eventLocaleMap = await getEventOptionLocaleMap();
    return venues.map((venue) => mapVenue(venue, locale, eventLocaleMap));
  } catch (error) {
    console.error("Database query failed for public venues.", error);
    // During build (next build), return empty so SSG succeeds.
    // At runtime, throw so ISR keeps the previous good cache
    // instead of caching an empty result for 60 seconds.
    if (process.env.NEXT_PHASE === "phase-production-build") {
      return [];
    }
    throw error;
  }
}

export async function getPublicVenueById(id: number, locale?: PublicLocale) {
  if (!hasDatabaseUrl) {
    return undefined;
  }

  try {
    const venues = await readDatabaseVenues();
    const venue = venues.find((entry) => entry.id === id);
    const eventLocaleMap = await getEventOptionLocaleMap();
    return venue ? mapVenue(venue, locale, eventLocaleMap) : undefined;
  } catch (error) {
    console.error("Database query failed for venue detail.", error);
    return undefined;
  }
}

export async function getPublicVenueBySlug(slug: string, locale?: PublicLocale) {
  if (!hasDatabaseUrl) {
    return undefined;
  }

  try {
    const venues = await readDatabaseVenues();
    const venue = venues.find((entry) => entry.slug === slug);
    const eventLocaleMap = await getEventOptionLocaleMap();
    return venue ? mapVenue(venue, locale, eventLocaleMap) : undefined;
  } catch (error) {
    console.error("Database query failed for venue by slug.", error);
    return undefined;
  }
}

export async function getVenueCount() {
  if (!hasDatabaseUrl) {
    return 0;
  }

  try {
    return prisma.venue.count({ where: { active: true } });
  } catch (error) {
    console.error("Database query failed for venue count.", error);
    return 0;
  }
}

export async function getAdminVenueCount() {
  if (!hasDatabaseUrl) {
    throw new Error("DATABASE_URL is not configured.");
  }

  return prisma.venue.count();
}

export async function getAdminVenues(session?: AdminSession) {
  if (!hasDatabaseUrl) {
    throw new Error("DATABASE_URL is not configured.");
  }

  const venues = await readAdminDatabaseVenues();
  return venues.map((venue) => mapAdminVenue(venue, !!session && canViewVenueSalesInfo(session)));
}

export async function createAdminVenue(input: AdminVenueWriteInput, session?: AdminSession) {
  if (!hasDatabaseUrl) {
    throw new Error("DATABASE_URL is not configured.");
  }
  assertCanManageSalesInfo(session, input);

  const localizedName = resolveLocalizedVenueField(input.name, input.nameI18n);
  const localizedStudio = resolveLocalizedVenueField(input.studio, input.studioI18n);
  const localizedAddress = resolveLocalizedVenueField(input.address, input.addressI18n);
  const localizedDescription = resolveLocalizedVenueField(
    input.description,
    input.descriptionI18n
  );
  const category = await requireVenueCategory(input.categoryId);
  const slug = await createUniqueSlug(localizedName.base);
  const imageUrl = input.imageUrl?.trim() || null;
  const galleryUrls = sanitizeStringList(input.galleryUrls ?? []);
  const amenities = sanitizeStringList(input.amenities ?? []);
  const events = sanitizeStringList(input.events ?? []);
  const styles = sanitizeStringList(input.styles ?? []);
  const online = input.online ?? false;
  const promoted = input.promoted ?? false;

  const venue = await prisma.venue.create({
    data: {
      slug,
      name: localizedName.base,
      nameI18n: localizedName.i18n,
      studio: localizedStudio.base,
      studioI18n: localizedStudio.i18n,
      address: localizedAddress.base,
      addressI18n: localizedAddress.i18n,
      area: input.area,
      height: input.height,
      price: input.price,
      rating: 0,
      reviews: 0,
      tags: deriveVenueTags({ online, promoted }),
      online,
      promoted,
      lat: input.lat ?? null,
      lng: input.lng ?? null,
      metro: input.metro ?? null,
      gradient: null,
      categoryId: category.id,
      capacity: input.capacity,
      description: localizedDescription.base,
      descriptionI18n: localizedDescription.i18n,
      events,
      styles,
      images: countVenueImages(imageUrl, galleryUrls),
      imageUrl,
      active: input.active ?? true,
    },
    include: {
      category: {
        select: { id: true, slug: true, name: true, nameI18n: true },
      },
      gallery: {
        orderBy: { sortOrder: "asc" },
      },
      amenities: {
        include: { amenity: true },
        orderBy: { sortOrder: "asc" },
      },
      reviewEntries: {
        orderBy: { sortOrder: "asc" },
      },
    },
  });

  await syncVenueRelations({
    venueId: venue.id,
    galleryUrls,
    amenities,
  });

  if (input.salesInfo !== undefined) {
    await upsertVenueSalesInfo(venue.id, input.salesInfo);
  }

  const hydratedVenue = await prisma.venue.findUniqueOrThrow({
    where: { id: venue.id },
    include: {
      category: {
        select: { id: true, slug: true, name: true, nameI18n: true },
      },
      gallery: {
        orderBy: { sortOrder: "asc" },
      },
      amenities: {
        include: { amenity: true },
        orderBy: { sortOrder: "asc" },
      },
      reviewEntries: {
        orderBy: { sortOrder: "asc" },
      },
      salesInfo: true,
    },
  });

  return mapAdminVenue(hydratedVenue, !!session && canViewVenueSalesInfo(session));
}

function appendCopyLabel(value: string, locale: PublicLocale) {
  const suffix = locale === "ru" ? "копия" : "nusxa";
  return `${value.trim()} ${suffix}`.trim();
}

export async function duplicateAdminVenue(id: number, session?: AdminSession) {
  if (!hasDatabaseUrl) {
    throw new Error("DATABASE_URL is not configured.");
  }

  const source = await prisma.venue.findUniqueOrThrow({
    where: { id },
    include: {
      gallery: {
        orderBy: { sortOrder: "asc" },
      },
      amenities: {
        include: { amenity: true },
        orderBy: { sortOrder: "asc" },
      },
      salesInfo: true,
    },
  });
  const sourceNameI18n = normalizeLocaleText(
    source.nameI18n as LocaleText | null | undefined,
    source.name
  );
  const nameI18n = {
    uz: appendCopyLabel(sourceNameI18n.uz || source.name, "uz"),
    ru: appendCopyLabel(sourceNameI18n.ru || source.name, "ru"),
  };

  return createAdminVenue({
    name: nameI18n.uz,
    nameI18n,
    studio: source.studio,
    studioI18n: normalizeLocaleText(
      source.studioI18n as LocaleText | null | undefined,
      source.studio
    ),
    address: source.address,
    addressI18n: normalizeLocaleText(
      source.addressI18n as LocaleText | null | undefined,
      source.address
    ),
    price: source.price,
    capacity: source.capacity,
    area: source.area,
    height: source.height,
    description: source.description,
    descriptionI18n: normalizeLocaleText(
      source.descriptionI18n as LocaleText | null | undefined,
      source.description
    ),
    categoryId: source.categoryId,
    imageUrl: source.imageUrl ?? "",
    galleryUrls: source.gallery.map((entry) => entry.url),
    amenities: source.amenities.map((entry) => entry.amenity.name),
    events: source.events,
    styles: source.styles,
    lat: source.lat,
    lng: source.lng,
    metro: source.metro,
    active: false,
    online: false,
    promoted: false,
    ...(session && canViewVenueSalesInfo(session) && source.salesInfo
      ? {
          salesInfo: mapSalesInfo(source.salesInfo) ?? undefined,
        }
      : {}),
  }, session);
}

export async function updateAdminVenue(id: number, input: AdminVenuePatchInput, session?: AdminSession) {
  if (!hasDatabaseUrl) {
    throw new Error("DATABASE_URL is not configured.");
  }
  assertCanManageSalesInfo(session, input);

  const currentVenue = await prisma.venue.findUniqueOrThrow({
    where: { id },
    include: {
      gallery: {
        orderBy: { sortOrder: "asc" },
      },
      amenities: {
        include: { amenity: true },
        orderBy: { sortOrder: "asc" },
      },
      salesInfo: true,
    },
  });

  const data: Parameters<typeof prisma.venue.update>[0]["data"] = {};
  const nextOnline = input.online ?? currentVenue.online;
  const nextPromoted = input.promoted ?? currentVenue.promoted;
  const nextImageUrl =
    input.imageUrl !== undefined ? input.imageUrl.trim() || null : currentVenue.imageUrl;
  const nextGalleryUrls =
    input.galleryUrls !== undefined
      ? sanitizeStringList(input.galleryUrls)
      : currentVenue.gallery.map((entry) => entry.url);
  const nextAmenities =
    input.amenities !== undefined
      ? sanitizeStringList(input.amenities)
      : currentVenue.amenities.map((entry) => entry.amenity.name);
  const nextEvents =
    input.events !== undefined ? sanitizeStringList(input.events) : currentVenue.events;
  const nextStyles =
    input.styles !== undefined ? sanitizeStringList(input.styles) : currentVenue.styles;
  const previousManagedUploads = sanitizeStringList([
    currentVenue.imageUrl ?? "",
    ...currentVenue.gallery.map((entry) => entry.url),
  ]).filter(isManagedUploadUrl);
  const nextManagedUploads = sanitizeStringList([
    nextImageUrl ?? "",
    ...nextGalleryUrls,
  ]).filter(isManagedUploadUrl);
  const removedManagedUploads = previousManagedUploads.filter(
    (url) => !nextManagedUploads.includes(url)
  );

  if (input.name !== undefined || input.nameI18n !== undefined) {
    const localizedName = resolveLocalizedVenueField(
      input.name,
      (input.nameI18n as LocaleText | undefined) ??
        (currentVenue.nameI18n as LocaleText | undefined) ??
        null,
      currentVenue.name
    );
    data.name = localizedName.base;
    data.nameI18n = localizedName.i18n;
    data.slug = await createUniqueSlug(localizedName.base, id);
  }
  if (input.studio !== undefined || input.studioI18n !== undefined) {
    const localizedStudio = resolveLocalizedVenueField(
      input.studio,
      (input.studioI18n as LocaleText | undefined) ??
        (currentVenue.studioI18n as LocaleText | undefined) ??
        null,
      currentVenue.studio
    );
    data.studio = localizedStudio.base;
    data.studioI18n = localizedStudio.i18n;
  }
  if (input.address !== undefined || input.addressI18n !== undefined) {
    const localizedAddress = resolveLocalizedVenueField(
      input.address,
      (input.addressI18n as LocaleText | undefined) ??
        (currentVenue.addressI18n as LocaleText | undefined) ??
        null,
      currentVenue.address
    );
    data.address = localizedAddress.base;
    data.addressI18n = localizedAddress.i18n;
  }
  if (input.price !== undefined) data.price = input.price;
  if (input.capacity !== undefined) data.capacity = input.capacity;
  if (input.area !== undefined) data.area = input.area;
  if (input.height !== undefined) data.height = input.height;
  if (input.lat !== undefined) data.lat = input.lat;
  if (input.lng !== undefined) data.lng = input.lng;
  if (input.metro !== undefined) data.metro = input.metro;
  if (input.description !== undefined || input.descriptionI18n !== undefined) {
    const localizedDescription = resolveLocalizedVenueField(
      input.description,
      (input.descriptionI18n as LocaleText | undefined) ??
        (currentVenue.descriptionI18n as LocaleText | undefined) ??
        null,
      currentVenue.description
    );
    data.description = localizedDescription.base;
    data.descriptionI18n = localizedDescription.i18n;
  }
  if (input.events !== undefined) data.events = nextEvents;
  if (input.styles !== undefined) data.styles = nextStyles;
  if (input.categoryId !== undefined) {
    const category = await requireVenueCategory(input.categoryId);
    data.categoryId = category.id;
  }
  if (input.imageUrl !== undefined) data.imageUrl = nextImageUrl;
  if (input.online !== undefined) data.online = nextOnline;
  if (input.promoted !== undefined) data.promoted = nextPromoted;
  if (
    input.imageUrl !== undefined ||
    input.galleryUrls !== undefined ||
    input.online !== undefined ||
    input.promoted !== undefined
  ) {
    data.images = countVenueImages(nextImageUrl, nextGalleryUrls);
    data.tags = deriveVenueTags({ online: nextOnline, promoted: nextPromoted });
  }
  if (input.active !== undefined) data.active = input.active;

  await prisma.venue.update({
    where: { id },
    data,
  });

  if (input.galleryUrls !== undefined || input.amenities !== undefined) {
    await syncVenueRelations({
      venueId: id,
      galleryUrls: nextGalleryUrls,
      amenities: nextAmenities,
    });
  }

  if (input.salesInfo !== undefined) {
    await upsertVenueSalesInfo(id, input.salesInfo);
  }

  await cleanupUnusedVenueUploads(removedManagedUploads, id);

  const venue = await prisma.venue.findUniqueOrThrow({
    where: { id },
    include: {
      category: {
        select: { id: true, slug: true, name: true, nameI18n: true },
      },
      gallery: {
        orderBy: { sortOrder: "asc" },
      },
      amenities: {
        include: { amenity: true },
        orderBy: { sortOrder: "asc" },
      },
      reviewEntries: {
        orderBy: { sortOrder: "asc" },
      },
      salesInfo: true,
    },
  });

  return mapAdminVenue(venue, !!session && canViewVenueSalesInfo(session));
}
