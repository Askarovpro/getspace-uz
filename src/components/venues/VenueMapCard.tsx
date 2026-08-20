"use client";

import Link from "next/link";
import { Star, MapPin, Maximize2, Users } from "lucide-react";
import { usePublicLocale } from "@/components/i18n/LocaleProvider";
import { getPublicVenuePath } from "@/lib/i18n/paths";
import { Venue } from "@/lib/types";
import { formatPrice } from "@/lib/data/venues";
import { ICON } from "@/lib/icons";
import VenuePlaceholder from "./VenuePlaceholder";

interface VenueMapCardProps {
  venue: Venue;
  isActive: boolean;
  onHover: (id: number | null) => void;
}

export default function VenueMapCard({ venue, isActive, onHover }: VenueMapCardProps) {
  const locale = usePublicLocale();
  return (
    <Link
      href={getPublicVenuePath(locale, venue.slug)}
      onMouseEnter={() => onHover(venue.id)}
      onMouseLeave={() => onHover(null)}
      onTouchStart={() => onHover(venue.id)}
      className={`group relative flex min-h-[104px] gap-3 rounded-2xl border border-transparent p-2.5 transition-[background-color,box-shadow,border-color] duration-200 ease-out ${
        isActive
          ? "border-navy/15 bg-navy/[0.055] shadow-[0_8px_24px_rgba(6,45,96,0.10)]"
          : "bg-white hover:border-line-dark hover:bg-surface-light/70 active:bg-surface-light"
      }`}
    >
      <span
        className={`absolute bottom-3 left-0 top-3 w-[3px] rounded-r-full transition-colors ${
          isActive ? "bg-navy" : "bg-transparent"
        }`}
        aria-hidden="true"
      />

      {/* Thumbnail */}
      <div className="relative h-[84px] w-[98px] shrink-0 overflow-hidden rounded-xl bg-surface-map">
        <VenuePlaceholder venue={venue} hovered={isActive} />
      </div>

      {/* Info */}
      <div className="flex min-w-0 flex-1 flex-col justify-between py-0.5">
        <div>
          <h4 className={`m-0 truncate text-body-sm font-bold font-outfit leading-snug transition-colors duration-200 ${
            isActive ? "text-navy" : "text-txt-primary"
          }`}>
            {venue.name}
          </h4>
          <div className="mt-0.5 flex items-center gap-1 text-txt-placeholder">
            <MapPin size={11} aria-hidden="true" className="shrink-0" />
            <span className="truncate text-micro font-jakarta">{venue.address}</span>
          </div>
        </div>

        <div className="mt-2">
          <div className="flex min-w-0 items-center gap-1.5 text-micro text-txt-placeholder font-jakarta tabular-nums">
            <span className="flex items-center gap-0.5">
              <Star size={11} fill="#C9A96E" color="#C9A96E" aria-hidden="true" />
              <span className="font-bold text-txt-secondary">{venue.rating}</span>
            </span>
            <span className="text-line-muted">·</span>
            <span className="flex items-center gap-0.5">
              <Maximize2 size={10} strokeWidth={1.5} aria-hidden="true" />
              {venue.area} {locale === "uz" ? "m²" : "м²"}
            </span>
            <span className="text-line-muted">·</span>
            <span className="flex items-center gap-0.5">
              <Users size={10} strokeWidth={1.5} aria-hidden="true" />
              {venue.capacity}
            </span>
          </div>

          <div className="mt-1 flex items-baseline gap-1.5">
            <span className="text-price-sm font-outfit font-bold tabular-nums text-navy">
              {formatPrice(venue.price)}
            </span>
            <span className="text-micro text-txt-disabled font-jakarta">
              {locale === "uz" ? "so‘m/soat" : "сум/час"}
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}
