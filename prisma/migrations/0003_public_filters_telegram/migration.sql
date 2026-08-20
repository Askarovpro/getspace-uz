ALTER TABLE "Venue"
ADD COLUMN "events" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN "styles" TEXT[] DEFAULT ARRAY[]::TEXT[];

UPDATE "Venue"
SET
  "events" = CASE
    WHEN "slug" = 'grand-ballroom' THEN ARRAY['To''y', 'Korporativ', 'Gala']::TEXT[]
    WHEN "slug" = 'ivory-hall' THEN ARRAY['To''y', 'Yubiley', 'Korporativ']::TEXT[]
    WHEN "slug" = 'crystal-terrace' THEN ARRAY['To''y', 'Korporativ', 'Fotosessiya']::TEXT[]
    WHEN "slug" = 'garden-pavilion' THEN ARRAY['To''y', 'Oilaviy bayram', 'Fotosessiya']::TEXT[]
    WHEN "slug" = 'loft-studio' THEN ARRAY['Tug''ilgan kun', 'Fotosessiya', 'Workshop']::TEXT[]
    WHEN "slug" = 'silk-road-lounge' THEN ARRAY['To''y', 'Korporativ', 'Private dinner']::TEXT[]
    WHEN "slug" = 'minimal-zal' THEN ARRAY['Konferensiya', 'Workshop', 'Prezentatsiya']::TEXT[]
    WHEN "slug" = 'royal-banquet' THEN ARRAY['To''y', 'Korporativ', 'Yubiley']::TEXT[]
    ELSE "events"
  END,
  "styles" = CASE
    WHEN "slug" = 'grand-ballroom' THEN ARRAY['Klassik', 'Premium']::TEXT[]
    WHEN "slug" = 'ivory-hall' THEN ARRAY['Klassik', 'Elegant']::TEXT[]
    WHEN "slug" = 'crystal-terrace' THEN ARRAY['Modern', 'Panorama']::TEXT[]
    WHEN "slug" = 'garden-pavilion' THEN ARRAY['Garden', 'Natural']::TEXT[]
    WHEN "slug" = 'loft-studio' THEN ARRAY['Loft', 'Industrial']::TEXT[]
    WHEN "slug" = 'silk-road-lounge' THEN ARRAY['Sharqona', 'Premium']::TEXT[]
    WHEN "slug" = 'minimal-zal' THEN ARRAY['Minimal', 'Light']::TEXT[]
    WHEN "slug" = 'royal-banquet' THEN ARRAY['Saroy', 'Luxury']::TEXT[]
    ELSE "styles"
  END;

ALTER TABLE "Venue"
ALTER COLUMN "events" SET NOT NULL,
ALTER COLUMN "styles" SET NOT NULL;
