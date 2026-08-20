"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import Image from "next/image";
import Link from "next/link";
import { Heart, MapPin, Maximize2, Users, SquareM, Crown, ChevronLeft, ChevronRight } from "lucide-react";
import { usePublicLocale } from "@/components/i18n/LocaleProvider";
import { getPublicVenuePath } from "@/lib/i18n/paths";
import { Venue } from "@/lib/types";
import { useFavoriteVenue } from "@/lib/client/favorites";
import { formatPrice } from "@/lib/data/venues";
import { ICON } from "@/lib/icons";
import VenuePlaceholder from "./VenuePlaceholder";

interface VenueCardProps {
  venue: Venue;
  delay?: number;
}

export default function VenueCard({ venue, delay = 0 }: VenueCardProps) {
  const locale = usePublicLocale();
  const { liked, toggleLiked } = useFavoriteVenue(venue.id);
  const [hovered, setHovered] = useState(false);
  const [visible, setVisible] = useState(false);
  const [imgIndex, setImgIndex] = useState(0);
  const isPromoted = !!venue.promoted;

  const images = venue.galleryUrls?.length ? venue.galleryUrls : [];
  const hasMultiple = images.length > 1;

  useEffect(() => {
    const t = setTimeout(() => setVisible(true), delay);
    return () => clearTimeout(t);
  }, [delay]);

  // Touch swipe state
  const touchStartX = useRef(0);
  const touchDelta = useRef(0);
  const swiping = useRef(false);

  const goPrev = useCallback((e?: React.MouseEvent) => {
    e?.preventDefault();
    e?.stopPropagation();
    setImgIndex((i) => (i === 0 ? images.length - 1 : i - 1));
  }, [images.length]);

  const goNext = useCallback((e?: React.MouseEvent) => {
    e?.preventDefault();
    e?.stopPropagation();
    setImgIndex((i) => (i === images.length - 1 ? 0 : i + 1));
  }, [images.length]);

  const onTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
    swiping.current = true;
  };
  const onTouchMove = (e: React.TouchEvent) => {
    if (!swiping.current) return;
    touchDelta.current = e.touches[0].clientX - touchStartX.current;
  };
  const onTouchEnd = (e: React.TouchEvent) => {
    if (!swiping.current) return;
    swiping.current = false;
    if (Math.abs(touchDelta.current) > 40) {
      if (touchDelta.current < 0) goNext();
      else goPrev();
      e.preventDefault();
    }
    touchDelta.current = 0;
  };

  return (
    <Link
      href={getPublicVenuePath(locale, venue.slug)}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className={`group block rounded-2xl-plus overflow-hidden bg-white transition-[box-shadow,transform,opacity] duration-500 ease-[cubic-bezier(0.4,0,0.2,1)] cursor-pointer ${
        hovered ? "shadow-card-hover -translate-y-1.5" : "shadow-card"
      } ${isPromoted ? "ring-1 ring-gold/30" : ""}`}
      style={{
        transform: visible ? undefined : "translateY(20px)",
        opacity: visible ? 1 : 0,
      }}
    >
      {/* Image carousel */}
      <div
        className="relative h-[240px] overflow-hidden"
        style={{ touchAction: hasMultiple ? "pan-y" : undefined }}
        onTouchStart={hasMultiple ? onTouchStart : undefined}
        onTouchMove={hasMultiple ? onTouchMove : undefined}
        onTouchEnd={hasMultiple ? onTouchEnd : undefined}
      >
        {/* Images */}
        {images.length > 0 ? (
          <div
            className="flex h-full transition-transform duration-300 ease-out"
            style={{ transform: `translateX(-${imgIndex * 100}%)` }}
          >
            {images.map((url, i) => (
              <div key={i} className="relative min-w-full h-full shrink-0">
                <Image
                  src={url}
                  alt={`${venue.name} ${i + 1}`}
                  fill
                  className="object-cover"
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  priority={i === 0}
                  loading={i === 0 ? undefined : "lazy"}
                />
              </div>
            ))}
          </div>
        ) : (
          <VenuePlaceholder venue={venue} hovered={hovered} hideBadge />
        )}

        {/* Arrows — desktop hover only (hidden on touch devices, they swipe) */}
        {hasMultiple && (
          <>
            <button
              onClick={goPrev}
              aria-label={locale === "uz" ? "Oldingi rasm" : "Предыдущее фото"}
              className={`absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/90 backdrop-blur-sm items-center justify-center text-txt-primary shadow-sm z-[3] transition-opacity duration-200 hover:bg-white hidden sm:flex ${
                hovered ? "sm:opacity-100" : "sm:opacity-0"
              }`}
            >
              <ChevronLeft size={16} strokeWidth={2.2} />
            </button>
            <button
              onClick={goNext}
              aria-label={locale === "uz" ? "Keyingi rasm" : "Следующее фото"}
              className={`absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/90 backdrop-blur-sm items-center justify-center text-txt-primary shadow-sm z-[3] transition-opacity duration-200 hover:bg-white hidden sm:flex ${
                hovered ? "sm:opacity-100" : "sm:opacity-0"
              }`}
            >
              <ChevronRight size={16} strokeWidth={2.2} />
            </button>
          </>
        )}

        {/* Dots — always visible when multiple */}
        {hasMultiple && (
          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1 z-[3]">
            {images.slice(0, 5).map((_, i) => (
              <span
                key={i}
                className={`block rounded-full transition-all duration-200 ${
                  i === imgIndex
                    ? "w-1.5 h-1.5 bg-white"
                    : "w-1.5 h-1.5 bg-white/50"
                }`}
              />
            ))}
          </div>
        )}

        {/* TOP badge */}
        {isPromoted && (
          <div className="absolute top-3.5 left-3.5 flex items-center gap-1 bg-gold rounded-md-plus px-2.5 py-1 z-[4]">
            <Crown size={11} className="text-white" fill="white" />
            <span className="text-micro text-white font-outfit font-bold uppercase tracking-wider">Top</span>
          </div>
        )}

        {/* Like button */}
        <button
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            toggleLiked();
          }}
          aria-label={
            liked
              ? locale === "uz"
                ? "Sevimlilardan olib tashlash"
                : "Убрать из избранного"
              : locale === "uz"
                ? "Sevimlilarga qo'shish"
                : "Добавить в избранное"
          }
          className={`absolute top-3.5 right-3.5 w-9 h-9 rounded-full border-none flex items-center justify-center transition-[transform,background] duration-300 z-[4] ${
            liked ? "bg-danger scale-110" : "bg-white/90 backdrop-blur-sm hover:bg-white"
          }`}
        >
          <Heart size={ICON.md} fill={liked ? "#fff" : "none"} color={liked ? "#fff" : "#444"} strokeWidth={1.8} />
        </button>
      </div>

      {/* Content */}
      <div className="px-5 py-4">
        <h3 className="m-0 mb-0.5 text-h4 text-txt-primary font-outfit truncate">{venue.name}</h3>
        <div className="flex items-center gap-1.5 text-txt-placeholder mb-3">
          <MapPin size={ICON.xs} aria-hidden="true" className="shrink-0" />
          <span className="text-caption font-jakarta truncate min-w-0">{venue.address}</span>
        </div>
        <div className="flex items-center gap-1 text-txt-placeholder text-caption font-jakarta tabular-nums mb-4">
          <Maximize2 size={ICON.xs} strokeWidth={1.5} aria-hidden="true" className="mr-0.5" />
          {venue.area}&nbsp;{locale === "uz" ? "m²" : "м²"}
          <span className="mx-1.5 text-line-muted">·</span>
          <Users size={ICON.xs} strokeWidth={1.5} aria-hidden="true" className="mr-0.5" />
          {venue.capacity}&nbsp;{locale === "uz" ? "kishi" : "чел."}
          {venue.metro !== null && (
            <>
              <span className="mx-1.5 text-line-muted">·</span>
              <SquareM size={ICON.xs} strokeWidth={1.5} aria-hidden="true" className="mr-0.5" />
              {venue.metro}&nbsp;{locale === "uz" ? "m" : "м"}
            </>
          )}
        </div>
        <div className="flex items-center justify-between bg-surface-light rounded-xl px-4 py-3 group-hover:bg-navy group-hover:text-white transition-colors duration-300">
          <div className="flex items-baseline gap-1.5">
            <span className="text-h3 font-outfit tabular-nums tracking-normal text-txt-primary group-hover:text-white transition-colors">
              {formatPrice(venue.price)}
            </span>
            <span className="text-caption text-txt-placeholder group-hover:text-white/60 font-jakarta transition-colors whitespace-nowrap">
              {locale === "uz" ? "so'm / soat" : "сум / час"}
            </span>
          </div>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-txt-placeholder group-hover:text-white transition-colors" aria-hidden="true">
            <path d="M5 12h14M12 5l7 7-7 7" />
          </svg>
        </div>
      </div>
    </Link>
  );
}
