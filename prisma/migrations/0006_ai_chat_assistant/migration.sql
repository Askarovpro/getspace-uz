CREATE TYPE "ChatConversationStatus" AS ENUM ('OPEN', 'NEEDS_HUMAN', 'RESOLVED');
CREATE TYPE "ChatMessageRole" AS ENUM ('USER', 'ASSISTANT');

CREATE TABLE "ChatConversation" (
    "id" TEXT NOT NULL,
    "visitorId" TEXT NOT NULL,
    "locale" TEXT NOT NULL,
    "sourcePath" TEXT,
    "status" "ChatConversationStatus" NOT NULL DEFAULT 'OPEN',
    "handoffReason" TEXT,
    "lastMessagePreview" TEXT,
    "lastResponseId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ChatConversation_pkey" PRIMARY KEY ("id")
);

INSERT INTO "ChatConversation" (
    "id",
    "visitorId",
    "locale",
    "sourcePath",
    "status",
    "lastMessagePreview",
    "createdAt",
    "updatedAt"
)
SELECT
    'legacy_' || md5("visitorId"),
    "visitorId",
    MIN("locale") AS "locale",
    MAX("sourcePath") AS "sourcePath",
    'OPEN'::"ChatConversationStatus",
    MAX("text") AS "lastMessagePreview",
    MIN("createdAt") AS "createdAt",
    MAX("updatedAt") AS "updatedAt"
FROM "ChatMessage"
GROUP BY "visitorId";

ALTER TABLE "ChatMessage"
ADD COLUMN "conversationId" TEXT,
ADD COLUMN "role" "ChatMessageRole" NOT NULL DEFAULT 'USER',
ADD COLUMN "aiModel" TEXT,
ADD COLUMN "handoffReason" TEXT;

UPDATE "ChatMessage"
SET "conversationId" = 'legacy_' || md5("visitorId");

ALTER TABLE "ChatMessage"
ALTER COLUMN "conversationId" SET NOT NULL;

CREATE UNIQUE INDEX "ChatConversation_visitorId_key" ON "ChatConversation"("visitorId");
CREATE INDEX "ChatConversation_status_updatedAt_idx" ON "ChatConversation"("status", "updatedAt");
CREATE INDEX "ChatConversation_updatedAt_idx" ON "ChatConversation"("updatedAt");
CREATE INDEX "ChatMessage_conversationId_createdAt_idx" ON "ChatMessage"("conversationId", "createdAt");

ALTER TABLE "ChatMessage"
ADD CONSTRAINT "ChatMessage_conversationId_fkey"
FOREIGN KEY ("conversationId") REFERENCES "ChatConversation"("id") ON DELETE CASCADE ON UPDATE CASCADE;
