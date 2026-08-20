"use client";

import { useState, useCallback, useEffect, useMemo, useRef } from "react";
import { GoogleMap, useJsApiLoader, OverlayViewF, OverlayView } from "@react-google-maps/api";
import Link from "next/link";
import { MapPin, Maximize, Maximize2, Star, Users } from "lucide-react";
import { usePublicLocale } from "@/components/i18n/LocaleProvider";
import type { PublicLocale } from "@/lib/i18n/config";
import { getPublicVenuePath } from "@/lib/i18n/paths";
import { Venue } from "@/lib/types";
import { formatPrice } from "@/lib/data/venues";
import {
  GOOGLE_MAPS_API_KEY,
  GOOGLE_MAPS_LIBRARIES,
  GOOGLE_MAPS_LOADER_ID,
  GOOGLE_MAP_STYLES,
  TASHKENT_CENTER,
} from "@/lib/google-maps";
import VenuePlaceholder from "./VenuePlaceholder";

const MAP_OPTIONS: google.maps.MapOptions = {
  styles: GOOGLE_MAP_STYLES,
  disableDefaultUI: true,
  zoomControl: false,
  mapTypeControl: false,
  streetViewControl: false,
  fullscreenControl: false,
  clickableIcons: false,
  gestureHandling: "greedy",
  maxZoom: 18,
};

const VENUE_REVEAL_ZOOM = 14;

function isOutsideTashkentArea(venue: Venue & { lat: number; lng: number }) {
  return (
    Math.abs(venue.lat - TASHKENT_CENTER.lat) > 0.8 ||
    Math.abs(venue.lng - TASHKENT_CENTER.lng) > 1.2
  );
}

function formatMapPrice(price: number, locale: PublicLocale) {
  if (price >= 1_000_000) {
    const millions = price / 1_000_000;
    const formatted = Number.isInteger(millions)
      ? String(millions)
      : millions.toFixed(1).replace(".", ",");
    return `${formatted} ${locale === "uz" ? "mln" : "млн"}`;
  }
  return `${Math.round(price / 1000)} ${locale === "uz" ? "ming" : "тыс."}`;
}

function getClusterMinPrice(venues: { price: number }[]): number {
  return venues.reduce((min, v) => (v.price < min ? v.price : min), venues[0]?.price ?? 0);
}

function getClusterMarkerScale(count: number): { padX: string; height: string; text: string } {
  if (count >= 10) return { padX: "px-3.5", height: "h-11", text: "text-body-sm" };
  if (count >= 4) return { padX: "px-3", height: "h-10", text: "text-caption" };
  return { padX: "px-2.5", height: "h-9", text: "text-caption" };
}

interface VenueMapProps {
  venues: Venue[];
  hoveredId?: number | null;
  onHoverVenue?: (id: number | null) => void;
  areaLabel?: string;
  onBoundsChange?: (bounds: google.maps.LatLngBoundsLiteral | null) => void;
}

type MapVenue = Venue & { lat: number; lng: number };

interface VenueMarkerGroup {
  key: string;
  lat: number;
  lng: number;
  venues: MapVenue[];
  isCluster: boolean;
}

function getCoordinateKey(venue: MapVenue) {
  return `${venue.lat.toFixed(5)},${venue.lng.toFixed(5)}`;
}

function projectVenueToWorldPixels(venue: MapVenue, zoom: number) {
  const siny = Math.min(Math.max(Math.sin((venue.lat * Math.PI) / 180), -0.9999), 0.9999);
  const scale = 256 * 2 ** zoom;

  return {
    x: ((venue.lng + 180) / 360) * scale,
    y: (0.5 - Math.log((1 + siny) / (1 - siny)) / (4 * Math.PI)) * scale,
  };
}

function getClusterGridSize(zoom: number) {
  if (zoom <= 11) return 88;
  if (zoom <= 13) return 64;
  return 40;
}

