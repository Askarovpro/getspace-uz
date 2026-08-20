CREATE TABLE "ChatMessage" (
  "id" SERIAL NOT NULL,
  "visitorId" TEXT NOT NULL,
  "locale" TEXT NOT NULL,
  "sourcePath" TEXT,
  "text" TEXT NOT NULL,
  "telegramMessageId" TEXT,
  "telegramDeliveredAt" TIMESTAMP(3),
  "telegramError" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT "ChatMessage_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "ChatMessage_createdAt_idx" ON "ChatMessage"("createdAt");
CREATE INDEX "ChatMessage_visitorId_idx" ON "ChatMessage"("visitorId");
