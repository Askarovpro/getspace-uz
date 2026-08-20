"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ChevronLeft,
  ChevronRight,
  Star,
  ImageIcon,
  MapPin,
  Maximize2,
  MoveVertical,
  Users,
  X,
  Heart,
  Share2,
  Upload,
  ChevronDown,
  Clock,
  Shield,
} from "lucide-react";
import { usePublicLocale } from "@/components/i18n/LocaleProvider";
import { getPublicPath } from "@/lib/i18n/paths";
import { Venue } from "@/lib/types";
import { useFavoriteVenue } from "@/lib/client/favorites";
import { AMENITY_ICONS, DEFAULT_AMENITY_ICON, formatPrice } from "@/lib/data/venues";
import { ICON } from "@/lib/icons";
import VenuePlaceholder from "./VenuePlaceholder";
import VenueCard from "./VenueCard";
import InquiryForm from "./InquiryForm";
import VenueDetailMap from "./VenueDetailMap";
import VenueReviewForm from "./VenueReviewForm";

interface DetailContentProps {
  venue: Venue;
  similarVenues: Venue[];
}

function getDescriptionParagraphs(text: string) {
  return text
    .trim()
    .split(/\n{2,}/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);
}

/* ─── Stars ─── */
function Stars({ rating, size = 16 }: { rating: number; size?: number }) {
  const locale = usePublicLocale();
  return (
    <div
      className="flex items-center gap-0.5"
      aria-label={
        locale === "uz"
          ? `Reyting ${rating} / 5`
          : `Рейтинг ${rating} из 5`
      }
    >
      {[1, 2, 3, 4, 5].map((n) => {
        const filled = n <= Math.round(rating);
        return (
          <Star
            key={n}
            size={size}
            fill={filled ? "#C9A96E" : "none"}
            color={filled ? "#C9A96E" : "#D5DAE3"}
            strokeWidth={1.5}
          />
        );
      })}
    </div>
  );
}

/* ─── Scroll-reveal wrapper ─── */
function Reveal({ children, className = "", delay = 0 }: { children: React.ReactNode; className?: string; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) { setVisible(true); observer.disconnect(); } },
      { threshold: 0.1, rootMargin: "0px 0px -40px 0px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={className}
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? "translateY(0)" : "translateY(16px)",
        transition: `opacity 0.5s cubic-bezier(0.25,0.1,0.25,1) ${delay}ms, transform 0.5s cubic-bezier(0.25,0.1,0.25,1) ${delay}ms`,
      }}
    >
      {children}
    </div>
  );
}

/* ─── Bento Gallery ─── */
interface BentoGalleryProps {
  venue: Venue;
  allImages: string[];
  heroHover: boolean;
  onHeroEnter: () => void;
  onHeroLeave: () => void;
  onOpenLightbox: (idx: number) => void;
}

function GalleryCell({
  url,
  alt,
  onClick,
  className = "",
  sizes = "25vw",
  children,
}: {
  url: string;
  alt: string;
  onClick: () => void;
  className?: string;
  sizes?: string;
  children?: React.ReactNode;
}) {
  return (
    <div onClick={onClick} className={`relative cursor-pointer overflow-hidden group ${className}`}>
      <Image src={url} alt={alt} fill className="object-cover group-hover:scale-105 transition-transform duration-700 ease-out" sizes={sizes} />
      <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors duration-300" />
      {children}
    </div>
  );
}