function spreadVenuePosition(venue: MapVenue, index: number, total: number) {
  if (total <= 1) return { lat: venue.lat, lng: venue.lng };

  const angle = (index / total) * Math.PI * 2;
  const radiusMeters = Math.min(30, 12 + total * 2);
  const latOffset = (Math.sin(angle) * radiusMeters) / 111_320;
  const lngOffset = (Math.cos(angle) * radiusMeters) / (111_320 * Math.cos((venue.lat * Math.PI) / 180));

  return {
    lat: venue.lat + latOffset,
    lng: venue.lng + lngOffset,
  };
}

function buildZoomAwareMarkers(venues: MapVenue[], zoom: number): VenueMarkerGroup[] {
  if (zoom >= VENUE_REVEAL_ZOOM) {
    const coordinateGroups = new Map<string, MapVenue[]>();

    venues.forEach((venue) => {
      const key = getCoordinateKey(venue);
      coordinateGroups.set(key, [...(coordinateGroups.get(key) ?? []), venue]);
    });

    return [...coordinateGroups.values()].flatMap((group) =>
      group.map((venue, index) => {
        const position = spreadVenuePosition(venue, index, group.length);

        return {
          key: `venue-${venue.id}`,
          lat: position.lat,
          lng: position.lng,
          venues: [venue],
          isCluster: false,
        };
      })
    );
  }

  const gridSize = getClusterGridSize(zoom);
  const clusters = new Map<string, VenueMarkerGroup>();

  venues.forEach((venue) => {
    const point = projectVenueToWorldPixels(venue, zoom);
    const key = `${Math.floor(point.x / gridSize)}:${Math.floor(point.y / gridSize)}`;
    const existing = clusters.get(key);

    if (existing) {
      const nextCount = existing.venues.length + 1;
      existing.lat = (existing.lat * existing.venues.length + venue.lat) / nextCount;
      existing.lng = (existing.lng * existing.venues.length + venue.lng) / nextCount;
      existing.venues.push(venue);
      existing.isCluster = true;
      return;
    }

    clusters.set(key, {
      key: `cluster-${key}`,
      lat: venue.lat,
      lng: venue.lng,
      venues: [venue],
      isCluster: false,
    });
  });

  return [...clusters.values()].sort((a, b) => {
    if (a.isCluster !== b.isCluster) return a.isCluster ? -1 : 1;
    if (a.venues.length !== b.venues.length) return b.venues.length - a.venues.length;
    return a.venues[0].name.localeCompare(b.venues[0].name);
  });
}

