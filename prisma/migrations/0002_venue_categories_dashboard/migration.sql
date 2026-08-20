-- CreateTable
CREATE TABLE "VenueCategory" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "VenueCategory_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "VenueCategory_slug_key" ON "VenueCategory"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "VenueCategory_name_key" ON "VenueCategory"("name");

-- Seed default categories
INSERT INTO "VenueCategory" ("id", "slug", "name", "sortOrder", "active", "createdAt", "updatedAt")
VALUES
    ('vc_ballroom', 'ballroom', 'Bal zali', 10, true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    ('vc_hall', 'hall', 'Zal', 20, true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    ('vc_terrace', 'terrace', 'Terrasa', 30, true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    ('vc_garden', 'garden', 'Bog''', 40, true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    ('vc_loft', 'loft', 'Loft', 50, true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    ('vc_lounge', 'lounge', 'Lounge', 60, true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    ('vc_minimal', 'minimal', 'Minimal', 70, true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    ('vc_banquet', 'banquet', 'Banket zali', 80, true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);

-- AlterTable
ALTER TABLE "Venue" ADD COLUMN "categoryId" TEXT;

-- Backfill category relation from legacy enum values
UPDATE "Venue"
SET "categoryId" = CASE "type"
    WHEN 'BALLROOM' THEN 'vc_ballroom'
    WHEN 'HALL' THEN 'vc_hall'
    WHEN 'TERRACE' THEN 'vc_terrace'
    WHEN 'GARDEN' THEN 'vc_garden'
    WHEN 'LOFT' THEN 'vc_loft'
    WHEN 'LOUNGE' THEN 'vc_lounge'
    WHEN 'MINIMAL' THEN 'vc_minimal'
    WHEN 'BANQUET' THEN 'vc_banquet'
    ELSE 'vc_hall'
END;

-- AlterTable
ALTER TABLE "Venue" ALTER COLUMN "categoryId" SET NOT NULL;

-- CreateIndex
CREATE INDEX "Venue_categoryId_idx" ON "Venue"("categoryId");

-- AddForeignKey
ALTER TABLE "Venue" ADD CONSTRAINT "Venue_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "VenueCategory"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- Drop legacy enum-backed type column
ALTER TABLE "Venue" DROP COLUMN "type";

-- DropEnum
DROP TYPE "VenueType";
