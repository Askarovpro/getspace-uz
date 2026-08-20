import { loadEnvConfig } from "@next/env";
import { Prisma, PrismaClient } from "@prisma/client";
import { Client } from "pg";
import { DEFAULT_VENUE_CATEGORIES } from "../src/lib/data/venue-categories";

loadEnvConfig(process.cwd());

const prisma = new PrismaClient({ log: ["error"] });

const LEGACY_CATEGORY_MAP: Record<string, string> = {
  conference_hall: "hall",
  loft: "loft",
  coworking: "minimal",
  hotel_hall: "ballroom",
  restaurant: "banquet",
  outdoor: "garden",
};

const LEGACY_AMENITY_MAP: Record<string, string> = {
  wifi: "Wi-Fi",
  projector: "Проектор",
  screen: "Экран",
  microphone: "Микрофон",
  whiteboard: "Флипчарт",
  parking: "Парковка",
  ac: "Кондиционер",
  catering: "Кухня",
  sound_system: "Звук и свет",
};

const DEFAULT_AMENITY_NAMES = [
  "Wi-Fi",
  "Парковка",
  "Кухня",
  "Звук и свет",
  "Кондиционер",
  "Гардероб",
  "Сцена",
  "Проектор",
  "VIP-зона",
  "Терраса",
  "Сад",
  "Фонтан",
  "Беседки",
  "Детская площадка",
  "Кухня мини",
  "Флипчарт",
  "Комната невесты",
  "Экран",
  "Микрофон",
];

type LegacyVenueStatus = "pending" | "approved" | "rejected" | string;
type LegacyVenueType =
  | "conference_hall"
  | "loft"
  | "coworking"
  | "hotel_hall"
  | "restaurant"
  | "outdoor"
  | string;
type LegacyRequestStatus =
  | "new_request"
  | "contacted"
  | "completed"
  | "cancelled"
  | string;

interface LegacyAdmin {
  email: string;
  password_hash: string;
  name: string;
}

interface LegacyVenue {
  id: string;
  slug: string;
  status: LegacyVenueStatus;
  name_uz: string;
  name_ru: string;
  name_en: string;
  description_uz: string;
  description_ru: string;
  description_en: string;
  type: LegacyVenueType;
  capacity: number;
  area: number;
  price_min: number;
  price_max: number;
  city: string;
  district: string;
  address: string;
  landmark: string;
  latitude: number | null;
  longitude: number | null;
  phone: string;
  contact_name: string;
  rating: number;
  reviews_count: number;
  created_at: Date;
  updated_at: Date;
}

interface LegacyVenueImage {
  venue_id: string;
  url: string;
  order: number;
  is_cover: boolean;
}

interface LegacyVenueAmenity {
  venue_id: string;
  amenity: string;
}

interface LegacyRequest {
  venue_id: string | null;
  client_name: string;
  client_phone: string;
  event_type: string;
  guest_count: number;
  preferred_date: string | Date | null;
  status: LegacyRequestStatus;
  created_at: Date;
}

function firstNonEmpty(...values: Array<string | null | undefined>) {
  for (const value of values) {
    const trimmed = value?.trim();

    if (trimmed) {
      return trimmed;
    }
  }

  return "";
}

function mapCategorySlug(type: LegacyVenueType) {
  return LEGACY_CATEGORY_MAP[type] ?? "hall";
}

function mapAmenityName(legacyAmenity: string) {
  return LEGACY_AMENITY_MAP[legacyAmenity] ?? legacyAmenity.replace(/_/g, " ");
}

function mapInquiryStatus(status: LegacyRequestStatus): "NEW" | "IN_PROGRESS" | "DONE" {
  switch (status) {
    case "contacted":
      return "IN_PROGRESS";
    case "completed":
    case "cancelled":
      return "DONE";
    default:
      return "NEW";
  }
}

function toLocaleJson(
  uzValue?: string | null,
  ruValue?: string | null,
  enValue?: string | null
): Prisma.InputJsonValue | undefined {
  const uz = firstNonEmpty(uzValue);
  const ru = firstNonEmpty(ruValue, uz);
  const en = firstNonEmpty(enValue);
  const payload: Record<string, string> = {};

  if (uz) {
    payload.uz = uz;
  }

  if (ru) {
    payload.ru = ru;
  }

  if (en) {
    payload.en = en;
  }

  return Object.keys(payload).length > 0 ? payload : undefined;
}

