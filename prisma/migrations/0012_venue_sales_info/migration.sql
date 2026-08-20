CREATE TYPE "AdminRole" AS ENUM ('OWNER', 'SALES', 'CONTENT');

ALTER TABLE "AdminUser"
ADD COLUMN "role" "AdminRole" NOT NULL DEFAULT 'OWNER';

CREATE TABLE "VenueSalesInfo" (
  "id" TEXT NOT NULL,
  "venueId" INTEGER NOT NULL,
  "partnerName" TEXT,
  "managerName" TEXT,
  "managerPhone" TEXT,
  "managerTelegram" TEXT,
  "partnerPrice" INTEGER,
  "commissionPercent" DOUBLE PRECISION,
  "commissionType" TEXT,
  "paymentTerms" TEXT,
  "contractStatus" TEXT,
  "salesNotes" TEXT,
  "lastContactAt" TIMESTAMP(3),
  "nextFollowUpAt" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,

  CONSTRAINT "VenueSalesInfo_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "VenueSalesInfo_venueId_key" ON "VenueSalesInfo"("venueId");
CREATE INDEX "VenueSalesInfo_nextFollowUpAt_idx" ON "VenueSalesInfo"("nextFollowUpAt");

ALTER TABLE "VenueSalesInfo"
ADD CONSTRAINT "VenueSalesInfo_venueId_fkey"
FOREIGN KEY ("venueId") REFERENCES "Venue"("id") ON DELETE CASCADE ON UPDATE CASCADE;