/* ─── Mobile Gallery Carousel ─── */
function MobileGalleryCarousel({
  images,
  venueName,
  onOpenLightbox,
}: {
  images: string[];
  venueName: string;
  onOpenLightbox: (idx: number) => void;
}) {
  const locale = usePublicLocale();
  const [currentIdx, setCurrentIdx] = useState(0);
  const trackRef = useRef<HTMLDivElement>(null);
  const touchStartX = useRef(0);
  const touchDelta = useRef(0);
  const swiping = useRef(false);

  const count = images.length;
  const maxDots = 5;
  const slideWidthPercent = count > 0 ? 100 / count : 100;
  const eagerImageCount = Math.min(count, 5);

  const setTrackTransform = useCallback((idx: number, deltaPx = 0) => {
    if (!trackRef.current) return;
    const viewportWidth = trackRef.current.parentElement?.offsetWidth ?? 0;
    const dragOffsetPercent =
      viewportWidth > 0 ? (deltaPx / viewportWidth) * slideWidthPercent : 0;

    trackRef.current.style.transform = `translateX(${-(idx * slideWidthPercent) + dragOffsetPercent}%)`;
  }, [slideWidthPercent]);

  const goTo = useCallback((idx: number) => {
    const clamped = Math.max(0, Math.min(count - 1, idx));
    setCurrentIdx(clamped);
    setTrackTransform(clamped);
  }, [count, setTrackTransform]);

  const onTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
    touchDelta.current = 0;
    swiping.current = true;
    if (trackRef.current) trackRef.current.style.transition = "none";
  };

  const onTouchMove = (e: React.TouchEvent) => {
    if (!swiping.current) return;
    touchDelta.current = e.touches[0].clientX - touchStartX.current;
    setTrackTransform(currentIdx, touchDelta.current);
  };

  const onTouchEnd = () => {
    if (!swiping.current) return;
    swiping.current = false;
    if (trackRef.current) trackRef.current.style.transition = "transform 300ms cubic-bezier(0.25, 0.1, 0.25, 1)";
    if (Math.abs(touchDelta.current) > 50) {
      if (touchDelta.current < 0 && currentIdx < count - 1) goTo(currentIdx + 1);
      else if (touchDelta.current > 0 && currentIdx > 0) goTo(currentIdx - 1);
      else goTo(currentIdx);
    } else {
      goTo(currentIdx);
    }
    touchDelta.current = 0;
  };

  // Compute which dots to show when there are many images
  const getDotRange = () => {
    if (count <= maxDots) return { start: 0, end: count };
    const half = Math.floor(maxDots / 2);
    let start = currentIdx - half;
    let end = currentIdx + half + 1;
    if (start < 0) { end -= start; start = 0; }
    if (end > count) { start -= (end - count); end = count; }
    return { start: Math.max(0, start), end: Math.min(count, end) };
  };
  const { start: dotStart, end: dotEnd } = getDotRange();

  return (
    <div
      className="relative h-[320px] sm:h-[380px] overflow-hidden bg-surface-map"
      style={{ touchAction: count > 1 ? "pan-y" : undefined }}
    >
      {/* Swipeable track */}
      <div
        ref={trackRef}
        className="flex h-full transition-transform duration-300 ease-out"
        style={{ transform: `translateX(-${currentIdx * slideWidthPercent}%)`, width: `${count * 100}%` }}
        onTouchStart={count > 1 ? onTouchStart : undefined}
        onTouchMove={count > 1 ? onTouchMove : undefined}
        onTouchEnd={count > 1 ? onTouchEnd : undefined}
      >
        {images.map((url, i) => (
          <div
            key={i}
            className="relative h-full shrink-0 cursor-pointer"
            style={{ width: `${100 / count}%` }}
            onClick={() => onOpenLightbox(i)}
          >
            <Image
              src={url}
              alt={`${venueName} ${i + 1}`}
              fill
              className="object-cover"
              sizes="100vw"
              priority={i < eagerImageCount}
              loading={i < eagerImageCount ? "eager" : "lazy"}
            />
          </div>
        ))}
      </div>

      {/* Bottom gradient for dots readability */}
      <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-black/40 via-black/15 to-transparent pointer-events-none" />

      {/* Photo counter pill — top right */}
      {count > 0 && (
        <div className="absolute top-3.5 right-3.5 z-10 flex items-center gap-1.5 bg-black/60 backdrop-blur-md rounded-full px-3.5 py-2 shadow-[0_2px_8px_rgba(0,0,0,0.3)]">
          <ImageIcon size={14} className="text-white" strokeWidth={2} />
          <span className="text-caption text-white font-outfit tabular-nums font-bold">
            {currentIdx + 1} / {count}
          </span>
        </div>
      )}

      {/* "All photos" button — top right */}
      {count > 1 && (
        <button
          onClick={() => onOpenLightbox(0)}
          className="absolute bottom-4 right-3.5 z-10 flex items-center gap-1.5 bg-white/95 backdrop-blur-sm rounded-full px-3 py-1.5 shadow-[0_2px_12px_rgba(0,0,0,0.15)] active:scale-95 transition-transform"
        >
          <ImageIcon size={13} className="text-navy" strokeWidth={2} />
          <span className="text-micro text-navy font-outfit font-bold">
            {locale === "uz" ? "Barcha rasmlar" : "Все фото"}
          </span>
        </button>
      )}

      {/* Dot indicators — bottom left */}
      {count > 1 && (
        <div className="absolute bottom-4 left-4 z-10 flex items-center gap-1.5">
          {dotStart > 0 && (
            <span className="w-1 h-1 rounded-full bg-white/40 shrink-0" />
          )}
          {images.slice(dotStart, dotEnd).map((_, i) => {
            const realIdx = dotStart + i;
            const isActive = realIdx === currentIdx;
            return (
              <span
                key={realIdx}
                className={`rounded-full transition-all duration-300 shrink-0 ${
                  isActive
                    ? "w-5 h-1.5 bg-white"
                    : "w-1.5 h-1.5 bg-white/50"
                }`}
              />
            );
          })}
          {dotEnd < count && (
            <span className="w-1 h-1 rounded-full bg-white/40 shrink-0" />
          )}
        </div>
      )}
    </div>
  );
}

