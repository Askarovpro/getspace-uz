import { loadEnvConfig } from "@next/env";
import { PrismaClient } from "@prisma/client";
import { AMENITY_ICONS, VENUES } from "../src/lib/data/venues";
import { DEFAULT_VENUE_CATEGORIES } from "../src/lib/data/venue-categories";
import {
  getAmenityLocaleText,
  getCategoryLocaleText,
  getVenueLocaleField,
} from "../src/lib/i18n/demo-translations";

loadEnvConfig(process.cwd());

const prisma = new PrismaClient();

function slugify(input: string) {
  return input
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^\w\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

async function ensureAmenities() {
  for (const [name, iconKey] of Object.entries(AMENITY_ICONS)) {
    await prisma.amenity.upsert({
      where: { name },
      update: { iconKey, nameI18n: getAmenityLocaleText(name) },
      create: { name, nameI18n: getAmenityLocaleText(name), iconKey },
    });
  }
}

async function ensureVenueCategories() {
  for (const category of DEFAULT_VENUE_CATEGORIES) {
    await prisma.venueCategory.upsert({
      where: { slug: category.slug },
      update: {
        name: category.name,
        nameI18n: getCategoryLocaleText(category.slug, category.name),
        sortOrder: category.sortOrder,
        active: true,
      },
      create: {
        slug: category.slug,
        name: category.name,
        nameI18n: getCategoryLocaleText(category.slug, category.name),
        sortOrder: category.sortOrder,
        active: true,
      },
    });
  }

  const categories = await prisma.venueCategory.findMany({
    select: { id: true, slug: true },
  });

  return new Map(categories.map((category) => [category.slug, category.id]));
}

async function seedDemoVenues() {
  const categoryMap = await ensureVenueCategories();
  const fallbackCategoryId = categoryMap.get("hall") ?? categoryMap.values().next().value;

  if (!fallbackCategoryId) {
    throw new Error("Venue categories were not initialized.");
  }

  for (const venue of VENUES) {
    const categoryId = categoryMap.get(venue.type) ?? fallbackCategoryId;

    const createdVenue = await prisma.venue.upsert({
      where: { id: venue.id },
      update: {
        slug: slugify(venue.name),
        name: venue.name,
        nameI18n: getVenueLocaleField(venue.id, "name", venue.name),
        studio: venue.studio,
        studioI18n: getVenueLocaleField(venue.id, "studio", venue.studio),
        address: venue.address,
        addressI18n: getVenueLocaleField(venue.id, "address", venue.address),
        area: venue.area,
        height: venue.height,
        price: venue.price,
        rating: venue.rating,
        reviews: venue.reviews,
        tags: venue.tags,
        online: venue.online,
        promoted: venue.promoted ?? false,
        lat: venue.lat,
        lng: venue.lng,
        metro: venue.metro,
        gradient: venue.gradient,
        categoryId,
        capacity: venue.capacity,
        description: venue.description,
        descriptionI18n: getVenueLocaleField(venue.id, "description", venue.description),
        events: venue.events,
        styles: venue.styles,
        images: venue.images,
        imageUrl: venue.imageUrl,
        active: true,
      },
      create: {
        id: venue.id,
        slug: slugify(venue.name),
        name: venue.name,
        nameI18n: getVenueLocaleField(venue.id, "name", venue.name),
        studio: venue.studio,
        studioI18n: getVenueLocaleField(venue.id, "studio", venue.studio),
        address: venue.address,
        addressI18n: getVenueLocaleField(venue.id, "address", venue.address),
        area: venue.area,
        height: venue.height,
        price: venue.price,
        rating: venue.rating,
        reviews: venue.reviews,
        tags: venue.tags,
        online: venue.online,
        promoted: venue.promoted ?? false,
        lat: venue.lat,
        lng: venue.lng,
        metro: venue.metro,
        gradient: venue.gradient,
        categoryId,
        capacity: venue.capacity,
        description: venue.description,
        descriptionI18n: getVenueLocaleField(venue.id, "description", venue.description),
        events: venue.events,
        styles: venue.styles,
        images: venue.images,
        imageUrl: venue.imageUrl,
        active: true,
      },
    });

    await prisma.venueImage.deleteMany({ where: { venueId: createdVenue.id } });
    await prisma.venueAmenity.deleteMany({ where: { venueId: createdVenue.id } });
    await prisma.venueReview.deleteMany({ where: { venueId: createdVenue.id } });

    if (venue.galleryUrls.length > 0) {
      await prisma.venueImage.createMany({
        data: venue.galleryUrls.map((url, index) => ({
          venueId: createdVenue.id,
          url,
          sortOrder: index,
        })),
      });
    }

    for (const [index, amenityName] of venue.amenities.entries()) {
      const amenity = await prisma.amenity.findUnique({ where: { name: amenityName } });

      if (!amenity) {
        continue;
      }

      await prisma.venueAmenity.create({
        data: {
          venueId: createdVenue.id,
          amenityId: amenity.id,
          sortOrder: index,
        },
      });
    }

    if (venue.reviewsList.length > 0) {
      await prisma.venueReview.createMany({
        data: venue.reviewsList.map((review, index) => ({
          venueId: createdVenue.id,
          name: review.name,
          rating: review.rating,
          text: review.text,
          dateLabel: review.date,
          sortOrder: index,
        })),
      });
    }
  }
}

async function resetSequences() {
  await prisma.$executeRawUnsafe(
    `SELECT setval(pg_get_serial_sequence('"Venue"', 'id'), COALESCE((SELECT MAX(id) FROM "Venue"), 1), true);`
  );
}

async function main() {
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL is not configured.");
  }

  await ensureAmenities();
  await seedDemoVenues();
  await resetSequences();
}

main()
  .then(() => {
    console.log(`Seeded ${VENUES.length} demo venues.`);
  })
  .catch((error) => {
    console.error(error instanceof Error ? error.message : "Failed to seed demo venues.");
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
