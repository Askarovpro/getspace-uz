import { hash } from "bcryptjs";
import { PrismaClient } from "@prisma/client";
import { AMENITY_ICONS } from "../src/lib/data/venues";
import { DEFAULT_VENUE_CATEGORIES } from "../src/lib/data/venue-categories";
import {
  getAmenityLocaleText,
  getCategoryLocaleText,
} from "../src/lib/i18n/demo-translations";

const prisma = new PrismaClient();

async function seedAdmin() {
  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;
  const name = process.env.ADMIN_NAME ?? "Admin";

  if (!email || !password) {
    console.warn("Skipping admin seed because ADMIN_EMAIL or ADMIN_PASSWORD is missing.");
    return;
  }

  const passwordHash = await hash(password, 12);

  await prisma.adminUser.upsert({
    where: { email },
    update: { name, passwordHash },
    create: { email, name, passwordHash, role: "OWNER" },
  });
}

async function seedAmenities() {
  for (const [name, iconKey] of Object.entries(AMENITY_ICONS)) {
    await prisma.amenity.upsert({
      where: { name },
      update: { iconKey, nameI18n: getAmenityLocaleText(name) },
      create: { name, nameI18n: getAmenityLocaleText(name), iconKey },
    });
  }
}

async function seedVenueCategories() {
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
}

async function main() {
  await seedAdmin();
  await seedVenueCategories();
  await seedAmenities();
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
