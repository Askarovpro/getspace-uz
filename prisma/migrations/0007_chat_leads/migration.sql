ALTER TABLE "ChatConversation"
ADD COLUMN "leadName" TEXT,
ADD COLUMN "leadPhone" TEXT,
ADD COLUMN "leadCapturedAt" TIMESTAMP(3),
ADD COLUMN "leadInquiryId" INTEGER;