function BentoGallery({ venue, allImages, heroHover, onHeroEnter, onHeroLeave, onOpenLightbox }: BentoGalleryProps) {
  const locale = usePublicLocale();
  const count = allImages.length;
  const totalPhotos = venue.images; // total photos including ones not in galleryUrls

  // How many cells to show in the bento grid (max 5 on desktop)
  const visibleCount = Math.min(count, 5);
  // Remaining photos that exist in gallery but aren't shown in bento cells
  const remaining = count - visibleCount;

  // The "+N фото" overlay on the last cell — only when there are actual hidden photos
  const moreOverlay = (idx: number) =>
    remaining > 0 && idx === visibleCount - 1 ? (
      <div
        className="absolute inset-0 z-[2] bg-gradient-to-t from-black/70 via-black/40 to-black/20 flex items-center justify-center cursor-pointer"
        onClick={(e) => { e.stopPropagation(); onOpenLightbox(visibleCount); }}
      >
        <div className="text-center">
          <div className="flex items-center justify-center gap-2 text-white font-outfit">
            <ImageIcon size={ICON.lg} strokeWidth={1.5} />
            <span className="text-h3 font-bold tabular-nums">+{remaining}</span>
          </div>
          <span className="text-body-sm text-white/80 font-jakarta mt-1 block">
            {locale === "uz" ? "rasm" : "фото"}
          </span>
        </div>
      </div>
    ) : null;

  // Hero cell (always first image, spans 2 cols + 2 rows)
  const heroCell = (
    <div
      className="relative overflow-hidden cursor-pointer h-full group"
      onMouseEnter={onHeroEnter}
      onMouseLeave={onHeroLeave}
      onClick={() => onOpenLightbox(0)}
    >
      <VenuePlaceholder venue={venue} hovered={heroHover} className="h-full" hideBadge />
      <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
      {count === 1 && moreOverlay(0)}
    </div>
  );

  // Build bento layout based on photo count
  const bentoGrid = () => {
    if (count <= 1) {
      // 1 photo: full-width hero only
      return (
        <div className="md:rounded-2xl overflow-hidden md:h-[500px]">
          {heroCell}
        </div>
      );
    }

    if (count === 2) {
      // 2 photos: hero left (2/3), one right (1/3)
      return (
        <div className="md:grid md:grid-cols-3 md:h-[500px] md:gap-1.5 md:rounded-2xl overflow-hidden">
          <div className="col-span-2 h-full">{heroCell}</div>
          <GalleryCell url={allImages[1]} alt={`${venue.name} 2`} onClick={() => onOpenLightbox(1)} className="hidden md:block">
            {moreOverlay(1)}
          </GalleryCell>
        </div>
      );
    }

    if (count === 3) {
      // 3 photos: hero left (col 1-2), two stacked right (col 3)
      return (
        <div className="md:grid md:grid-cols-3 md:grid-rows-[250px_250px] md:gap-1.5 md:rounded-2xl overflow-hidden">
          <div className="col-span-2 row-span-2 h-full">{heroCell}</div>
          <GalleryCell url={allImages[1]} alt={`${venue.name} 2`} onClick={() => onOpenLightbox(1)} className="hidden md:block" />
          <GalleryCell url={allImages[2]} alt={`${venue.name} 3`} onClick={() => onOpenLightbox(2)} className="hidden md:block">
            {moreOverlay(2)}
          </GalleryCell>
        </div>
      );
    }

    if (count === 4) {
      // 4 photos: hero left (col 1-2, row 1-2), 3 right in L-shape
      return (
        <div className="md:grid md:grid-cols-4 md:grid-rows-[250px_250px] md:gap-1.5 md:rounded-2xl overflow-hidden">
          <div className="col-span-2 row-span-2 h-full">{heroCell}</div>
          <GalleryCell url={allImages[1]} alt={`${venue.name} 2`} onClick={() => onOpenLightbox(1)} className="hidden md:block" />
          <GalleryCell url={allImages[2]} alt={`${venue.name} 3`} onClick={() => onOpenLightbox(2)} className="hidden md:block" />
          <GalleryCell url={allImages[3]} alt={`${venue.name} 4`} onClick={() => onOpenLightbox(3)} className="hidden md:block col-span-2">
            {moreOverlay(3)}
          </GalleryCell>
        </div>
      );
    }

    // 5+ photos: classic bento — hero left (col 1-2, row 1-2), 4 grid right
    return (
      <div className="md:grid md:grid-cols-4 md:grid-rows-[250px_250px] md:gap-1.5 md:rounded-2xl overflow-hidden">
        <div className="col-span-2 row-span-2 h-full">{heroCell}</div>
        <GalleryCell url={allImages[1]} alt={`${venue.name} 2`} onClick={() => onOpenLightbox(1)} className="hidden md:block" />
        <GalleryCell url={allImages[2]} alt={`${venue.name} 3`} onClick={() => onOpenLightbox(2)} className="hidden md:block" />
        <GalleryCell url={allImages[3]} alt={`${venue.name} 4`} onClick={() => onOpenLightbox(3)} className="hidden md:block" />
        <GalleryCell url={allImages[4]} alt={`${venue.name} 5`} onClick={() => onOpenLightbox(4)} className="hidden md:block">
          {moreOverlay(4)}
        </GalleryCell>
      </div>
    );
  };

  return (
    <div className="max-w-container mx-auto md:px-7">
      {/* Mobile: swipeable carousel */}
      {allImages.length > 0 && (
        <div className="md:hidden">
          <MobileGalleryCarousel
            images={allImages}
            venueName={venue.name}
            onOpenLightbox={onOpenLightbox}
          />
        </div>
      )}
      {/* Desktop: bento grid */}
      <div className="hidden md:block">
        {bentoGrid()}
      </div>
    </div>
  );
}

