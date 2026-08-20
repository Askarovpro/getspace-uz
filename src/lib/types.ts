import type { LocaleText } from "@/lib/i18n/localize";

export interface Review {
  name: string;
  rating: number;
  text: string;
  date: string;
}

export interface AmenityItem {
  name: string;
  iconKey?: string | null;
  nameI18n?: LocaleText | null;
}

export interface VenueCategorySummary {
  id: string;
  slug: string;
  name: string;
  nameI18n?: LocaleText | null;
}

export interface VenueCategoryOption extends VenueCategorySummary {
  active: boolean;
  sortOrder: number;
  venueCount?: number;
}

export type AdBannerPlacement = "listing_inline";

export interface PublicAdBanner {
  id: string;
  placement: AdBannerPlacement;
  brandLabel: string;
  title: string;
  titleI18n?: LocaleText | null;
  description: string;
  descriptionI18n?: LocaleText | null;
  ctaLabel: string;
  ctaLabelI18n?: LocaleText | null;
  targetUrl: string;
  imageUrl: string;
}

export interface Venue {
  id: number;
  slug: string;
  name: string;
  nameI18n?: LocaleText | null;
  studio: string;
  studioI18n?: LocaleText | null;
  address: string;
  addressI18n?: LocaleText | null;
  area: number;
  height: number;
  price: number;
  rating: number;
  reviews: number;
  tags: string[];
  online: boolean;
  lat: number | null;
  lng: number | null;
  metro: number | null;
  gradient: string;
  type: string;
  typeLabel?: string;
  categoryId?: string;
  category?: VenueCategorySummary;
  capacity: number;
  description: string;
  descriptionI18n?: LocaleText | null;
  events: string[];
  styles: string[];
  amenities: string[];
  amenityDetails?: AmenityItem[];
  images: number;
  imageUrl: string;
  galleryUrls: string[];
  reviewsList: Review[];
  promoted?: boolean;
  salesInfo?: VenueSalesInfo | null;
}

export interface VenueSalesInfo {
  partnerName?: string | null;
  managerName?: string | null;
  managerPhone?: string | null;
  managerTelegram?: string | null;
  partnerPrice?: number | null;
  priceHalfDay?: number | null;
  priceDay?: number | null;
  minBooking?: string | null;
  commissionPercent?: number | null;
  commissionType?: string | null;
  paymentTerms?: string | null;
  contractStatus?: string | null;
  includedServices?: string | null;
  extraServices?: string | null;
  decisionMakerRole?: string | null;
  salesNotes?: string | null;
  lastContactAt?: string | null;
  nextFollowUpAt?: string | null;
}

export type SortOption = "recommended" | "price_asc" | "price_desc" | "rating";

export type ViewMode = "list" | "map" | "split";

export interface FilterState {
  category: string[];
  event: string[];
  capacity: string[];
  amenities: string[];
  style: string[];
}

export interface FilterSectionConfig {
  key: keyof FilterState;
  label: string;
  options: string[];
}
