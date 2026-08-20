CREATE TABLE "AdBanner" (
    "id" TEXT NOT NULL,
    "placement" TEXT NOT NULL,
    "brandLabel" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "titleI18n" JSONB,
    "description" TEXT NOT NULL,
    "descriptionI18n" JSONB,
    "ctaLabel" TEXT NOT NULL,
    "ctaLabelI18n" JSONB,
    "targetUrl" TEXT NOT NULL,
    "imageUrl" TEXT NOT NULL,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AdBanner_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "AdBanner_placement_active_sortOrder_idx"
ON "AdBanner"("placement", "active", "sortOrder");

INSERT INTO "AdBanner" (
    "id",
    "placement",
    "brandLabel",
    "title",
    "titleI18n",
    "description",
    "descriptionI18n",
    "ctaLabel",
    "ctaLabelI18n",
    "targetUrl",
    "imageUrl",
    "active",
    "sortOrder",
    "createdAt",
    "updatedAt"
)
VALUES (
    'seed_ad_listing_inline_eventmaker',
    'listing_inline',
    'eventmaker.uz',
    'To‘ylarni turnkey tashkil qilish',
    '{"uz":"To‘ylarni turnkey tashkil qilish","ru":"Организация свадеб под ключ"}',
    'Dekor, koordinatsiya, banket — 500+ mehmon uchun. 200 dan ortiq muvaffaqiyatli tadbir.',
    '{"uz":"Dekor, koordinatsiya, banket — 500+ mehmon uchun. 200 dan ortiq muvaffaqiyatli tadbir.","ru":"Декор, координация, банкет — от 500 гостей. Более 200 успешных мероприятий."}',
    'Batafsil',
    '{"uz":"Batafsil","ru":"Узнать больше"}',
    'https://eventmaker.uz/',
    'https://images.unsplash.com/photo-1519741497674-611481863552?w=1200&h=400&fit=crop&q=80',
    true,
    0,
    CURRENT_TIMESTAMP,
    CURRENT_TIMESTAMP
);
