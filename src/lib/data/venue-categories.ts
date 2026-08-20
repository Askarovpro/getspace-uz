export interface DefaultVenueCategoryDefinition {
  slug: string;
  name: string;
  sortOrder: number;
}

export const DEFAULT_VENUE_CATEGORIES: DefaultVenueCategoryDefinition[] = [
  { slug: "ballroom", name: "Bal zali", sortOrder: 10 },
  { slug: "hall", name: "Zal", sortOrder: 20 },
  { slug: "terrace", name: "Terrasa", sortOrder: 30 },
  { slug: "garden", name: "Bog'", sortOrder: 40 },
  { slug: "loft", name: "Loft", sortOrder: 50 },
  { slug: "lounge", name: "Lounge", sortOrder: 60 },
  { slug: "minimal", name: "Minimal", sortOrder: 70 },
  { slug: "banquet", name: "Banket zali", sortOrder: 80 },
];

export function getDefaultVenueCategoryName(slug: string) {
  return (
    DEFAULT_VENUE_CATEGORIES.find((category) => category.slug === slug)?.name ?? slug
  );
}
