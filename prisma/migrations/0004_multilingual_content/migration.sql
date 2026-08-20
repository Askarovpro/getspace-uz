ALTER TABLE "VenueCategory"
ADD COLUMN "nameI18n" JSONB;

ALTER TABLE "Venue"
ADD COLUMN "nameI18n" JSONB,
ADD COLUMN "studioI18n" JSONB,
ADD COLUMN "addressI18n" JSONB,
ADD COLUMN "descriptionI18n" JSONB;

ALTER TABLE "Amenity"
ADD COLUMN "nameI18n" JSONB;

UPDATE "VenueCategory"
SET "nameI18n" = jsonb_build_object('uz', "name", 'ru', "name")
WHERE "nameI18n" IS NULL;

UPDATE "Amenity"
SET "nameI18n" = jsonb_build_object('uz', "name", 'ru', "name")
WHERE "nameI18n" IS NULL;

UPDATE "Venue"
SET
  "nameI18n" = jsonb_build_object('uz', "name", 'ru', "name"),
  "studioI18n" = jsonb_build_object('uz', "studio", 'ru', "studio"),
  "addressI18n" = jsonb_build_object('uz', "address", 'ru', "address"),
  "descriptionI18n" = jsonb_build_object('uz', "description", 'ru', "description")
WHERE
  "nameI18n" IS NULL
  OR "studioI18n" IS NULL
  OR "addressI18n" IS NULL
  OR "descriptionI18n" IS NULL;