export default function DetailContent({ venue, similarVenues }: DetailContentProps) {
  const locale = usePublicLocale();
  const { liked, toggleLiked } = useFavoriteVenue(venue.id);
  const [heroHover, setHeroHover] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);
  const [descExpanded, setDescExpanded] = useState(false);
  const [mobileFormOpen, setMobileFormOpen] = useState(false);

  const allImages = venue.galleryUrls?.length ? venue.galleryUrls : [];

  const openLightbox = (idx: number) => {
    if (!allImages.length) return;
    setLightboxIndex(idx);
    setLightboxOpen(true);
    document.body.style.overflow = "hidden";
  };
  const closeLightbox = () => { setLightboxOpen(false); document.body.style.overflow = ""; };
  const prev = () => setLightboxIndex((i) => (i === 0 ? allImages.length - 1 : i - 1));
  const next = () => setLightboxIndex((i) => (i === allImages.length - 1 ? 0 : i + 1));

  // Keyboard navigation for lightbox
  useEffect(() => {
    if (!lightboxOpen) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowLeft") prev();
      if (e.key === "ArrowRight") next();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  });

  const descriptionLong = venue.description.length > 200;
  const descriptionText = descExpanded || !descriptionLong ? venue.description : venue.description.slice(0, 200) + "…";
  const descriptionParagraphs = getDescriptionParagraphs(descriptionText);
  const copy =
    locale === "uz"
      ? {
          close: "Yopish",
          prev: "Orqaga",
          next: "Oldinga",
          venues: "Joylar",
          favorite: "Sevimlilar",
          share: "Ulashish",
          reviews: "sharh",
          response: "30 daqiqada javob",
          verified: "Tasdiqlangan joy",
          specs: "Xususiyatlar",
          area: "Maydon",
          capacity: "Sig‘im",
          height: "Balandlik",
          about: "Joy haqida",
          collapse: "Yig‘ish",
          readMore: "Davomini o‘qish",
          amenities: "Qulayliklar va jihozlar",
          reviewsTitle: "Sharhlar",
          location: "Joylashuv",
          call: "Qo‘ng‘iroq",
          write: "Yozish",
          route: "Yo‘nalish",
          similar: "O‘xshash joylar",
          allVenues: "Barcha joylar →",
          perHour: "so‘m/soat",
          submit: "So‘rov qoldirish",
          metro: "metro",
        }
      : {
          close: "Закрыть",
          prev: "Назад",
          next: "Вперёд",
          venues: "Площадки",
          favorite: "В избранное",
          share: "Поделиться",
          reviews: "отзывов",
          response: "Ответ за 30 мин",
          verified: "Проверенная площадка",
          specs: "Характеристики",
          area: "Площадь",
          capacity: "Вместимость",
          height: "Высота",
          about: "О площадке",
          collapse: "Свернуть",
          readMore: "Читать далее",
          amenities: "Удобства и оснащение",
          reviewsTitle: "Отзывы",
          location: "Расположение",
          call: "Позвонить",
          write: "Написать",
          route: "Маршрут",
          similar: "Похожие площадки",
          allVenues: "Все площадки →",
          perHour: "сум/час",
          submit: "Оставить заявку",
          metro: "м.",
        };

  return (
    <div className="pb-24 lg:pb-0">

      {/* ══════ LIGHTBOX ══════ */}
      {lightboxOpen && allImages.length > 0 && (
        <div className="fixed inset-0 z-[300] bg-black/95 backdrop-blur-sm flex items-center justify-center animate-[fadeIn_0.2s_ease]" onClick={closeLightbox}>
          <button onClick={closeLightbox} aria-label={copy.close} className="absolute top-4 right-4 z-10 w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors"><X size={ICON.lg} /></button>
          <div className="absolute top-5 left-1/2 -translate-x-1/2 text-body-sm text-white/70 font-jakarta tabular-nums">{lightboxIndex + 1} / {allImages.length}</div>
          {allImages.length > 1 && (
            <>
              <button onClick={(e) => { e.stopPropagation(); prev(); }} aria-label={copy.prev} className="absolute left-3 sm:left-6 z-10 w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors"><ChevronLeft size={ICON.xl} /></button>
              <button onClick={(e) => { e.stopPropagation(); next(); }} aria-label={copy.next} className="absolute right-3 sm:right-6 z-10 w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors"><ChevronRight size={ICON.xl} /></button>
            </>
          )}
          <div className="relative w-full h-full max-w-[90vw] max-h-[85vh] m-auto" onClick={(e) => e.stopPropagation()}>
            <Image src={allImages[lightboxIndex]} alt={`${venue.name} ${lightboxIndex + 1}`} fill className="object-contain" sizes="90vw" priority />
          </div>
          {allImages.length > 1 && (
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2 z-10">
              {allImages.map((url, i) => (
                <button key={i} onClick={(e) => { e.stopPropagation(); setLightboxIndex(i); }} className={`relative w-14 h-10 sm:w-16 sm:h-12 rounded-lg overflow-hidden transition-all duration-300 ${i === lightboxIndex ? "opacity-100 ring-2 ring-white scale-105" : "opacity-40 hover:opacity-70"}`}>
                  <Image src={url} alt="" fill className="object-cover" sizes="64px" />
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ══════ BREADCRUMB ══════ */}
      <div className="max-w-container mx-auto px-4 md:px-7 pt-4 pb-2">
        <nav className="flex items-center gap-1.5 text-caption font-jakarta text-txt-placeholder">
          <Link href={getPublicPath(locale, "/")} className="hover:text-navy transition-colors">{copy.venues}</Link>
          <ChevronRight size={12} className="text-txt-disabled" />
          <span className="text-txt-muted truncate max-w-[200px] sm:max-w-none">{venue.name}</span>
        </nav>
      </div>

      {/* ══════ BENTO GALLERY ══════ */}
      <BentoGallery
        venue={venue}
        allImages={allImages}
        heroHover={heroHover}
        onHeroEnter={() => setHeroHover(true)}
        onHeroLeave={() => setHeroHover(false)}
        onOpenLightbox={openLightbox}
      />

      {/* ══════ CONTENT ══════ */}
      <div className="max-w-container mx-auto px-4 md:px-7 pt-7 md:pt-9">
        <div className="lg:flex lg:gap-10 items-start">

          {/* ── LEFT COLUMN ── */}
          <div className="flex-1 min-w-0 space-y-6">

            {/* Title row */}
            <Reveal>
              <div className="flex items-start justify-between gap-4 mb-2">
                <h1 className="m-0 text-h2 sm:text-display text-txt-primary font-outfit">{venue.name}</h1>
                <div className="flex gap-1.5 shrink-0 mt-1">
                  <button onClick={toggleLiked} aria-label={copy.favorite} className={`w-10 h-10 rounded-full flex items-center justify-center transition-all duration-300 ${liked ? "bg-danger/10 text-danger scale-110" : "bg-surface-light text-txt-placeholder hover:text-txt-primary hover:bg-surface-hover"}`}>
                    <Heart size={ICON.md} fill={liked ? "currentColor" : "none"} strokeWidth={1.8} className={liked ? "animate-[heartBeat_0.3s_ease]" : ""} />
                  </button>
                  <button aria-label={copy.share} className="w-10 h-10 rounded-full bg-surface-light flex items-center justify-center text-txt-placeholder hover:text-txt-primary hover:bg-surface-hover transition-colors">
                    <Share2 size={ICON.md} strokeWidth={1.8} />
                  </button>
                </div>
              </div>

              {/* Meta */}
              <div className="flex items-center gap-1.5 text-body-sm text-txt-placeholder font-jakarta">
                <MapPin size={ICON.xs} aria-hidden="true" className="shrink-0" />
                <span>{venue.address}</span>
              </div>

            </Reveal>

            {/* ── Stats Card ── */}
            <Reveal delay={80}>
              <div className="bg-white rounded-2xl border border-line p-5 sm:p-6">
                <h2 className="m-0 mb-4 text-h4 font-outfit text-txt-primary">{copy.specs}</h2>
                <div className="grid grid-cols-3 gap-4">
                  {[
                    { icon: <Maximize2 size={ICON.lg} strokeWidth={1.5} />, value: `${venue.area}\u00A0${locale === "uz" ? "m²" : "м²"}`, label: copy.area, accent: "bg-navy/[0.06] text-navy" },
                    { icon: <Users size={ICON.lg} strokeWidth={1.5} />, value: `${venue.capacity}`, label: copy.capacity, accent: "bg-gold/[0.08] text-gold" },
                    { icon: <MoveVertical size={ICON.lg} strokeWidth={1.5} />, value: `${venue.height}\u00A0${locale === "uz" ? "m" : "м"}`, label: copy.height, accent: "bg-success/[0.08] text-success-dark" },
                  ].map((s, i) => (
                    <div key={i} className="text-center group">
                      <div className={`w-12 h-12 rounded-xl mx-auto mb-2.5 flex items-center justify-center ${s.accent} transition-transform duration-300 group-hover:scale-110`}>{s.icon}</div>
                      <div className="text-h4 font-outfit text-txt-primary tabular-nums mb-0.5">{s.value}</div>
                      <div className="text-caption text-txt-placeholder font-jakarta">{s.label}</div>
                    </div>
                  ))}
                </div>
              </div>
            </Reveal>

            {/* ── Description Card ── */}
            {venue.description.trim().length > 0 && (
              <Reveal delay={120}>
                <div className="bg-white rounded-2xl border border-line p-5 sm:p-6">
                  <h2 className="m-0 mb-3 text-h4 font-outfit text-txt-primary">{copy.about}</h2>
                  <div className="space-y-4">
                    {descriptionParagraphs.map((paragraph, index) => (
                      <p key={index} className="text-body leading-[1.85] text-txt-light font-jakarta m-0 whitespace-pre-line break-words">
                        {paragraph}
                      </p>
                    ))}
                  </div>
                  {descriptionLong && (
                    <button
                      onClick={() => setDescExpanded(!descExpanded)}
                      className="mt-3 flex items-center gap-1 text-body-sm font-semibold text-navy font-jakarta hover:text-navy-light transition-colors"
                    >
                      {descExpanded ? copy.collapse : copy.readMore}
                      <ChevronDown size={14} className={`transition-transform duration-300 ${descExpanded ? "rotate-180" : ""}`} />
                    </button>
                  )}
                </div>
              </Reveal>
            )}

            {/* ── Amenities Card ── */}
            {venue.amenities.length > 0 && (
              <Reveal delay={160}>
                <div className="bg-white rounded-2xl border border-line p-5 sm:p-6">
                  <h2 className="m-0 mb-4 text-h4 font-outfit text-txt-primary">{copy.amenities}</h2>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {(venue.amenityDetails ??
                      venue.amenities.map((name) => ({
                        name,
                        iconKey: AMENITY_ICONS[name] ?? null,
                      }))).map((amenity) => (
                      <div key={amenity.name} className="flex items-center gap-2.5 py-2.5 px-3 rounded-xl hover:bg-surface-light transition-colors">
                        <div className="w-9 h-9 rounded-lg bg-surface-light flex items-center justify-center shrink-0">
                          <svg width={ICON.md} height={ICON.md} viewBox="0 0 24 24" fill="none" stroke="#6B7C93" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                            <path d={amenity.iconKey || AMENITY_ICONS[amenity.name] || DEFAULT_AMENITY_ICON} />
                          </svg>
                        </div>
                        <span className="text-body-sm font-jakarta text-txt-muted">{amenity.name}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </Reveal>
            )}

            {/* ── Reviews Card ── */}
            <Reveal delay={200}>
              <div className="bg-white rounded-2xl border border-line p-5 sm:p-6">
                {/* Header */}
                <div className="flex items-center justify-between mb-5">
                  <h2 className="m-0 text-h4 font-outfit text-txt-primary">{copy.reviewsTitle}</h2>
                  {venue.reviewsList.length > 0 && (
                    <div className="flex items-center gap-2">
                      <Stars rating={venue.rating} size={18} />
                      <span className="text-h3 font-bold text-txt-primary font-outfit tabular-nums">{venue.rating}</span>
                      <span className="text-caption text-txt-placeholder font-jakarta">/ 5</span>
                    </div>
                  )}
                </div>

                {venue.reviewsList.length > 0 ? (
                  <>
                    {/* Rating breakdown bar */}
                    <div className="bg-surface-light rounded-xl p-4 mb-6">
                      {[5, 4, 3, 2, 1].map((n) => {
                        const count = venue.reviewsList.filter((r) => r.rating === n).length;
                        const pct = venue.reviewsList.length ? (count / venue.reviewsList.length) * 100 : 0;
                        return (
                          <div key={n} className="flex items-center gap-3 mb-2 last:mb-0">
                            <div className="flex items-center gap-1 w-12 shrink-0">
                              <span className="text-body-sm font-medium text-txt-muted font-jakarta tabular-nums">{n}</span>
                              <Star size={14} fill="#C9A96E" color="#C9A96E" aria-hidden="true" />
                            </div>
                            <div className="flex-1 h-2.5 bg-white rounded-full overflow-hidden">
                              <div className="h-full bg-gold rounded-full transition-all duration-700 ease-out" style={{ width: `${pct}%` }} />
                            </div>
                            <span className="text-body-sm text-txt-placeholder w-6 text-right font-jakarta tabular-nums">{count}</span>
                          </div>
                        );
                      })}
                    </div>

                    {/* Review items */}
                    <div className="divide-y divide-line">
                      {venue.reviewsList.map((r, i) => (
                        <div key={i} className="py-5 first:pt-0 last:pb-0">
                          <div className="flex items-center gap-3 mb-3">
                            <div className="w-11 h-11 rounded-full bg-gradient-to-br from-navy/10 to-navy/5 flex items-center justify-center text-navy text-body font-bold font-outfit shrink-0 ring-2 ring-surface-light">
                              {r.name[0]}
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="text-body-sm font-semibold text-txt-primary font-outfit">{r.name}</div>
                              <div className="text-caption text-txt-disabled font-jakarta">{r.date}</div>
                            </div>
                            <Stars rating={r.rating} size={14} />
                          </div>
                          <p className="m-0 text-body leading-[1.7] text-txt-light font-jakarta pl-14">{r.text}</p>
                        </div>
                      ))}
                    </div>
                  </>
                ) : (
                  <p className="m-0 text-body-sm text-txt-placeholder font-jakarta">
                    {locale === "uz" ? "Hali sharhlar yo'q. Birinchi bo'lib sharh qoldiring!" : "Отзывов пока нет. Будьте первым!"}
                  </p>
                )}
                <VenueReviewForm venueId={venue.id} venueSlug={venue.slug} />
              </div>
            </Reveal>

            {/* ── Location Card ── */}
            {venue.lat !== null && venue.lng !== null && (
              <Reveal delay={240}>
                <div className="bg-white rounded-2xl border border-line p-5 sm:p-6">
                  <h2 className="m-0 mb-4 text-h4 font-outfit text-txt-primary">
                    {copy.location}
                  </h2>
                  <VenueDetailMap lat={venue.lat} lng={venue.lng} />
                </div>
              </Reveal>
            )}

            {/* ── Similar Venues ── */}
            {similarVenues.length > 0 && (
              <Reveal delay={280}>
                <div className="mb-6">
                  <div className="flex items-center gap-3 mb-5">
                    <h2 className="m-0 text-h4 font-outfit text-txt-primary shrink-0">{copy.similar}</h2>
                    <div className="flex-1 h-px bg-line" />
                    <Link href={getPublicPath(locale, "/")} className="text-caption font-semibold text-navy font-jakarta hover:text-navy-light transition-colors shrink-0">
                      {copy.allVenues}
                    </Link>
                  </div>
                  <div className="relative -mx-4 sm:mx-0">
                    <div className="flex gap-4 overflow-x-auto scrollbar-hide pb-2 snap-x snap-mandatory">
                      <div className="shrink-0 w-4 sm:hidden" />
                      {similarVenues.map((v) => (
                        <div key={v.id} className="min-w-[280px] sm:min-w-[300px] snap-start shrink-0">
                          <VenueCard venue={v} />
                        </div>
                      ))}
                      <div className="shrink-0 w-4 sm:hidden" />
                    </div>
                    {similarVenues.length > 1 && (
                      <div className="absolute top-0 right-0 bottom-2 w-10 bg-gradient-to-l from-surface to-transparent pointer-events-none sm:hidden" />
                    )}
                  </div>
                </div>
              </Reveal>
            )}
          </div>

          {/* ── RIGHT SIDEBAR (sticky) ── */}
          <aside className="hidden lg:block w-[380px] shrink-0 self-start sticky top-[76px] max-h-[calc(100vh-92px)] overflow-y-auto scrollbar-hide">
            <InquiryForm venue={venue} liked={liked} onToggleLike={toggleLiked} />
          </aside>
        </div>
      </div>

      {/* ══════ MOBILE BOTTOM BAR ══════ */}
      <div className="fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur-xl border-t border-line/40 px-3 sm:px-4 py-3 flex items-center gap-2 sm:gap-3 z-50 lg:hidden shadow-[0_-4px_20px_rgba(0,0,0,0.06)]">
        <div className="flex-1 min-w-0">
          <div className="flex items-baseline gap-1 whitespace-nowrap overflow-hidden">
            <span className="text-h4 sm:text-h3 text-txt-primary font-outfit font-bold tabular-nums">{formatPrice(venue.price)}</span>
            <span className="text-micro sm:text-caption text-txt-placeholder font-jakarta">{copy.perHour}</span>
          </div>
          <div className="flex items-center gap-1 mt-0.5">
            <Stars rating={venue.rating} size={12} />
            <span className="text-caption font-semibold text-txt-primary font-outfit tabular-nums ml-0.5">{venue.rating}</span>
          </div>
        </div>
        <button
          onClick={toggleLiked}
          aria-label={copy.favorite}
          className={`w-10 h-10 sm:w-12 sm:h-12 rounded-xl flex items-center justify-center shrink-0 border transition-all duration-200 ${liked ? "border-danger/30 bg-danger/5 text-danger" : "border-line bg-white text-txt-placeholder"}`}
        >
          <Heart size={ICON.md} fill={liked ? "currentColor" : "none"} strokeWidth={1.8} />
        </button>
        <button
          onClick={() => { setMobileFormOpen(true); document.body.style.overflow = "hidden"; }}
          className="px-4 sm:px-6 py-3 sm:py-3.5 rounded-xl bg-navy text-white text-body-sm font-semibold font-jakarta hover:bg-navy-light transition-colors shrink-0 active:scale-[0.97]"
        >
          {copy.submit}
        </button>
      </div>

      {/* ══════ MOBILE FORM BOTTOM SHEET ══════ */}
      {mobileFormOpen && (
        <div className="fixed inset-0 z-[200] lg:hidden">
          <div
            className="absolute inset-0 bg-navy-dark/50 backdrop-blur-[2px] animate-[fadeIn_0.2s_ease]"
            onClick={() => { setMobileFormOpen(false); document.body.style.overflow = ""; }}
          />
          <div className="absolute bottom-0 left-0 right-0 bg-white rounded-t-[20px] shadow-[0_-8px_40px_rgba(6,45,96,0.2)] animate-[slideUp_0.35s_cubic-bezier(0.16,1,0.3,1)] max-h-[90dvh] overflow-y-auto overscroll-contain">
            {/* Drag handle + venue name */}
            <div className="sticky top-0 bg-white z-10 rounded-t-[20px]">
              <div className="flex justify-center pt-3 pb-2">
                <div className="w-10 h-[4px] rounded-full bg-line-muted" />
              </div>
              <div className="px-5 pb-3 border-b border-line/60">
                <h3 className="m-0 text-h4 font-outfit text-txt-primary truncate">{venue.name}</h3>
                <div className="flex items-center gap-1.5 mt-0.5 text-caption text-txt-placeholder font-jakarta">
                  <MapPin size={12} aria-hidden="true" className="shrink-0" />
                  <span className="truncate">{venue.address}</span>
                </div>
              </div>
            </div>
            <div className="px-5 pt-4 pb-6">
              <InquiryForm venue={venue} liked={liked} onToggleLike={toggleLiked} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
