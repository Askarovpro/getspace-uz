"use client";

import React, { useState, useMemo, useEffect, useRef, useCallback } from "react";
import { Map, LayoutGrid, Columns2, SearchX, SlidersHorizontal, X, ChevronUp, ChevronDown, Check, ArrowRight } from "lucide-react";
import { usePublicLocale } from "@/components/i18n/LocaleProvider";
import type { PublicAdBanner, Venue, SortOption, ViewMode, FilterState } from "@/lib/types";
import { CAPACITY_FILTER_OPTIONS, STYLE_OPTIONS } from "@/lib/data/venues";
import { ICON } from "@/lib/icons";
import { useFavoriteVenueIds } from "@/lib/client/favorites";
import VenueCard from "./VenueCard";
import VenueMapCard from "./VenueMapCard";
import FilterSidebar from "./FilterSidebar";
import VenueMap from "./VenueMap";
import Pagination from "./Pagination";
import { getDefaultVenueCategoryName } from "@/lib/data/venue-categories";

interface ListingContentProps {
  venues: Venue[];
  inlineAd?: PublicAdBanner | null;
}

interface DropdownPillProps {
  label: string;
  icon?: React.ReactNode;
  activeBadge?: number;
  hasValue?: boolean;
  children: (close: () => void) => React.ReactNode;
}

function DropdownPill({ label, icon, activeBadge = 0, hasValue, children }: DropdownPillProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const active = hasValue || activeBadge > 0;

  return (
    <div ref={ref} className="relative shrink-0">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="true"
        className={`h-8 px-3 rounded-full border inline-flex items-center gap-1.5 text-caption font-medium font-jakarta cursor-pointer transition-colors ${
          active || open
            ? "bg-navy border-navy text-white"
            : "bg-white border-line-dark text-txt-muted hover:border-navy hover:text-navy"
        }`}
      >
        {icon}
        <span>{label}</span>
        {activeBadge > 0 && (
          <span className="bg-white text-navy text-micro font-bold w-5 h-5 rounded-full flex items-center justify-center tabular-nums">
            {activeBadge}
          </span>
        )}
        <ChevronDown
          size={14}
          aria-hidden="true"
          className={`transition-transform duration-200 ${open ? "rotate-180" : ""}`}
        />
      </button>

      {open && (
        <div
          className="absolute top-full left-0 mt-2 z-50 min-w-[240px] bg-white rounded-2xl shadow-[0_18px_48px_rgba(6,45,96,0.18)] ring-1 ring-line/70 overflow-hidden"
          style={{ animation: "fadeUp 180ms ease-out" }}
        >
          {children(() => setOpen(false))}
        </div>
      )}
    </div>
  );
}

function DropdownOption({
  label,
  selected,
  onClick,
}: {
  label: string;
  selected: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`w-full flex items-center justify-between gap-3 px-4 py-2.5 text-body-sm font-jakarta cursor-pointer text-left transition-colors ${
        selected
          ? "bg-navy/[0.04] text-navy font-bold"
          : "text-txt-secondary hover:bg-surface-light hover:text-navy"
      }`}
    >
      <span className="truncate">{label}</span>
      {selected && <Check size={14} className="text-navy shrink-0" aria-hidden="true" />}
    </button>
  );
}

type JivoWindow = Window &
  typeof globalThis & {
    jivo_api?: {
      close?: () => void;
      hide?: () => void;
      show?: () => void;
    };
  };

type MapCityKey = "tashkent" | "samarkand" | "bukhara" | "other" | "all";

const MAP_CITY_ORDER: MapCityKey[] = ["tashkent", "samarkand", "bukhara", "other"];

const MAP_CITY_LABELS: Record<MapCityKey, { uz: string; ru: string }> = {
  tashkent: { uz: "Toshkent", ru: "Ташкент" },
  samarkand: { uz: "Samarqand", ru: "Самарканд" },
  bukhara: { uz: "Buxoro", ru: "Бухара" },
  other: { uz: "Boshqa", ru: "Другие" },
  all: { uz: "Barchasi", ru: "Все" },
};

function getVenueCategoryLabel(venue: Venue) {
  return venue.typeLabel ?? venue.category?.name ?? getDefaultVenueCategoryName(venue.type);
}