function toDate(value: string | Date | null | undefined) {
  if (!value) {
    return null;
  }

  if (value instanceof Date) {
    return value;
  }

  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

function averagePrice(minPrice: number, maxPrice: number) {
  if (Number.isFinite(minPrice) && Number.isFinite(maxPrice) && minPrice > 0 && maxPrice > 0) {
    return Math.round((minPrice + maxPrice) / 2);
  }

  if (Number.isFinite(minPrice) && minPrice > 0) {
    return Math.round(minPrice);
  }

  if (Number.isFinite(maxPrice) && maxPrice > 0) {
    return Math.round(maxPrice);
  }

  return 0;
}

async function assertTargetDatabaseIsReady() {
  const [venueCount, inquiryCount, chatConversationCount, chatMessageCount] =
    await prisma.$transaction([
      prisma.venue.count(),
      prisma.inquiry.count(),
      prisma.chatConversation.count(),
      prisma.chatMessage.count(),
    ]);

  if (
    venueCount > 0 ||
    inquiryCount > 0 ||
    chatConversationCount > 0 ||
    chatMessageCount > 0
  ) {
    throw new Error(
      "Target database is not empty. Create a fresh database for the new app before running this migration."
    );
  }
}

async function ensureReferenceData() {
  for (const category of DEFAULT_VENUE_CATEGORIES) {
    await prisma.venueCategory.upsert({
      where: { slug: category.slug },
      update: {
        name: category.name,
        nameI18n: { uz: category.name, ru: category.name },
        sortOrder: category.sortOrder,
        active: true,
      },
      create: {
        slug: category.slug,
        name: category.name,
        nameI18n: { uz: category.name, ru: category.name },
        sortOrder: category.sortOrder,
        active: true,
      },
    });
  }

  for (const amenityName of DEFAULT_AMENITY_NAMES) {
    await prisma.amenity.upsert({
      where: { name: amenityName },
      update: {},
      create: {
        name: amenityName,
        nameI18n: { uz: amenityName, ru: amenityName },
        iconKey: null,
      },
    });
  }
}

async function fetchLegacyData(legacyClient: Client) {
  const admins = await legacyClient.query<LegacyAdmin>(
    `select email, password_hash, name from admins order by created_at asc`
  );
  const venues = await legacyClient.query<LegacyVenue>(
    `
      select
        id,
        slug,
        status,
        name_uz,
        name_ru,
        name_en,
        description_uz,
        description_ru,
        description_en,
        type,
        capacity,
        area,
        price_min,
        price_max,
        city,
        district,
        address,
        landmark,
        latitude,
        longitude,
        phone,
        contact_name,
        rating,
        reviews_count,
        created_at,
        updated_at
      from venues
      order by created_at asc
    `
  );
  const images = await legacyClient.query<LegacyVenueImage>(
    `select venue_id, url, "order", is_cover from venue_images order by venue_id asc, "order" asc, id asc`
  );
  const amenities = await legacyClient.query<LegacyVenueAmenity>(
    `select venue_id, amenity from venue_amenities order by venue_id asc, amenity asc`
  );
  const requests = await legacyClient.query<LegacyRequest>(
    `
      select venue_id, client_name, client_phone, event_type, guest_count, preferred_date, status, created_at
      from requests
      order by created_at asc
    `
  );

  return {
    admins: admins.rows,
    venues: venues.rows,
    images: images.rows,
    amenities: amenities.rows,
    requests: requests.rows,
  };
}

async function migrateAdmins(admins: LegacyAdmin[]) {
  for (const admin of admins) {
    await prisma.adminUser.upsert({
      where: { email: admin.email },
      update: {
        name: firstNonEmpty(admin.name, admin.email),
        passwordHash: admin.password_hash,
      },
      create: {
        email: admin.email,
        name: firstNonEmpty(admin.name, admin.email),
        passwordHash: admin.password_hash,
      },
    });
  }
}

async function migrateVenues(
  venues: LegacyVenue[],
  images: LegacyVenueImage[],
  amenities: LegacyVenueAmenity[],
  requests: LegacyRequest[]
) {
  const categoryIdBySlug = new Map(
    (await prisma.venueCategory.findMany({ select: { id: true, slug: true } })).map((category) => [
      category.slug,
      category.id,
    ])
  );
  const amenityIdByName = new Map(
    (await prisma.amenity.findMany({ select: { id: true, name: true } })).map((amenity) => [
      amenity.name,
      amenity.id,
    ])
  );
  const imagesByVenueId = new Map<string, LegacyVenueImage[]>();
  const amenitiesByVenueId = new Map<string, string[]>();
  const eventTypesByVenueId = new Map<string, Set<string>>();
  const legacyVenueNameById = new Map<string, string>();
  const newVenueIdByLegacyId = new Map<string, number>();

  for (const venue of venues) {
    legacyVenueNameById.set(venue.id, firstNonEmpty(venue.name_uz, venue.name_ru, venue.name_en, venue.slug));
  }

  for (const image of images) {
    const currentImages = imagesByVenueId.get(image.venue_id) ?? [];
    currentImages.push(image);
    imagesByVenueId.set(image.venue_id, currentImages);
  }

  for (const amenity of amenities) {
    const currentAmenities = amenitiesByVenueId.get(amenity.venue_id) ?? [];
    currentAmenities.push(mapAmenityName(amenity.amenity));
    amenitiesByVenueId.set(amenity.venue_id, currentAmenities);
  }

  for (const request of requests) {
    if (!request.venue_id) {
      continue;
    }

    const eventType = firstNonEmpty(request.event_type);

    if (!eventType) {
      continue;
    }

    const currentEventTypes = eventTypesByVenueId.get(request.venue_id) ?? new Set<string>();
    currentEventTypes.add(eventType);
    eventTypesByVenueId.set(request.venue_id, currentEventTypes);
  }

  let migratedVenues = 0;

  for (const legacyVenue of venues) {
    const categorySlug = mapCategorySlug(legacyVenue.type);
    const categoryId = categoryIdBySlug.get(categorySlug);

    if (!categoryId) {
      throw new Error(`Missing category for slug: ${categorySlug}`);
    }

    const venueImages = [...(imagesByVenueId.get(legacyVenue.id) ?? [])]
      .sort((left, right) => Number(left.order) - Number(right.order))
      .filter((image) => firstNonEmpty(image.url));
    const imageUrls = [...new Set(venueImages.map((image) => image.url.trim()))];
    const coverImageUrl =
      venueImages.find((image) => image.is_cover)?.url?.trim() ?? imageUrls[0] ?? null;
    const amenityNames = [...new Set(amenitiesByVenueId.get(legacyVenue.id) ?? [])].filter(Boolean);
    const amenityIds = amenityNames
      .map((amenityName) => amenityIdByName.get(amenityName))
      .filter((amenityId): amenityId is string => Boolean(amenityId));
    const eventTypes = [...(eventTypesByVenueId.get(legacyVenue.id) ?? new Set<string>())];
    const name = firstNonEmpty(
      legacyVenue.name_uz,
      legacyVenue.name_ru,
      legacyVenue.name_en,
      legacyVenue.slug
    );
    const studio = firstNonEmpty(legacyVenue.contact_name, legacyVenue.city, "Getspace");
    const address = firstNonEmpty(
      legacyVenue.address,
      [legacyVenue.city, legacyVenue.district].filter(Boolean).join(", "),
      name
    );
    const description = firstNonEmpty(
      legacyVenue.description_uz,
      legacyVenue.description_ru,
      legacyVenue.description_en,
      [name, legacyVenue.landmark].filter(Boolean).join(". "),
      `${name} venue`
    );
    const createdAt = toDate(legacyVenue.created_at) ?? new Date();
    const updatedAt = toDate(legacyVenue.updated_at) ?? createdAt;

    const createdVenue = await prisma.venue.create({
      data: {
        slug: firstNonEmpty(legacyVenue.slug, name.toLowerCase().replace(/\s+/g, "-")),
        name,
        nameI18n: toLocaleJson(
          legacyVenue.name_uz,
          legacyVenue.name_ru,
          legacyVenue.name_en
        ),
        studio,
        studioI18n: toLocaleJson(studio, studio),
        address,
        addressI18n: toLocaleJson(address, address),
        area: Math.max(1, Math.round(legacyVenue.area || 1)),
        height: 3,
        price: averagePrice(legacyVenue.price_min, legacyVenue.price_max),
        rating: legacyVenue.rating ?? 0,
        reviews: legacyVenue.reviews_count ?? 0,
        tags: [],
        events: eventTypes,
        styles: [],
        online: false,
        promoted: false,
        lat: legacyVenue.latitude,
        lng: legacyVenue.longitude,
        metro: null,
        gradient: null,
        categoryId,
        capacity: Math.max(1, legacyVenue.capacity || 1),
        description,
        descriptionI18n: toLocaleJson(
          legacyVenue.description_uz,
          legacyVenue.description_ru,
          legacyVenue.description_en
        ),
        images: imageUrls.length,
        imageUrl: coverImageUrl,
        active: legacyVenue.status !== "rejected",
        createdAt,
        updatedAt,
      },
    });

    newVenueIdByLegacyId.set(legacyVenue.id, createdVenue.id);

    if (imageUrls.length > 0) {
      await prisma.venueImage.createMany({
        data: imageUrls.map((url, index) => ({
          venueId: createdVenue.id,
          url,
          sortOrder: index,
        })),
      });
    }

    if (amenityIds.length > 0) {
      await prisma.venueAmenity.createMany({
        data: amenityIds.map((amenityId, index) => ({
          venueId: createdVenue.id,
          amenityId,
          sortOrder: index,
        })),
      });
    }

    migratedVenues += 1;
    console.log(`Migrated venue ${migratedVenues}/${venues.length}: ${name}`);
  }

  return {
    newVenueIdByLegacyId,
    legacyVenueNameById,
    migratedVenues,
  };
}

async function migrateRequests(
  requests: LegacyRequest[],
  newVenueIdByLegacyId: Map<string, number>,
  legacyVenueNameById: Map<string, string>
) {
  let migratedRequests = 0;

  for (const request of requests) {
    const venueId = request.venue_id ? newVenueIdByLegacyId.get(request.venue_id) ?? null : null;
    const createdAt = toDate(request.created_at) ?? new Date();
    const eventDate = toDate(request.preferred_date);

    await prisma.inquiry.create({
      data: {
        type: "BOOKING",
        status: mapInquiryStatus(request.status),
        venueId,
        venueNameSnapshot:
          request.venue_id && !venueId
            ? legacyVenueNameById.get(request.venue_id) ?? null
            : null,
        name: firstNonEmpty(request.client_name) || null,
        phone: firstNonEmpty(request.client_phone),
        guests:
          Number.isFinite(request.guest_count) && request.guest_count > 0
            ? String(request.guest_count)
            : null,
        eventDate,
        sourcePath: "legacy-request",
        createdAt,
        updatedAt: createdAt,
      },
    });

    migratedRequests += 1;
  }

  return migratedRequests;
}

async function main() {
  const legacyDatabaseUrl = process.env.LEGACY_DATABASE_URL;
  const targetDatabaseUrl = process.env.DATABASE_URL;

  if (!targetDatabaseUrl) {
    throw new Error("DATABASE_URL is not configured.");
  }

  if (!legacyDatabaseUrl) {
    throw new Error("LEGACY_DATABASE_URL is not configured.");
  }

  const legacyClient = new Client({ connectionString: legacyDatabaseUrl });

  await legacyClient.connect();

  try {
    await assertTargetDatabaseIsReady();
    await ensureReferenceData();

    const { admins, venues, images, amenities, requests } = await fetchLegacyData(legacyClient);

    console.log(`Found ${admins.length} admin(s), ${venues.length} venue(s), and ${requests.length} request(s) in the legacy database.`);

    await migrateAdmins(admins);

    const { newVenueIdByLegacyId, legacyVenueNameById, migratedVenues } = await migrateVenues(
      venues,
      images,
      amenities,
      requests
    );
    const migratedRequests = await migrateRequests(
      requests,
      newVenueIdByLegacyId,
      legacyVenueNameById
    );

    console.log(`Legacy migration complete. Migrated ${migratedVenues} venue(s) and ${migratedRequests} request(s).`);
  } finally {
    await legacyClient.end();
  }
}

void main()
  .catch((error) => {
    console.error(error instanceof Error ? error.message : "Legacy migration failed.");
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
