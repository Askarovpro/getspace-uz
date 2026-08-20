CREATE TYPE "VenueReviewStatus" AS ENUM ('PENDING', 'APPROVED', 'REJECTED');

ALTER TABLE "VenueReview"
ADD COLUMN "phone" TEXT,
ADD COLUMN "status" "VenueReviewStatus" NOT NULL DEFAULT 'APPROVED',
ADD COLUMN "sourcePath" TEXT;

CREATE INDEX "VenueReview_status_createdAt_idx" ON "VenueReview"("status", "createdAt");