function normalizeSortValue(value: string) {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[ʻ‘’`']/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function compareStableText(a: string, b: string) {
  const normalizedA = normalizeSortValue(a);
  const normalizedB = normalizeSortValue(b);

  if (normalizedA < normalizedB) return -1;
  if (normalizedA > normalizedB) return 1;
  if (a < b) return -1;
  if (a > b) return 1;
  return 0;
}

function getVenueMapCity(venue: Venue): MapCityKey {
  const address = normalizeSortValue(`${venue.address} ${venue.studio}`);

  if (/(samarqand|samarkand|самарканд)/.test(address)) return "samarkand";
  if (/(buxoro|bukhara|бухара)/.test(address)) return "bukhara";
  if (/(toshkent|tashkent|ташкент|qibray)/.test(address)) return "tashkent";

  if (venue.lat !== null && venue.lng !== null) {
    if (venue.lat > 41.15 && venue.lat < 41.45 && venue.lng > 69.1 && venue.lng < 69.5) {
      return "tashkent";
    }
    if (venue.lat > 39.55 && venue.lat < 39.75 && venue.lng > 66.85 && venue.lng < 67.05) {
      return "samarkand";
    }
    if (venue.lat > 39.65 && venue.lat < 39.85 && venue.lng > 64.3 && venue.lng < 64.6) {
      return "bukhara";
    }
  }

  return "other";
}

function getUsedOptions(baseOptions: string[], values: string[]) {
  const normalizedValues = values.map((value) => value.trim()).filter(Boolean);
  const used = new Set(normalizedValues);
  const orderedBase = baseOptions.filter((value) => used.has(value));
  const extras = [...used]
    .filter((value) => !baseOptions.includes(value))
    .sort(compareStableText);

  return [...orderedBase, ...extras];
}

function matchesCapacityFilter(capacity: number, filter: string) {
  switch (filter) {
    case "50 gacha":
      return capacity <= 50;
    case "50–100":
      return capacity > 50 && capacity <= 100;
    case "100–200":
      return capacity > 100 && capacity <= 200;
    case "200–500":
      return capacity > 200 && capacity <= 500;
    case "500+":
      return capacity > 500;
    default:
      return true;
  }
}

// Resolves the desired view from URL + viewport. Browser-only — must NOT be
// used as a useState initializer because it differs SSR vs client and causes
// hydration mismatch (React error #418).
function resolveViewClient(): ViewMode {
  const param = new URLSearchParams(window.location.search).get("view");
  if (param === "map") return "map";
  const isDesktop = window.matchMedia("(min-width: 1024px)").matches;
  if (param === "split") return isDesktop ? "split" : "list";
  return isDesktop ? "split" : "list";
}

function updateViewInUrl(view: ViewMode) {
  const url = new URL(window.location.href);

  if (view === "map") {
    url.searchParams.set("view", "map");
  } else if (view === "split") {
    url.searchParams.set("view", "split");
  } else {
    url.searchParams.delete("view");
  }

  window.history.replaceState(null, "", `${url.pathname}${url.search}${url.hash}`);
}

export default function ListingContent({ venues, inlineAd = null }: ListingContentProps) {
  const locale = usePublicLocale();
  const favoriteIds = useFavoriteVenueIds();
  const [sortBy, setSortBy] = useState<SortOption>("recommended");
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  // Always start with "list" on initial render so SSR and first client render
  // match. The effect below upgrades to "split" or "map" after mount.
  const [view, setView] = useState<ViewMode>("list");
  const [mapCity, setMapCity] = useState<MapCityKey>("tashkent");
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [hoveredVenueId, setHoveredVenueId] = useState<number | null>(null);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedFilters, setSelectedFilters] = useState<FilterState>({
    category: [],
    event: [],
    capacity: [],
    amenities: [],
    style: [],
  });

  const cardListRef = useRef<HTMLDivElement>(null);
  const mobileDrawerListRef = useRef<HTMLDivElement>(null);
  const listTopRef = useRef<HTMLDivElement>(null);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [viewTransition, setViewTransition] = useState<"idle" | "fade-out" | "fade-in">("idle");
  const [searchInMapArea, setSearchInMapArea] = useState(true);
  const [mapBounds, setMapBounds] = useState<google.maps.LatLngBoundsLiteral | null>(null);

  const cardsPerPage = view === "split" ? 12 : 24;

  // Smooth view transition — fade-in on new view
  const switchView = useCallback((newView: ViewMode) => {
    if (newView === view) return;
    setView(newView);
    updateViewInUrl(newView);
    setViewTransition("fade-in");
    setTimeout(() => setViewTransition("idle"), 350);
  }, [view]);

  useEffect(() => {
    const syncViewFromUrl = () => setView(resolveViewClient());

    syncViewFromUrl();
    window.addEventListener("popstate", syncViewFromUrl);
    return () => window.removeEventListener("popstate", syncViewFromUrl);
  }, []);

  // Demote split → list when viewport shrinks below lg
  useEffect(() => {
    if (typeof window === "undefined") return;
    const narrow = window.matchMedia("(max-width: 1023px)");
    const handle = (e: MediaQueryListEvent | MediaQueryList) => {
      if (e.matches && view === "split") {
        setView("list");
      }
    };
    handle(narrow);
    narrow.addEventListener("change", handle);
    return () => narrow.removeEventListener("change", handle);
  }, [view]);

  // Scroll progress tracking for left panel
  useEffect(() => {
    const el = cardListRef.current;
    if (!el || view !== "map") return;
    const handleScroll = () => {
      const { scrollTop, scrollHeight, clientHeight } = el;
      const maxScroll = scrollHeight - clientHeight;
      setScrollProgress(maxScroll > 0 ? scrollTop / maxScroll : 0);
    };
    el.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => el.removeEventListener("scroll", handleScroll);
  }, [view]);

  // Mobile-only: when the user taps a marker, scroll the matching card in the
  // bottom drawer into view. On desktop we intentionally do nothing on hover —
  // a moving card list while the user is browsing the map is disorienting.
  useEffect(() => {
    if ((view !== "map" && view !== "split") || hoveredVenueId === null) return;
    if (!window.matchMedia("(max-width: 1023px)").matches || !mobileDrawerOpen) return;

    const timer = window.setTimeout(() => {
      const mobileCard = mobileDrawerListRef.current?.querySelector<HTMLElement>(
        `[data-venue-id="${hoveredVenueId}"]`
      );
      mobileCard?.scrollIntoView({ block: "nearest", behavior: "smooth" });
    }, 80);

    return () => window.clearTimeout(timer);
  }, [hoveredVenueId, mobileDrawerOpen, view]);

  // Lock body scroll for mobile filters overlay and map view
  useEffect(() => {
    if (mobileFiltersOpen || view === "map") {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }

    if (view === "map") {
      document.body.setAttribute("data-map-active", "");
    } else {
      document.body.removeAttribute("data-map-active");
    }

    const isMobileMap =
      view === "map" && window.matchMedia("(max-width: 1023px)").matches;
    const jivoApi = (window as JivoWindow).jivo_api;

    if (isMobileMap) {
      jivoApi?.close?.();
      jivoApi?.hide?.();
    } else {
      jivoApi?.show?.();
    }

    return () => {
      document.body.style.overflow = "";
      document.body.removeAttribute("data-map-active");
      (window as JivoWindow).jivo_api?.show?.();
    };
  }, [mobileFiltersOpen, view]);

  // Escape key closes filter overlay
  useEffect(() => {
    if (!mobileFiltersOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileFiltersOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [mobileFiltersOpen]);

  const goToPage = useCallback((page: number) => {
    setCurrentPage(page);
    listTopRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, []);

  useEffect(() => {
    const syncFavoritesHash = () => {
      setFavoritesOnly(window.location.hash === "#favorites");
      setCurrentPage(1);
    };

    syncFavoritesHash();
    window.addEventListener("hashchange", syncFavoritesHash);
    return () => window.removeEventListener("hashchange", syncFavoritesHash);
  }, []);

  const showAllVenues = () => {
    setFavoritesOnly(false);
    if (window.location.hash === "#favorites") {
      history.replaceState(null, "", `${window.location.pathname}${window.location.search}`);
    }
  };

  const toggleFilter = (section: keyof FilterState, value: string) => {
    setCurrentPage(1);
    setSelectedFilters((prev) => ({
      ...prev,
      [section]: prev[section].includes(value)
        ? prev[section].filter((v) => v !== value)
        : [...prev[section], value],
    }));
  };

  const filterSections = useMemo(() => {
    const categoryOptions = [...new Set(venues.map(getVenueCategoryLabel))].sort(compareStableText);
    const amenityOptions = [...new Set(venues.flatMap((venue) => venue.amenities))].sort(
      compareStableText
    );
    const eventOptions = [...new Set(venues.flatMap((venue) => venue.events))].sort(compareStableText);
    const styleOptions = getUsedOptions(STYLE_OPTIONS, venues.flatMap((venue) => venue.styles));

    return [
      {
        key: "category" as const,
        label: locale === "uz" ? "Kategoriya" : "Категория",
        options: categoryOptions,
      },
      {
        key: "event" as const,
        label: locale === "uz" ? "Tadbir turi" : "Тип события",
        options: eventOptions,
      },
      {
        key: "capacity" as const,
        label: locale === "uz" ? "Sig‘imi" : "Вместимость",
        options: CAPACITY_FILTER_OPTIONS,
      },
      {
        key: "amenities" as const,
        label: locale === "uz" ? "Qulayliklar" : "Удобства",
        options: amenityOptions,
      },
      {
        key: "style" as const,
        label: locale === "uz" ? "Interyer uslubi" : "Стиль интерьера",
        options: styleOptions,
      },
    ].filter((section) => section.options.length > 0);
  }, [locale, venues]);

  const copy =
    locale === "uz"
      ? {
          pageTitle: "Toshkentdagi tadbir joylari",
          filters: "Filtrlar",
          sorts: {
            price_asc: "Avval arzon",
            price_desc: "Avval qimmat",
            rating: "Reyting bo‘yicha",
          },
          favorites: "Sevimlilar",
          showAll: "Barchasini ko‘rsatish",
          map: "Xarita",
          list: "Ro‘yxat",
          split: "Aralash",
          sortLabel: "Narx",
          capacityLabel: "Sig‘imi",
          eventLabel: "Tadbir",
          allOption: "Hammasi",
          recommended: "Tavsiya etilgan",
          reset: "Tozalash",
          showVenues: "ta joyni ko‘rsatish",
          ad: "Reklama",
          adTitle: "To‘ylarni turnkey tashkil qilish",
          adText:
            "Dekor, koordinatsiya, banket — 500+ mehmon uchun. 200 dan ortiq muvaffaqiyatli tadbir.",
          adCta: "Batafsil",
          venues: "ta joy",
          noResultsTitle: "Hech narsa topilmadi",
          noResultsText: "Qidiruv parametrlarini o‘zgartirib ko‘ring",
          noFavoritesTitle: "Sevimlilar hali bo‘sh",
          noFavoritesText: "Yoqgan joylaringizdagi yurakchani bosing, ular shu yerda chiqadi.",
          onMap: "Xaritada",
          onMapCount: "xaritada",
          cityLabel: "Shahar",
        }
      : {
          pageTitle: "Площадки в Ташкенте",
          filters: "Фильтры",
          sorts: {
            price_asc: "Сначала дешёвые",
            price_desc: "Сначала дорогие",
            rating: "По рейтингу",
          },
          favorites: "Избранное",
          showAll: "Показать все",
          map: "Карта",
          list: "Список",
          split: "Сплит",
          sortLabel: "Цена",
          capacityLabel: "Вместимость",
          eventLabel: "Событие",
          allOption: "Все",
          recommended: "Рекомендуемые",
          reset: "Сбросить",
          showVenues: "площадок",
          ad: "Реклама",
          adTitle: "Организация свадеб под ключ",
          adText:
            "Декор, координация, банкет — от 500 гостей. Более 200 успешных мероприятий.",
          adCta: "Узнать больше",
          venues: "площадок",
          noResultsTitle: "Ничего не найдено",
          noResultsText: "Попробуйте изменить параметры поиска",
          noFavoritesTitle: "В избранном пока пусто",
          noFavoritesText: "Нажмите сердечко на понравившейся площадке, и она появится здесь.",
          onMap: "На карте",
          onMapCount: "на карте",
          cityLabel: "Город",
        };

  const activeCount = Object.values(selectedFilters).flat().length;
  const inlineAdIsExternal = !!inlineAd && /^https?:\/\//i.test(inlineAd.targetUrl);

  const filtered = useMemo(() => {
    const favoriteIdSet = new Set(favoriteIds);
    let result = venues.filter((v) => {
      if (favoritesOnly && !favoriteIdSet.has(v.id)) {
        return false;
      }
      if (
        selectedFilters.category.length > 0 &&
        !selectedFilters.category.includes(getVenueCategoryLabel(v))
      ) {
        return false;
      }
      if (
        selectedFilters.event.length > 0 &&
        !selectedFilters.event.some((eventOption) => v.events.includes(eventOption))
      ) {
        return false;
      }
      if (
        selectedFilters.style.length > 0 &&
        !selectedFilters.style.some((styleOption) => v.styles.includes(styleOption))
      ) {
        return false;
      }
      if (
        selectedFilters.amenities.length > 0 &&
        !selectedFilters.amenities.every((amenity) => v.amenities.includes(amenity))
      ) {
        return false;
      }
      if (
        selectedFilters.capacity.length > 0 &&
        !selectedFilters.capacity.some((capacityOption) => matchesCapacityFilter(v.capacity, capacityOption))
      ) {
        return false;
      }
      return true;
    });
    if (sortBy === "price_asc") result = [...result].sort((a, b) => a.price - b.price);
    else if (sortBy === "price_desc") result = [...result].sort((a, b) => b.price - a.price);
    else if (sortBy === "rating") result = [...result].sort((a, b) => b.rating - a.rating);
    return result;
  }, [favoriteIds, favoritesOnly, venues, selectedFilters, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / cardsPerPage));
  const paginatedVenues = filtered.slice(
    (currentPage - 1) * cardsPerPage,
    currentPage * cardsPerPage
  );
  const mapCityCounts = useMemo(() => {
    const counts: Record<MapCityKey, number> = {
      tashkent: 0,
      samarkand: 0,
      bukhara: 0,
      other: 0,
      all: filtered.length,
    };

    filtered.forEach((venue) => {
      counts[getVenueMapCity(venue)] += 1;
    });

    return counts;
  }, [filtered]);
  const mapCityOptions = useMemo(() => {
    const options = MAP_CITY_ORDER.filter((city) => mapCityCounts[city] > 0);
    return mapCityCounts.all > 0 ? [...options, "all" as const] : options;
  }, [mapCityCounts]);
  const mapVenues = useMemo(
    () => (mapCity === "all" ? filtered : filtered.filter((venue) => getVenueMapCity(venue) === mapCity)),
    [filtered, mapCity]
  );
  // listVenues = mapVenues further restricted to whatever is in the map viewport
  // (only when "Search as map moves" is active and we're in split view). The map
  // itself still gets all `mapVenues` so markers do not vanish as the user pans —
  // only the left list shrinks/grows.
  const listVenues = useMemo(() => {
    if (!searchInMapArea || !mapBounds || view !== "split") return mapVenues;
    return mapVenues.filter((v) => {
      if (v.lat === null || v.lng === null) return false;
      const insideLat = v.lat >= mapBounds.south && v.lat <= mapBounds.north;
      const eastward = mapBounds.west <= mapBounds.east
        ? v.lng >= mapBounds.west && v.lng <= mapBounds.east
        : v.lng >= mapBounds.west || v.lng <= mapBounds.east;
      return insideLat && eastward;
    });
  }, [mapVenues, searchInMapArea, mapBounds, view]);
  const totalMapPages = Math.max(1, Math.ceil(listVenues.length / cardsPerPage));
  const paginatedMapVenues = listVenues.slice(
    (currentPage - 1) * cardsPerPage,
    currentPage * cardsPerPage
  );
  const selectedMapCityLabel = MAP_CITY_LABELS[mapCity][locale];
  const selectedMapVenue = hoveredVenueId
    ? mapVenues.find((venue) => venue.id === hoveredVenueId) ?? null
    : null;
  const mobileDrawerCollapsedHeight = "104px";
  const mobileMapPaddingBottom = mobileDrawerOpen ? "56px" : selectedMapVenue ? "260px" : mobileDrawerCollapsedHeight;
  const mobileListDrawerBottom = selectedMapVenue && !mobileDrawerOpen ? "148px" : "0px";

  useEffect(() => {
    const limit = view === "split" ? totalMapPages : totalPages;
    setCurrentPage((page) => Math.min(page, limit));
  }, [totalPages, totalMapPages, view]);

  useEffect(() => {
    if (mapCity === "all" || mapCityOptions.includes(mapCity)) return;
    setMapCity(mapCityOptions[0] ?? "all");
  }, [mapCity, mapCityOptions]);

  useEffect(() => {
    setCurrentPage(1);
  }, [view, mapCity]);

  const selectMapCity = (city: MapCityKey) => {
    setMapCity(city);
    setHoveredVenueId(null);
    setMobileDrawerOpen(false);
  };

  const resetFilters = () => {
    setSelectedFilters({ category: [], event: [], capacity: [], amenities: [], style: [] });
    setCurrentPage(1);
  };

  const mapCitySelector = (
    <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-hide">
      {mapCityOptions.map((city) => {
        const active = mapCity === city;
        return (
          <button
            key={city}
            type="button"
            onClick={() => selectMapCity(city)}
            className={`shrink-0 h-8 rounded-full border px-3 text-caption font-bold font-outfit tabular-nums shadow-sm transition-all ${
              active
                ? "border-navy bg-navy text-white"
                : "border-line-dark bg-white/95 text-txt-secondary hover:border-navy hover:text-navy"
            }`}
          >
            {MAP_CITY_LABELS[city][locale]}
            <span className={`ml-1.5 font-jakarta text-micro ${active ? "text-white/70" : "text-txt-placeholder"}`}>
              {mapCityCounts[city]}
            </span>
          </button>
        );
      })}
    </div>
  );
  const mapCityDropdown = (
    <DropdownPill label={selectedMapCityLabel} hasValue={mapCity !== "tashkent"}>
      {(close) => (
        <div className="py-2">
          {mapCityOptions.map((city) => (
            <DropdownOption
              key={city}
              label={`${MAP_CITY_LABELS[city][locale]} ${mapCityCounts[city]}`}
              selected={mapCity === city}
              onClick={() => {
                selectMapCity(city);
                close();
              }}
            />
          ))}
        </div>
      )}
    </DropdownPill>
  );

  return (
    <>
      {/* Toolbar */}
      <div className="bg-white border-b border-line sticky top-[50px] md:top-[52px] z-40">
        <div className={`mx-auto px-3 md:px-4 ${view === "map" || view === "split" ? "max-w-full" : "max-w-container"}`}>
          <h1 className="sr-only">{copy.pageTitle}</h1>
          <div className="flex items-center gap-1.5 py-2 overflow-x-auto scrollbar-hide">
            <div className="shrink-0 h-8 px-3 rounded-full bg-surface-light border border-line-light inline-flex items-center gap-1.5 text-caption font-bold text-txt-primary font-outfit tabular-nums">
              {view === "split" ? listVenues.length : mapVenues.length}
              <span className="font-jakarta font-medium text-txt-placeholder">
                {copy.venues}
              </span>
            </div>

            {mapCityDropdown}

            <button
              onClick={() => setMobileFiltersOpen(true)}
              aria-label={copy.filters}
              className={`relative shrink-0 h-8 px-3 rounded-full border flex items-center gap-1.5 text-caption font-medium font-jakarta cursor-pointer transition-colors ${
                activeCount > 0
                  ? "bg-navy border-navy text-white"
                  : "bg-white border-line-dark text-txt-muted hover:border-navy hover:text-navy"
              }`}
            >
              <SlidersHorizontal size={ICON.sm} aria-hidden="true" />
              {copy.filters}
              {activeCount > 0 && (
                <span className="bg-white text-navy text-micro font-bold w-5 h-5 rounded-full flex items-center justify-center tabular-nums">
                  {activeCount}
                </span>
              )}
            </button>

            <div className="hidden sm:flex items-center gap-1 shrink-0">
              {[
                { key: "list" as ViewMode, icon: <LayoutGrid size={ICON.sm} aria-hidden="true" />, label: copy.list, desktopOnly: false },
                { key: "split" as ViewMode, icon: <Columns2 size={ICON.sm} aria-hidden="true" />, label: copy.split, desktopOnly: true },
                { key: "map" as ViewMode, icon: <Map size={ICON.sm} aria-hidden="true" />, label: copy.map, desktopOnly: false },
              ].map(({ key, icon, label, desktopOnly }) => (
                <button
                  key={key}
                  onClick={() => switchView(key)}
                className={`${desktopOnly ? "hidden lg:inline-flex" : "inline-flex"} items-center gap-1.5 h-8 px-3 rounded-full border cursor-pointer text-caption font-medium font-jakarta transition-colors ${
                    view === key
                      ? "bg-navy border-navy text-white"
                      : "bg-white border-line-dark text-txt-muted hover:border-navy hover:text-navy"
                  }`}
                >
                  {icon}
                  {label}
                </button>
              ))}
            </div>

            {filterSections
              .find((s) => s.key === "category")
              ?.options.slice(0, 8)
              .map((opt) => {
                const active = selectedFilters.category.includes(opt);
                return (
                  <button
                    key={opt}
                    onClick={() => toggleFilter("category", opt)}
                    className={`shrink-0 h-8 px-3 rounded-full border text-caption font-medium font-jakarta cursor-pointer transition-colors ${
                      active
                        ? "bg-navy border-navy text-white"
                        : "bg-white border-line-dark text-txt-muted hover:border-navy hover:text-navy"
                    }`}
                  >
                    {opt}
                  </button>
                );
              })}

            {favoriteIds.length > 0 && (
              <button
                onClick={() => {
                  setFavoritesOnly((value) => {
                    const nextValue = !value;
                    if (nextValue) {
                      history.replaceState(null, "", `${window.location.pathname}${window.location.search}#favorites`);
                    } else if (window.location.hash === "#favorites") {
                      history.replaceState(null, "", `${window.location.pathname}${window.location.search}`);
                    }
                    return nextValue;
                  });
                  setCurrentPage(1);
                }}
                className={`shrink-0 h-8 px-3 rounded-full border text-caption font-medium font-jakarta cursor-pointer transition-colors inline-flex items-center gap-1.5 ${
                  favoritesOnly
                    ? "bg-danger border-danger text-white"
                    : "bg-white border-line-dark text-txt-muted hover:border-danger/40 hover:text-danger"
                }`}
              >
                {copy.favorites}
                <span className={`min-w-5 h-5 px-1.5 rounded-full text-micro leading-5 text-center font-bold tabular-nums ${
                  favoritesOnly ? "bg-white/20 text-white" : "bg-danger/10 text-danger"
                }`}>
                  {favoriteIds.length}
                </span>
              </button>
            )}

            {(["event", "capacity", "amenities", "style"] as const).flatMap((section) =>
              selectedFilters[section].map((value) => (
                <button
                  key={`${section}-${value}`}
                  onClick={() => toggleFilter(section, value)}
                  className="shrink-0 h-8 pl-3 pr-2 rounded-full border border-navy bg-navy text-white text-caption font-medium font-jakarta cursor-pointer inline-flex items-center gap-1.5 hover:bg-navy-light transition-colors"
                  aria-label={`${value} — ${locale === "uz" ? "olib tashlash" : "удалить"}`}
                >
                  {value}
                  <X size={12} aria-hidden="true" />
                </button>
              ))
            )}

            {activeCount > 0 && (
              <button
                onClick={resetFilters}
                className="shrink-0 h-8 px-3 rounded-full text-caption font-semibold font-jakarta text-txt-muted hover:text-navy cursor-pointer transition-colors underline underline-offset-2"
              >
                {copy.reset}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Filter — Full Page Overlay (mobile + desktop split mode) */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-[200] bg-white overflow-y-auto overscroll-contain">
          {/* Header */}
          <div className="sticky top-0 bg-white border-b border-line px-4 sm:px-6 py-4 flex items-center justify-between z-10">
            <h2 className="m-0 text-h2 font-outfit text-txt-primary">{copy.filters}</h2>
            <button
              onClick={() => setMobileFiltersOpen(false)}
              aria-label={locale === "uz" ? "Filtrlarni yopish" : "Закрыть фильтры"}
              className="w-10 h-10 rounded-[10px] border-[1.5px] border-line-dark bg-white flex items-center justify-center text-txt-lighter hover:text-navy hover:border-navy transition-colors"
            >
              <X size={ICON.md} aria-hidden="true" />
            </button>
          </div>

          {/* Filter content */}
          <div className="px-4 sm:px-6 py-5">
            <FilterSidebar
              selectedFilters={selectedFilters}
              sections={filterSections}
              activeCount={activeCount}
              onToggleFilter={toggleFilter}
              onReset={resetFilters}
              isMobile
              onApply={() => setMobileFiltersOpen(false)}
            />
          </div>

          {/* Bottom sticky bar */}
          <div className="sticky bottom-0 bg-white border-t border-line px-4 sm:px-6 py-4 flex gap-3" style={{ paddingBottom: "max(16px, env(safe-area-inset-bottom, 16px))" }}>
            <button
              onClick={() => { resetFilters(); setMobileFiltersOpen(false); }}
              className="flex-1 py-3.5 rounded-xl border-[1.5px] border-line-dark bg-white text-body-sm font-semibold text-txt-lighter font-jakarta cursor-pointer hover:border-navy hover:text-navy transition-colors"
            >
              {copy.reset}
            </button>
            <button
              onClick={() => setMobileFiltersOpen(false)}
              className="flex-[2] py-3.5 rounded-xl border-none bg-navy text-white text-body-sm font-bold font-outfit cursor-pointer hover:bg-navy-light transition-colors"
            >
              {filtered.length} {copy.showVenues}
            </button>
          </div>
        </div>
      )}

      {/* Content */}
      {view === "list" && (
        /* ═══ LIST VIEW ═══ */
        <div className={`max-w-container mx-auto px-4 md:px-7 py-4 md:py-5.5 flex gap-4 md:gap-5.5 transition-opacity duration-300 ease-out ${viewTransition === "fade-in" ? "animate-fadeIn" : ""}`}>
          <FilterSidebar
            selectedFilters={selectedFilters}
            sections={filterSections}
            activeCount={activeCount}
            onToggleFilter={toggleFilter}
            onReset={resetFilters}
          />

          <main className="flex-1 min-w-0">
            <div ref={listTopRef} />
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6 pb-20 sm:pb-0">
              {paginatedVenues.map((v, i) => (
                <React.Fragment key={v.id}>
                  {/* Inline ad banner after first 3 cards */}
                  {i === 3 && inlineAd && (
                    <div className="col-span-full">
                      <a
                        href={inlineAd.targetUrl}
                        target={inlineAdIsExternal ? "_blank" : undefined}
                        rel={inlineAdIsExternal ? "noreferrer" : undefined}
                        className="block rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold/50"
                      >
	                        <div className="relative overflow-hidden rounded-2xl h-[156px] sm:h-[132px] cursor-pointer group bg-navy">
	                          <div
	                            className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-105"
	                            style={{ backgroundImage: `url('${inlineAd.imageUrl}')` }}
	                          />
	                          <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(4,18,38,0.94)_0%,rgba(6,45,96,0.76)_42%,rgba(6,45,96,0.20)_72%,rgba(6,45,96,0.04)_100%)]" />
	                          <div className="relative h-full flex items-center justify-between px-5 sm:px-8 gap-4">
	                            <div className="min-w-0 max-w-[72%] sm:max-w-[62%]">
	                              <div className="flex items-center gap-2 mb-2">
	                                <span className="text-micro text-gold/80 font-outfit uppercase tracking-widest">
	                                  {copy.ad}
	                                </span>
	                                <span className="w-1 h-1 rounded-full bg-white/20" />
	                                <span className="text-micro text-white/55 font-jakarta truncate">
	                                  {inlineAd.brandLabel}
	                                </span>
	                              </div>
	                              <h3 className="m-0 text-h4 sm:text-h2 text-white font-outfit leading-tight line-clamp-2">
	                                {inlineAd.title}
	                              </h3>
	                              <p className="m-0 mt-1 text-caption text-white/50 font-jakarta hidden sm:block">
	                                {inlineAd.description}
	                              </p>
	                            </div>
	                            <div className="shrink-0 px-3.5 sm:px-5 py-2.5 rounded-lg bg-white text-body-sm font-bold text-navy font-outfit hover:bg-white/90 transition-colors group-hover:shadow-[0_4px_16px_rgba(255,255,255,0.2)] inline-flex items-center gap-2">
	                              {inlineAd.ctaLabel}
	                              <ArrowRight size={ICON.xs} />
	                            </div>
                          </div>
                        </div>
                      </a>
                    </div>
                  )}
                  <VenueCard venue={v} delay={i * 55} />
                </React.Fragment>
              ))}
            </div>

            {/* Pagination */}
            {filtered.length > 0 && totalPages > 1 && (
              <div className="flex justify-center mt-8 pb-20 sm:pb-0">
                <Pagination
                  currentPage={currentPage}
                  totalPages={totalPages}
                  onPageChange={goToPage}
                />
              </div>
            )}

            {filtered.length === 0 && (
              <div className="text-center py-10 sm:py-[70px] px-5">
                <div className="w-14 h-14 rounded-2xl bg-surface-light mx-auto mb-4 flex items-center justify-center">
                  <SearchX size={ICON.xl} className="text-txt-placeholder" strokeWidth={1.5} />
                </div>
                <h3 className="text-h3 text-txt-secondary font-outfit">
                  {favoritesOnly ? copy.noFavoritesTitle : copy.noResultsTitle}
                </h3>
                <p className="text-body-sm text-txt-placeholder mt-[5px]">
                  {favoritesOnly ? copy.noFavoritesText : copy.noResultsText}
                </p>
                {favoritesOnly && (
                  <button
                    onClick={showAllVenues}
                    className="mt-4 px-4 py-2 rounded-lg bg-navy text-white text-body-sm font-semibold font-jakarta hover:bg-navy-light transition-colors"
                  >
                    {copy.showAll}
                  </button>
                )}
              </div>
            )}

            {/* Floating "Show on map" button — mobile only */}
            {filtered.length > 0 && (
              <div className="fixed left-1/2 -translate-x-1/2 z-50 sm:hidden" style={{ bottom: "max(24px, env(safe-area-inset-bottom, 24px))" }}>
                <button
                  onClick={() => switchView("map")}
                  className="flex items-center gap-2 px-5 py-3 rounded-full bg-navy text-white text-body-sm font-bold font-outfit shadow-[0_4px_20px_rgba(6,45,96,0.3)] active:bg-navy-light transition-colors"
                >
                  <Map size={ICON.sm} aria-hidden="true" />
                  {copy.onMap}
                </button>
              </div>
            )}
          </main>
        </div>
      )}

      {view === "map" && (
        /* ═══ MAP VIEW — Split Panel ═══ */
        <>
          {/* Desktop: side-by-side split */}
          <div className={`hidden lg:flex h-[calc(100vh-96px)] transition-opacity duration-300 ease-out ${viewTransition === "fade-in" ? "animate-fadeIn" : ""}`}>
            {/* Left panel — scrollable venue cards */}
            <div className="w-[390px] xl:w-[430px] shrink-0 border-r border-line bg-white flex flex-col">
              {/* Panel header */}
              <div className="relative">
                <div className="px-5 py-3.5 border-b border-line-light flex items-center justify-between bg-surface-card">
                  <div className="flex items-center gap-2.5">
                    <div className="w-2 h-2 rounded-full bg-success animate-pulse" />
                    <span className="text-body font-bold text-txt-primary font-outfit">
                      {mapVenues.length} {copy.venues}
                    </span>
                    <span className="text-caption text-txt-placeholder font-jakarta">
                      {copy.onMapCount}
                    </span>
                  </div>
                </div>
                {/* Scroll progress bar */}
                <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-line/50">
                  <div
                    className="h-full bg-navy/40 transition-[width] duration-150 ease-out rounded-r-full"
                    style={{ width: `${scrollProgress * 100}%` }}
                  />
                </div>
              </div>

              {/* Cards list */}
              <div
                ref={cardListRef}
                className="flex-1 overflow-y-auto overscroll-contain px-2.5 py-2 space-y-1.5 scrollbar-hide"
              >
                {mapVenues.map((v) => (
                  <div key={v.id} data-venue-id={v.id}>
                    <VenueMapCard
                      venue={v}
                      isActive={hoveredVenueId === v.id}
                      onHover={setHoveredVenueId}
                    />
                  </div>
                ))}
                {mapVenues.length === 0 && (
                  <div className="text-center py-10 px-5">
                    <div className="w-14 h-14 rounded-2xl bg-surface-light mx-auto mb-4 flex items-center justify-center">
                      <SearchX size={ICON.xl} className="text-txt-placeholder" strokeWidth={1.5} />
                    </div>
                    <h3 className="text-h3 text-txt-secondary font-outfit">{copy.noResultsTitle}</h3>
                    <p className="text-body-sm text-txt-placeholder mt-[5px]">{copy.noResultsText}</p>
                  </div>
                )}
              </div>
            </div>

            {/* Right panel — Google Map */}
            <div className="flex-1 relative">
              <VenueMap
                venues={mapVenues}
                hoveredId={hoveredVenueId}
                onHoverVenue={setHoveredVenueId}
                areaLabel={selectedMapCityLabel}
              />
            </div>
          </div>

          {/* Mobile/tablet: full-screen map + bottom drawer */}
          <div className="lg:hidden relative" style={{ height: "calc(100svh - 94px)", minHeight: "420px" }}>
            {/* Map fills remaining area, padded at bottom for drawer handle */}
            <div
              className="absolute inset-0 left-0 right-0 bottom-0"
              style={{ paddingBottom: mobileMapPaddingBottom }}
            >
              <div className="w-full h-full">
                <VenueMap
                  venues={mapVenues}
                  hoveredId={hoveredVenueId}
                  onHoverVenue={setHoveredVenueId}
                  areaLabel={selectedMapCityLabel}
                />
              </div>
            </div>

            {/* Floating close button — top left, below toolbar */}
            <div className="absolute top-3 left-1/2 -translate-x-1/2 z-30">
              <button
                onClick={() => switchView("list")}
                aria-label={locale === "uz" ? "Xaritani yopish" : "Закрыть карту"}
                className="flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-white text-navy text-body-sm font-bold font-outfit shadow-float border border-line active:scale-95 transition-all"
              >
                <LayoutGrid size={ICON.sm} aria-hidden="true" />
                {copy.list}
              </button>
            </div>

            {selectedMapVenue && (
              <div
                className={`absolute bottom-3 left-3 right-3 z-30 transition-opacity duration-200 ${
                  mobileDrawerOpen ? "pointer-events-none opacity-0" : "opacity-100"
                }`}
                style={{ paddingBottom: "env(safe-area-inset-bottom, 0px)" }}
              >
                <div
                  data-venue-id={selectedMapVenue.id}
                  className="relative rounded-[22px] bg-white p-1 shadow-[0_18px_52px_rgba(6,45,96,0.24)] ring-1 ring-navy/10"
                >
                  <button
                    type="button"
                    onClick={() => {
                      setHoveredVenueId(null);
                      setMobileDrawerOpen(false);
                    }}
                    aria-label={locale === "uz" ? "Tanlangan joyni yopish" : "Закрыть выбранную площадку"}
                    className="absolute right-2 top-2 z-10 flex h-8 w-8 items-center justify-center rounded-full border border-line-dark bg-white/95 text-txt-muted shadow-sm backdrop-blur hover:border-navy hover:text-navy active:scale-95 transition-all"
                  >
                    <X size={15} aria-hidden="true" />
                  </button>
                  <VenueMapCard
                    venue={selectedMapVenue}
                    isActive
                    onHover={setHoveredVenueId}
                  />
                </div>
              </div>
            )}

            <div
              className="absolute left-0 right-0 z-20 bg-white rounded-t-2xl shadow-[0_-4px_24px_rgba(6,45,96,0.12)] overflow-hidden transition-[bottom,max-height] duration-300 ease-out"
              style={{
                bottom: mobileListDrawerBottom,
                maxHeight: mobileDrawerOpen ? "min(58dvh, 520px)" : mobileDrawerCollapsedHeight,
              }}
            >
              {/* Drag handle + header */}
              <button
                onClick={() => setMobileDrawerOpen(!mobileDrawerOpen)}
                className="w-full flex flex-col items-center gap-1 pt-2 pb-2 px-5 border-none bg-transparent cursor-pointer active:bg-surface-light transition-colors"
              >
                {/* Grab bar */}
                <div className="w-10 h-[3px] rounded-full bg-line-muted" />
                <div className="flex items-center gap-2 w-full">
                  <div className="w-1.5 h-1.5 rounded-full bg-success animate-pulse" />
                  <span className="text-body-sm font-bold text-txt-primary font-outfit">
                    {mapVenues.length} {copy.venues}
                  </span>
                  <span className="text-caption text-txt-placeholder font-jakarta">
                    {copy.onMapCount}
                  </span>
                  <ChevronUp
                    size={14}
                    className={`text-txt-placeholder ml-auto transition-transform duration-300 ${mobileDrawerOpen ? "rotate-180" : ""}`}
                  />
                </div>
              </button>

              <div className="border-t border-line-light px-3 pb-2">
                {mapCitySelector}
              </div>

              {/* Cards list */}
              <div
                ref={mobileDrawerListRef}
                className="overflow-y-auto overscroll-contain px-2.5 pb-2 space-y-0.5"
                style={{
                  maxHeight: "calc(min(58dvh, 520px) - 104px)",
                  paddingBottom: "env(safe-area-inset-bottom, 8px)",
                }}
              >
                {mapVenues.map((v) => (
                  <div key={v.id} data-venue-id={v.id}>
                    <VenueMapCard
                      venue={v}
                      isActive={hoveredVenueId === v.id}
                      onHover={setHoveredVenueId}
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </>
      )}

      {view === "split" && (
        /* ═══ SPLIT VIEW — Desktop default (60/40) ═══ */
        <div className={`hidden lg:flex h-[calc(100vh-96px)] bg-white transition-opacity duration-300 ease-out ${viewTransition === "fade-in" ? "animate-fadeIn" : ""}`}>
          {/* Left — cards (60%) */}
          <div ref={cardListRef} className="w-[60%] min-w-0 overflow-y-auto overscroll-contain bg-white">
            <div ref={listTopRef} />

            {listVenues.length > 0 ? (
              <>
                <div className="grid grid-cols-2 xl:grid-cols-3 gap-5 px-5 pb-8 pt-5">
                  {paginatedMapVenues.map((v, i) => (
                    <div
                      key={v.id}
                      data-venue-id={v.id}
                      onMouseEnter={() => setHoveredVenueId(v.id)}
                      onMouseLeave={() => setHoveredVenueId(null)}
                    >
                      <VenueCard venue={v} delay={i * 40} />
                    </div>
                  ))}
                </div>

                {totalMapPages > 1 && (
                  <div className="flex justify-center pb-8 pt-2">
                    <Pagination
                      currentPage={currentPage}
                      totalPages={totalMapPages}
                      onPageChange={goToPage}
                    />
                  </div>
                )}
              </>
            ) : (
              <div className="text-center py-16 px-5">
                <div className="w-14 h-14 rounded-2xl bg-surface-light mx-auto mb-4 flex items-center justify-center">
                  <SearchX size={ICON.xl} className="text-txt-placeholder" strokeWidth={1.5} />
                </div>
                <h3 className="text-h3 text-txt-secondary font-outfit">
                  {searchInMapArea && mapBounds && mapVenues.length > 0
                    ? (locale === "uz" ? "Bu mintaqada joy yo'q" : "В этой области нет площадок")
                    : favoritesOnly ? copy.noFavoritesTitle : copy.noResultsTitle}
                </h3>
                <p className="text-body-sm text-txt-placeholder mt-[5px]">
                  {searchInMapArea && mapBounds && mapVenues.length > 0
                    ? (locale === "uz" ? "Xaritani siljiting yoki qidiruvni o'chiring" : "Передвиньте карту или отключите поиск")
                    : favoritesOnly ? copy.noFavoritesText : copy.noResultsText}
                </p>
              </div>
            )}
          </div>

          {/* Right — sticky map */}
          <div className="w-[40%] shrink-0 border-l border-line relative">
            {/* "Search as map moves" toggle — floating top-left */}
            <button
              onClick={() => setSearchInMapArea((v) => !v)}
              className={`absolute top-3 left-3 z-10 inline-flex items-center gap-2 px-3.5 py-2 rounded-full text-caption font-bold font-jakarta shadow-float transition-colors ${
                searchInMapArea
                  ? "bg-navy text-white"
                  : "bg-white text-navy ring-1 ring-line-dark"
              }`}
              aria-pressed={searchInMapArea}
            >
              <span
                className={`relative inline-flex h-3.5 w-6 items-center rounded-full transition-colors ${
                  searchInMapArea ? "bg-gold" : "bg-line-muted"
                }`}
              >
                <span
                  className={`inline-block h-3 w-3 rounded-full bg-white shadow-sm transition-transform ${
                    searchInMapArea ? "translate-x-2.5" : "translate-x-0.5"
                  }`}
                />
              </span>
              {locale === "uz" ? "Xaritada qidirish" : "Поиск по карте"}
            </button>

            <VenueMap
              venues={mapVenues}
              hoveredId={hoveredVenueId}
              onHoverVenue={setHoveredVenueId}
              areaLabel={selectedMapCityLabel}
              onBoundsChange={setMapBounds}
            />
          </div>
        </div>
      )}
    </>
  );
}
