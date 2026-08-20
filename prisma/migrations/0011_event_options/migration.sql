CREATE TABLE "EventOption" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "nameI18n" JSONB,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "EventOption_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "EventOption_name_key" ON "EventOption"("name");
CREATE INDEX "EventOption_active_sortOrder_name_idx" ON "EventOption"("active", "sortOrder", "name");