function MapVenuePreview({ venue, locale }: { venue: Venue; locale: PublicLocale }) {
  return (
    <Link
      href={getPublicVenuePath(locale, venue.slug)}
      onClick={(event) => event.stopPropagation()}
      onTouchStart={(event) => event.stopPropagation()}
      className="group block w-[286px] overflow-hidden rounded-2xl bg-white p-2.5 text-left shadow-tooltip ring-1 ring-navy/5 transition-[transform,box-shadow] duration-200 hover:-translate-y-0.5 hover:shadow-[0_18px_44px_rgba(6,45,96,0.18)]"
    >
      <div className="flex gap-3">
        <div className="relative shrink-0 overflow-hidden rounded-xl bg-surface-map h-[84px] w-[92px]">
          <VenuePlaceholder venue={venue} hovered={false} hideBadge />
        </div>

        <div className="min-w-0 flex-1">
          <div className="truncate text-body-sm font-bold text-txt-primary font-outfit">
            {venue.name}
          </div>
          <div className="mt-0.5 flex items-center gap-1 text-micro text-txt-placeholder font-jakarta">
            <MapPin size={11} className="shrink-0" aria-hidden="true" />
            <span className="truncate">{venue.address || venue.studio}</span>
          </div>

          <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-micro text-txt-placeholder font-jakarta tabular-nums">
            <span className="flex items-center gap-1">
              <Star size={12} fill="#C9A96E" color="#C9A96E" aria-hidden="true" />
              <span className="font-bold text-txt-secondary">{venue.rating}</span>
            </span>
            <span className="text-line-muted">·</span>
            <span className="flex items-center gap-1">
              <Maximize2 size={11} strokeWidth={1.6} aria-hidden="true" />
              {venue.area}&nbsp;{locale === "uz" ? "m²" : "м²"}
            </span>
            <span className="text-line-muted">·</span>
            <span className="flex items-center gap-1">
              <Users size={11} strokeWidth={1.6} aria-hidden="true" />
              {venue.capacity}
            </span>
          </div>

          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="text-body-sm font-bold text-navy font-outfit tabular-nums">
              {formatPrice(venue.price)}
            </span>
            <span className="text-micro text-txt-disabled font-jakarta">
              {locale === "uz" ? "so‘m / soat" : "сум / час"}
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}

function MapVenueGroupPreview({
  group,
  locale,
}: {
  group: VenueMarkerGroup;
  locale: PublicLocale;
}) {
  if (group.venues.length === 1) {
    return <MapVenuePreview venue={group.venues[0]} locale={locale} />;
  }

  return (
    <div
      className="w-[304px] overflow-hidden rounded-2xl bg-white p-2.5 text-left shadow-tooltip ring-1 ring-navy/5"
      onClick={(event) => event.stopPropagation()}
      onTouchStart={(event) => event.stopPropagation()}
    >
      <div className="px-1 pb-2">
        <div className="text-body-sm font-bold text-txt-primary font-outfit">
          {group.venues.length} {locale === "uz" ? "ta joy shu manzilda" : "площадок по этому адресу"}
        </div>
        <div className="text-micro text-txt-placeholder font-jakarta">
          {locale === "uz" ? "Keraklisini tanlang" : "Выберите площадку"}
        </div>
      </div>
      <div className="space-y-1">
        {group.venues.slice(0, 4).map((venue) => (
          <Link
            key={venue.id}
            href={getPublicVenuePath(locale, venue.slug)}
            className="flex items-center gap-2 rounded-xl p-1.5 transition-colors hover:bg-surface-light"
          >
            <div className="relative h-12 w-14 shrink-0 overflow-hidden rounded-lg bg-surface-map">
              <VenuePlaceholder venue={venue} hovered={false} hideBadge />
            </div>
            <div className="min-w-0 flex-1">
              <div className="truncate text-caption font-bold text-txt-primary font-outfit">
                {venue.name}
              </div>
              <div className="mt-0.5 flex items-center gap-1.5 text-micro text-txt-placeholder font-jakarta tabular-nums">
                <span>{venue.capacity} {locale === "uz" ? "kishi" : "чел."}</span>
                <span className="text-line-muted">·</span>
                <span className="font-bold text-navy">{formatPrice(venue.price)}</span>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}

export default function VenueMap({ venues, hoveredId: externalHov, onHoverVenue, onBoundsChange }: VenueMapProps) {
  const locale = usePublicLocale();
  const [internalHov, setInternalHov] = useState<number | null>(null);
  const [tappedId, setTappedId] = useState<number | null>(null);
  const [zoom, setZoom] = useState(13);
  const mapRef = useRef<google.maps.Map | null>(null);
  const lastFitSignatureRef = useRef<string | null>(null);
  const suppressNextMapClickRef = useRef(false);
  const mapVenues = useMemo(
    () =>
      venues.filter(
        (venue): venue is MapVenue =>
          venue.lat !== null && venue.lng !== null
      ),
    [venues]
  );
  const markerGroups = useMemo<VenueMarkerGroup[]>(
    () => buildZoomAwareMarkers(mapVenues, zoom),
    [mapVenues, zoom]
  );
  const venueBoundsSignature = useMemo(
    () => mapVenues.map((venue) => `${venue.id}:${venue.lat},${venue.lng}`).join("|"),
    [mapVenues]
  );
  const hasOutsideTashkentVenues = useMemo(
    () => mapVenues.some(isOutsideTashkentArea),
    [mapVenues]
  );
  const mapOptions = useMemo<google.maps.MapOptions>(
    () => ({
      ...MAP_OPTIONS,
      minZoom: hasOutsideTashkentVenues ? 5 : 11,
    }),
    [hasOutsideTashkentVenues]
  );

  const hov = externalHov !== undefined ? externalHov : internalHov;
  // On mobile, show tooltip for tapped marker; on desktop, use hover
  const activeId = hov ?? tappedId;
  const groupByVenueId = useMemo(() => {
    const map = new Map<number, string>();
    markerGroups.forEach((group) => {
      group.venues.forEach((v) => map.set(v.id, group.key));
    });
    return map;
  }, [markerGroups]);
  const activeGroupKey = activeId != null ? groupByVenueId.get(activeId) ?? null : null;

  const handleHover = useCallback((id: number | null) => {
    if (onHoverVenue) onHoverVenue(id);
    else setInternalHov(id);
  }, [onHoverVenue]);

  const focusMapOnPoint = useCallback((point: google.maps.LatLngLiteral, zoom?: number) => {
    if (!mapRef.current) return;
    mapRef.current.panTo(point);
    if (zoom !== undefined && (mapRef.current.getZoom() ?? 0) < zoom) {
      mapRef.current.setZoom(zoom);
    }
  }, []);

  const handleMarkerActivate = useCallback((group: VenueMarkerGroup) => {
    const venue = group.venues[0];
    suppressNextMapClickRef.current = true;

    if (group.isCluster) {
      setTappedId(null);
      handleHover(null);
      focusMapOnPoint({ lat: group.lat, lng: group.lng }, Math.min(VENUE_REVEAL_ZOOM, Math.max(zoom + 2, 14)));

      window.setTimeout(() => {
        suppressNextMapClickRef.current = false;
      }, 350);

      return;
    }

    setTappedId((prev) => (prev === venue.id ? null : venue.id));
    handleHover(venue.id);
    focusMapOnPoint({ lat: group.lat, lng: group.lng }, 15);

    window.setTimeout(() => {
      suppressNextMapClickRef.current = false;
    }, 350);
  }, [focusMapOnPoint, handleHover, zoom]);

  // Clear tap when clicking elsewhere on the map
  const handleMapClick = useCallback(() => {
    if (suppressNextMapClickRef.current) {
      suppressNextMapClickRef.current = false;
      return;
    }

    setTappedId(null);
    handleHover(null);
  }, [handleHover]);

  const { isLoaded } = useJsApiLoader({
    id: GOOGLE_MAPS_LOADER_ID,
    googleMapsApiKey: GOOGLE_MAPS_API_KEY,
    libraries: GOOGLE_MAPS_LIBRARIES,
  });

  const fitMapToVenues = useCallback((map: google.maps.Map) => {
    if (mapVenues.length > 0) {
      const bounds = new google.maps.LatLngBounds();
      mapVenues.forEach((v) => bounds.extend({ lat: v.lat, lng: v.lng }));
      map.fitBounds(bounds, { top: 80, right: 40, bottom: 80, left: 40 });
    }
  }, [mapVenues]);

  const fitAll = useCallback(() => {
    if (!mapRef.current) return;
    setTappedId(null);
    handleHover(null);
    lastFitSignatureRef.current = venueBoundsSignature;
    fitMapToVenues(mapRef.current);
  }, [fitMapToVenues, handleHover, venueBoundsSignature]);

  const onLoad = useCallback((map: google.maps.Map) => {
    mapRef.current = map;
    setZoom(map.getZoom() ?? 13);
    lastFitSignatureRef.current = venueBoundsSignature;
    fitMapToVenues(map);
  }, [fitMapToVenues, venueBoundsSignature]);

  const handleIdle = useCallback(() => {
    if (!mapRef.current) return;
    const next = mapRef.current.getZoom() ?? 13;
    setZoom((current) => (current === next ? current : next));
    if (onBoundsChange) {
      const bounds = mapRef.current.getBounds();
      onBoundsChange(bounds ? bounds.toJSON() : null);
    }
  }, [onBoundsChange]);

  useEffect(() => {
    if (!mapRef.current || venueBoundsSignature === lastFitSignatureRef.current) {
      return;
    }

    lastFitSignatureRef.current = venueBoundsSignature;
    fitMapToVenues(mapRef.current);
  }, [fitMapToVenues, venueBoundsSignature]);

  // No auto-pan on hover. Highlighting the matching marker (via activeGroupKey)
  // is enough visual feedback; panning the map while the user is browsing cards
  // is jarring. The map pans only on explicit clicks (handleMarkerActivate).

  if (!isLoaded) {
    return (
      <div className="w-full h-full bg-surface-map flex items-center justify-center">
          <div className="flex flex-col items-center gap-3">
            <div className="w-8 h-8 border-2 border-navy/20 border-t-navy rounded-full animate-spin" />
          <span className="text-caption text-txt-placeholder font-jakarta">
            {locale === "uz" ? "Xarita yuklanmoqda…" : "Загрузка карты…"}
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full h-full relative">
      <GoogleMap
        mapContainerClassName="w-full h-full"
        center={TASHKENT_CENTER}
        zoom={13}
        onLoad={onLoad}
        options={mapOptions}
        onClick={handleMapClick}
        onIdle={handleIdle}
      >
        {markerGroups.map((group, i) => {
          const primaryVenue = group.venues[0];
          const isH = activeGroupKey === group.key;
          return (
            <OverlayViewF
              key={group.key}
              position={{ lat: group.lat, lng: group.lng }}
              mapPaneName={OverlayView.OVERLAY_MOUSE_TARGET}
            >
              <div
	                className="relative"
	                onMouseEnter={() => handleHover(primaryVenue.id)}
	                onMouseLeave={() => handleHover(null)}
	                onPointerDown={(event) => {
	                  if (event.pointerType === "touch" || event.pointerType === "pen") {
	                    suppressNextMapClickRef.current = true;
	                  }
	                }}
	                style={{
                  transform: "translate(-50%, -100%)",
                  zIndex: isH ? 100 : i + 1,
                }}
              >
                <button
	                  type="button"
                    aria-label={
                      group.venues.length > 1
                        ? `${group.venues.length} ${locale === "uz" ? "joy" : "мест"}`
                        : primaryVenue.name
                    }
	                  onClick={(e) => {
	                    e.stopPropagation();
	                    handleMarkerActivate(group);
	                  }}
	                  onTouchStart={(e) => {
	                    suppressNextMapClickRef.current = true;
	                    e.stopPropagation();
	                  }}
	                  className="block border-none bg-transparent p-0 cursor-pointer"
	                >
                  {/* Marker pill — shows price (single) or min price (cluster) with +N badge */}
                  {(() => {
                    const scale = group.isCluster
                      ? getClusterMarkerScale(group.venues.length)
                      : { padX: "px-2.5", height: "h-8", text: "text-caption" };
                    const displayPrice = group.isCluster
                      ? `${formatMapPrice(getClusterMinPrice(group.venues), locale)}+`
                      : formatMapPrice(primaryVenue.price, locale);
                    return (
                      <div
                        className={`relative inline-flex items-center justify-center rounded-full border font-outfit font-bold whitespace-nowrap tabular-nums ${scale.height} ${scale.padX} ${scale.text}`}
                        style={{
                          background: isH ? "#0A3D80" : "#062D60",
                          borderColor: isH ? "rgba(201,169,110,0.9)" : "rgba(6,45,96,0.85)",
                          color: isH ? "#F8E7B8" : "#FFFFFF",
                          boxShadow: isH
                            ? "0 12px 28px rgba(6,45,96,0.28), 0 0 0 4px rgba(201,169,110,0.22)"
                            : "0 4px 14px rgba(6,45,96,0.2)",
                          transform: isH ? "scale(1.15)" : "scale(1)",
                          transformOrigin: "center bottom",
                          transition: "background 180ms ease, border-color 180ms ease, color 180ms ease, box-shadow 180ms ease, transform 200ms cubic-bezier(0.34, 1.56, 0.64, 1)",
                        }}
                      >
                        {displayPrice}
                        {group.isCluster && (
                          <span
                            className="absolute -top-1.5 -right-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-gold px-1 text-[10px] font-jakarta font-bold text-navy tabular-nums shadow-sm ring-1 ring-white"
                            aria-hidden="true"
                          >
                            +{group.venues.length}
                          </span>
                        )}
                      </div>
                    );
                  })()}
                  {/* Arrow */}
                  <div
                    className="w-2 h-2 rotate-45 -mt-1 mx-auto border-r border-b"
                    style={{
                      background: isH ? "#0A3D80" : "#062D60",
                      borderColor: isH ? "rgba(201,169,110,0.8)" : "rgba(6,45,96,0.85)",
                      transition: "background 180ms ease, border-color 180ms ease",
                    }}
                  />
                </button>

                {/* Desktop tooltip / grouped preview. Mobile/tablet uses the bottom drawer. */}
                {isH && (
                  <div
                    className="absolute bottom-[calc(100%+10px)] left-1/2 hidden -translate-x-1/2 lg:block z-[101]"
                    style={{ animation: "fadeUp 200ms ease-out" }}
                  >
                    <MapVenueGroupPreview group={group} locale={locale} />
                    <div className="absolute -bottom-[6px] left-1/2 -translate-x-1/2 rotate-45 w-3 h-3 bg-white" />
                  </div>
                )}
              </div>
            </OverlayViewF>
          );
        })}
      </GoogleMap>

      {/* Zoom controls + recenter — bottom-right to avoid chat widget overlap */}
      <div className="absolute bottom-[18px] right-[18px] hidden flex-col gap-2 z-10 lg:flex">
        {/* Zoom */}
        <div className="flex flex-col gap-[1px]">
          <button
            aria-label={locale === "uz" ? "Kattalashtirish" : "Приблизить"}
            onClick={() => mapRef.current?.setZoom((mapRef.current.getZoom() ?? 13) + 1)}
            className="w-10 h-10 border-none cursor-pointer bg-white text-navy shadow-[0_2px_10px_rgba(6,45,96,0.07),0_0_0_1px_rgba(6,45,96,0.04)] flex items-center justify-center rounded-t-[11px] rounded-b-[2px] hover:bg-surface-hover transition-colors"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M12 5v14M5 12h14" /></svg>
          </button>
          <button
            aria-label={locale === "uz" ? "Kichraytirish" : "Отдалить"}
            onClick={() => mapRef.current?.setZoom((mapRef.current.getZoom() ?? 13) - 1)}
            className="w-10 h-10 border-none cursor-pointer bg-white text-navy shadow-[0_2px_10px_rgba(6,45,96,0.07),0_0_0_1px_rgba(6,45,96,0.04)] flex items-center justify-center rounded-t-[2px] rounded-b-[11px] hover:bg-surface-hover transition-colors"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M5 12h14" /></svg>
          </button>
        </div>

        {/* Fit all / recenter */}
        <button
          aria-label={locale === "uz" ? "Hammasini ko'rsatish" : "Показать все"}
          onClick={fitAll}
          className="w-10 h-10 border-none cursor-pointer bg-white text-navy shadow-[0_2px_10px_rgba(6,45,96,0.07),0_0_0_1px_rgba(6,45,96,0.04)] flex items-center justify-center rounded-[11px] hover:bg-surface-hover active:scale-95 transition-all"
        >
          <Maximize size={18} strokeWidth={2} />
        </button>
      </div>

    </div>
  );
}
