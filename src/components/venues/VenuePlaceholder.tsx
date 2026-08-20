import Image from "next/image";
import { usePublicLocale } from "@/components/i18n/LocaleProvider";
import { Venue } from "@/lib/types";
import { ImageIcon } from "lucide-react";
import { ICON } from "@/lib/icons";

const TYPE_ICONS: Record<string, React.ReactNode> = {
  ballroom: (
    <svg width="44" height="44" viewBox="0 0 48 48" fill="none" stroke="rgba(255,255,255,0.22)" strokeWidth="1.4">
      <path d="M6 40h36M10 40V20l14-12 14 12v20M18 40v-10h12v10" />
      <circle cx="24" cy="24" r="3" />
    </svg>
  ),
  hall: (
    <svg width="44" height="44" viewBox="0 0 48 48" fill="none" stroke="rgba(255,255,255,0.22)" strokeWidth="1.4">
      <rect x="8" y="12" width="32" height="24" rx="2" />
      <path d="M8 20h32M16 12v24M32 12v24" />
    </svg>
  ),
  terrace: (
    <svg width="44" height="44" viewBox="0 0 48 48" fill="none" stroke="rgba(255,255,255,0.22)" strokeWidth="1.4">
      <path d="M4 36h40M8 36V24h32v12M14 24v-6h20v6" />
      <circle cx="24" cy="12" r="4" />
    </svg>
  ),
  garden: (
    <svg width="44" height="44" viewBox="0 0 48 48" fill="none" stroke="rgba(255,255,255,0.22)" strokeWidth="1.4">
      <path d="M24 40V24" />
      <path d="M16 28c0-6 8-16 8-16s8 10 8 16-3.6 8-8 8-8-2-8-8z" />
    </svg>
  ),
  loft: (
    <svg width="44" height="44" viewBox="0 0 48 48" fill="none" stroke="rgba(255,255,255,0.22)" strokeWidth="1.4">
      <rect x="6" y="10" width="36" height="28" rx="1" />
      <path d="M6 22h36M18 10v28M30 10v28" />
    </svg>
  ),
  lounge: (
    <svg width="44" height="44" viewBox="0 0 48 48" fill="none" stroke="rgba(255,255,255,0.22)" strokeWidth="1.4">
      <path d="M10 32c0-4 2-6 6-6h16c4 0 6 2 6 6v4H10v-4z" />
      <path d="M14 26v-6a10 10 0 0120 0v6" />
    </svg>
  ),
  minimal: (
    <svg width="44" height="44" viewBox="0 0 48 48" fill="none" stroke="rgba(255,255,255,0.3)" strokeWidth="1.4">
      <rect x="10" y="10" width="28" height="28" rx="2" />
      <line x1="24" y1="10" x2="24" y2="38" />
    </svg>
  ),
  banquet: (
    <svg width="44" height="44" viewBox="0 0 48 48" fill="none" stroke="rgba(255,255,255,0.22)" strokeWidth="1.4">
      <ellipse cx="24" cy="30" rx="16" ry="6" />
      <path d="M24 8l-3 8h6l-3-8z" />
      <path d="M20 16c-6 2-12 8-12 14M28 16c6 2 12 8 12 14" />
    </svg>
  ),
};

interface VenuePlaceholderProps {
  venue: Venue;
  hovered?: boolean;
  className?: string;
  hideBadge?: boolean;
}

export default function VenuePlaceholder({ venue, hovered = false, className = "", hideBadge = false }: VenuePlaceholderProps) {
  const locale = usePublicLocale();
  const hasImage = !!venue.imageUrl;

  return (
    <div
      className={`w-full h-full relative overflow-hidden transition-transform duration-500 ease-[cubic-bezier(0.4,0,0.2,1)] ${className}`}
      style={{
        background: hasImage ? undefined : venue.gradient,
        transform: hovered ? "scale(1.06)" : "scale(1)",
      }}
    >
      {/* Real image */}
      {hasImage && (
        <Image
          src={venue.imageUrl}
          alt={venue.name}
          fill
          className="object-cover"
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
        />
      )}

      {/* Gradient fallback overlay (only if no image) */}
      {!hasImage && (
        <>
          <div
            className="absolute inset-0 opacity-[0.06]"
            style={{
              backgroundImage:
                "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='256' height='256' filter='url(%23n)' opacity='1'/%3E%3C/svg%3E\")",
            }}
          />
          <div className="absolute -top-10 -right-10 w-[140px] h-[140px] rounded-full border border-white/[0.07]" />
          <div className="absolute -bottom-[25px] -left-[25px] w-[90px] h-[90px] rounded-full border border-white/[0.05]" />
          <div
            className="flex items-center justify-center w-full h-full transition-[opacity,transform] duration-400"
            style={{ opacity: hovered ? 0.9 : 0.6, transform: hovered ? "scale(1.08)" : "scale(1)" }}
          >
            {TYPE_ICONS[venue.type] || TYPE_ICONS.hall}
          </div>
        </>
      )}

      {/* Photo count badge */}
      {!hideBadge && (
        <div className="absolute bottom-[14px] right-[14px] bg-black/45 backdrop-blur-[10px] rounded-lg px-[10px] py-1 flex items-center gap-[5px] text-white/85 text-label font-jakarta tabular-nums z-[1]">
          <ImageIcon size={ICON.xs} />
          {venue.images} {locale === "uz" ? "rasm" : "фото"}
        </div>
      )}
    </div>
  );
}
