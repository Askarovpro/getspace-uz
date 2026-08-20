"use client";

import { useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import {
  Search,
  Plus,
  MapPin,
  Users,
  Pencil,
  X,
  Globe,
  Megaphone,
  Images,
  Upload,
  LoaderCircle,
  LayoutGrid,
  List,
  ExternalLink,
  Copy,
  ArrowUpDown,
  ChevronDown,
  Eye,
  EyeOff,
} from "lucide-react";
import { STYLE_OPTIONS, formatPrice } from "@/lib/data/venues";
import { getManagedThumbnailUrl } from "@/lib/upload-urls";
import type { Venue, VenueCategoryOption } from "@/lib/types";

const VenueLocationPicker = dynamic(
  () => import("@/components/admin/VenueLocationPicker"),
  {
    ssr: false,
    loading: () => (
      <div className="h-[260px] sm:h-[320px] rounded-2xl border border-line-dark bg-surface-map flex items-center justify-center text-caption text-txt-placeholder font-jakarta">
        Xarita yuklanmoqda...
      </div>
    ),
  }
);

type AdminVenue = Venue & {
  active: boolean;
  createdAt?: string;
  updatedAt?: string;
};
type ModalMode = "create" | "edit" | null;

interface VenueFormState {
  nameUz: string;
  nameRu: string;
  studioUz: string;
  studioRu: string;
  addressUz: string;
  addressRu: string;
  latitude: string;
  longitude: string;
  metro: string;
  price: string;
  capacity: string;
  area: string;
  height: string;
  descriptionUz: string;
  descriptionRu: string;
  categoryId: string;
  imageUrl: string;
  galleryUrls: string;
  events: string[];
  styles: string[];
  amenities: string[];
  active: boolean;
  online: boolean;
  promoted: boolean;
  salesPartnerName: string;
  salesManagerName: string;
  salesManagerPhone: string;
  salesManagerTelegram: string;
  salesPartnerPrice: string;
  salesPriceHalfDay: string;
  salesPriceDay: string;
  salesMinBooking: string;
  salesCommissionPercent: string;
  salesCommissionType: string;
  salesPaymentTerms: string;
  salesContractStatus: string;
  salesIncludedServices: string;
  salesExtraServices: string;
  salesDecisionMakerRole: string;
  salesNotes: string;
  salesLastContactAt: string;
  salesNextFollowUpAt: string;
}

const EMPTY_FORM: VenueFormState = {
  nameUz: "",
  nameRu: "",
  studioUz: "",
  studioRu: "",
  addressUz: "",
  addressRu: "",
  latitude: "",
  longitude: "",
  metro: "",
  price: "",
  capacity: "",
  area: "",
  height: "",
  descriptionUz: "",
  descriptionRu: "",
  categoryId: "",
  imageUrl: "",
  galleryUrls: "",
  events: [],
  styles: [],
  amenities: [],
  active: true,
  online: false,
  promoted: false,
  salesPartnerName: "",
  salesManagerName: "",
  salesManagerPhone: "",
  salesManagerTelegram: "",
  salesPartnerPrice: "",
  salesPriceHalfDay: "",
  salesPriceDay: "",
  salesMinBooking: "",
  salesCommissionPercent: "",
  salesCommissionType: "",
  salesPaymentTerms: "",
  salesContractStatus: "",
  salesIncludedServices: "",
  salesExtraServices: "",
  salesDecisionMakerRole: "",
  salesNotes: "",
  salesLastContactAt: "",
  salesNextFollowUpAt: "",
};

type ViewMode = "grid" | "table";
type StatusFilter = "all" | "active" | "hidden";
type SortKey = "newest" | "oldest" | "name" | "price" | "capacity";

const STATUS_FILTERS: { value: StatusFilter; label: string }[] = [
  { value: "all", label: "Barchasi" },
  { value: "active", label: "Faol" },
  { value: "hidden", label: "Yashirin" },
];

const SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: "newest", label: "Yangi qo‘shilganlar" },
  { value: "oldest", label: "Eski qo‘shilganlar" },
  { value: "name", label: "Nomi bo‘yicha" },
  { value: "price", label: "Narxi bo‘yicha" },
  { value: "capacity", label: "Sig‘imi bo‘yicha" },
];

function getDefaultCategoryId(categories: VenueCategoryOption[]) {
  return categories.find((category) => category.active)?.id ?? categories[0]?.id ?? "";
}

function getCategoryLabel(venue: AdminVenue) {
  return venue.typeLabel ?? venue.category?.name ?? venue.type;
}

function getSalesContactLabel(venue: AdminVenue) {
  return venue.salesInfo?.managerName || venue.salesInfo?.partnerName || "Kiritilmagan";
}

function getSalesContactMeta(venue: AdminVenue) {
  return venue.salesInfo?.managerPhone || venue.salesInfo?.managerTelegram || "Kontakt yo'q";
}

function getSalesCommissionPercent(venue: AdminVenue) {
  const storedPercent = venue.salesInfo?.commissionPercent;
  if (typeof storedPercent === "number" && Number.isFinite(storedPercent)) {
    return storedPercent;
  }

  const partnerPrice = venue.salesInfo?.partnerPrice;
  if (
    typeof partnerPrice === "number" &&
    Number.isFinite(partnerPrice) &&
    venue.price > 0
  ) {
    return Math.max(0, ((venue.price - partnerPrice) / venue.price) * 100);
  }

  return null;
}

function getSalesCommissionLabel(venue: AdminVenue) {
  const percent = getSalesCommissionPercent(venue);
  if (percent === null) return "Foiz yo‘q";

  return `${percent.toFixed(percent % 1 === 0 ? 0 : 1)}%`;
}

function getCreatedTime(venue: AdminVenue) {
  const time = venue.createdAt ? new Date(venue.createdAt).getTime() : 0;
  return Number.isFinite(time) ? time : 0;
}

function VenuePreviewImage({
  imageUrl,
  alt,
  className,
  fallbackClassName,
  fallbackStyle,
}: {
  imageUrl?: string | null;
  alt: string;
  className: string;
  fallbackClassName: string;
  fallbackStyle: React.CSSProperties;
}) {
  const thumbnailUrl = imageUrl ? getManagedThumbnailUrl(imageUrl) : null;
  const [currentSrc, setCurrentSrc] = useState<string | null>(
    thumbnailUrl ?? imageUrl ?? null
  );
  const [triedOriginal, setTriedOriginal] = useState(false);

  useEffect(() => {
    setCurrentSrc(thumbnailUrl ?? imageUrl ?? null);
    setTriedOriginal(false);
  }, [imageUrl, thumbnailUrl]);

  if (!currentSrc) {
    return <div className={fallbackClassName} style={fallbackStyle} />;
  }

  return (
    <img
      src={currentSrc}
      alt={alt}
      className={className}
      loading="lazy"
      onError={() => {
        if (!triedOriginal && imageUrl && currentSrc !== imageUrl) {
          setCurrentSrc(imageUrl);
          setTriedOriginal(true);
          return;
        }

        setCurrentSrc(null);
      }}
    />
  );
}

function getTranslationDraft(
  value:
    | {
        uz?: string;
        ru?: string;
      }
    | null
    | undefined,
  fallback: string
) {
  return {
    uz: value?.uz ?? fallback,
    ru: value?.ru ?? value?.uz ?? fallback,
  };
}

function toFormState(venue: AdminVenue): VenueFormState {
  const name = getTranslationDraft(venue.nameI18n, venue.name);
  const studio = getTranslationDraft(venue.studioI18n, venue.studio);
  const address = getTranslationDraft(venue.addressI18n, venue.address);
  const description = getTranslationDraft(venue.descriptionI18n, venue.description);

  return {
    nameUz: name.uz,
    nameRu: name.ru,
    studioUz: studio.uz,
    studioRu: studio.ru,
    addressUz: address.uz,
    addressRu: address.ru,
    latitude: venue.lat === null ? "" : String(venue.lat),
    longitude: venue.lng === null ? "" : String(venue.lng),
    metro: venue.metro === null ? "" : String(venue.metro),
    price: String(venue.price),
    capacity: String(venue.capacity),
    area: String(venue.area),
    height: String(venue.height),
    descriptionUz: description.uz,
    descriptionRu: description.ru,
    categoryId: venue.categoryId ?? "",
    imageUrl: venue.imageUrl,
    galleryUrls: venue.galleryUrls.join("\n"),
    events: venue.events,
    styles: venue.styles,
    amenities: venue.amenities,
    active: venue.active,
    online: venue.online,
    promoted: venue.promoted ?? false,
    salesPartnerName: venue.salesInfo?.partnerName ?? "",
    salesManagerName: venue.salesInfo?.managerName ?? "",
    salesManagerPhone: venue.salesInfo?.managerPhone ?? "",
    salesManagerTelegram: venue.salesInfo?.managerTelegram ?? "",
    salesPartnerPrice:
      venue.salesInfo?.partnerPrice === null || venue.salesInfo?.partnerPrice === undefined
        ? ""
        : String(venue.salesInfo.partnerPrice),
    salesPriceHalfDay:
      venue.salesInfo?.priceHalfDay === null || venue.salesInfo?.priceHalfDay === undefined
        ? ""
        : String(venue.salesInfo.priceHalfDay),
    salesPriceDay:
      venue.salesInfo?.priceDay === null || venue.salesInfo?.priceDay === undefined
        ? ""
        : String(venue.salesInfo.priceDay),
    salesMinBooking: venue.salesInfo?.minBooking ?? "",
    salesCommissionPercent:
      venue.salesInfo?.commissionPercent === null || venue.salesInfo?.commissionPercent === undefined
        ? ""
        : String(venue.salesInfo.commissionPercent),
    salesCommissionType: venue.salesInfo?.commissionType ?? "",
    salesPaymentTerms: venue.salesInfo?.paymentTerms ?? "",
    salesContractStatus: venue.salesInfo?.contractStatus ?? "",
    salesIncludedServices: venue.salesInfo?.includedServices ?? "",
    salesExtraServices: venue.salesInfo?.extraServices ?? "",
    salesDecisionMakerRole: venue.salesInfo?.decisionMakerRole ?? "",
    salesNotes: venue.salesInfo?.salesNotes ?? "",
    salesLastContactAt: venue.salesInfo?.lastContactAt ?? "",
    salesNextFollowUpAt: venue.salesInfo?.nextFollowUpAt ?? "",
  };
}

function parseLines(value: string) {
  return [...new Set(value.split("\n").map((item) => item.trim()).filter(Boolean))];
}

function mergeOrderedOptions(baseOptions: string[], extraValues: string[]) {
  const seen = new Set<string>();

  return [...baseOptions, ...extraValues].filter((value) => {
    const normalized = value.trim();

    if (!normalized || seen.has(normalized)) {
      return false;
    }

    seen.add(normalized);
    return true;
  });
}

function parseOptionalNumber(value: string) {
  const normalized = value.trim().replace(/\s+/g, "").replace(",", ".");
  if (normalized.length === 0) {
    return null;
  }

  return Number(normalized);
}

function parseRequiredNonNegativeInteger(value: string) {
  const parsed = parseOptionalNumber(value);
  return parsed !== null && Number.isInteger(parsed) && parsed >= 0 ? parsed : null;
}

function parseRequiredPositiveNumber(value: string) {
  const parsed = parseOptionalNumber(value);
  return parsed !== null && Number.isFinite(parsed) && parsed > 0 ? parsed : null;
}

function parseOptionalNonNegativeNumber(value: string) {
  const parsed = parseOptionalNumber(value);
  return parsed === null || (Number.isFinite(parsed) && parsed >= 0) ? parsed : null;
}

function getGalleryImageLabel(url: string) {
  return url.split("/").filter(Boolean).at(-1) ?? url;
}

function VenueVisibilityToggle({
  active,
  onToggle,
  compact = false,
  iconOnly = false,
}: {
  active: boolean;
  onToggle: () => void;
  compact?: boolean;
  iconOnly?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={active}
      aria-label={active ? "Joyni yashirish" : "Joyni ko‘rsatish"}
      title={active ? "Saytda ko‘rinadi. Bosib yashirasiz." : "Saytda yashirin. Bosib ko‘rsatasiz."}
      className={`inline-flex items-center rounded-full border border-transparent transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy/30 touch-manipulation ${
        compact
          ? active
            ? "bg-white/95 text-success shadow-[0_8px_24px_rgba(6,45,96,0.18)]"
            : "bg-white/95 text-txt-muted shadow-[0_8px_24px_rgba(6,45,96,0.18)]"
          : active
            ? "bg-success-bg text-success hover:bg-success/15"
            : "bg-[#F5F6F8] text-txt-muted hover:bg-[#ECEEF2]"
      } ${iconOnly ? "h-8 w-8 justify-center p-0" : compact ? "gap-2 px-2.5 py-2" : "gap-2 px-2.5 py-1.5"}`}
    >
      {active ? (
        <Eye size={compact ? 14 : 13} strokeWidth={2} />
      ) : (
        <EyeOff size={compact ? 14 : 13} strokeWidth={2} />
      )}
      {!iconOnly && (
        <span
          className={`relative block rounded-full transition-colors ${
            active ? "bg-success" : "bg-line-muted"
          } ${compact ? "h-5 w-9" : "h-[18px] w-8"}`}
        >
          <span
            className={`absolute top-1/2 -translate-y-1/2 rounded-full bg-white shadow-sm transition-[left] duration-200 ${
              compact
                ? active ? "left-[18px]" : "left-0.5"
                : active ? "left-4" : "left-0.5"
            } ${compact ? "h-4 w-4" : "h-[14px] w-[14px]"}`}
          />
        </span>
      )}
    </button>
  );
}

function VenueStatusToggleCard({
  label,
  description,
  active,
  onToggle,
  tone,
}: {
  label: string;
  description: string;
  active: boolean;
  onToggle: () => void;
  tone: string;
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={active}
      className={`flex w-full items-center justify-between gap-4 rounded-2xl border px-4 py-4 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy/30 touch-manipulation ${
        active ? tone : "border-line-dark bg-white text-txt-muted hover:border-navy/30 hover:bg-surface-light/50"
      }`}
    >
      <div className="min-w-0 flex-1">
        <div className="text-body-sm font-semibold font-jakarta">{label}</div>
        <div className={`mt-1 text-caption leading-5 font-jakarta ${active ? "opacity-90" : "text-txt-placeholder"}`}>
          {description}
        </div>
      </div>
      <span
        className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${
          active ? "bg-current/20" : "bg-line-muted"
        }`}
      >
        <span
          className={`absolute top-1/2 h-5 w-5 rounded-full bg-white shadow-sm transition-transform ${
            active ? "translate-x-5 -translate-y-1/2" : "translate-x-0.5 -translate-y-1/2"
          }`}
        />
      </span>
    </button>
  );
}

export default function VenuesPage() {
  const [venues, setVenues] = useState<AdminVenue[]>([]);
  const [amenityOptions, setAmenityOptions] = useState<string[]>([]);
  const [eventOptions, setEventOptions] = useState<string[]>([]);
  const [categoryOptions, setCategoryOptions] = useState<VenueCategoryOption[]>([]);
  const [canViewVenueSalesInfo, setCanViewVenueSalesInfo] = useState(false);
  const [search, setSearch] = useState("");
  const [viewMode, setViewMode] = useState<ViewMode>("table");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [typeFilter, setTypeFilter] = useState<string | "all">("all");
  const [sortKey, setSortKey] = useState<SortKey>("newest");
  const [sortAsc, setSortAsc] = useState(false);
  const [modalMode, setModalMode] = useState<ModalMode>(null);
  const [modalTab, setModalTab] = useState(0);
  const [autoOpened, setAutoOpened] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<VenueFormState>(EMPTY_FORM);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [duplicatingId, setDuplicatingId] = useState<number | null>(null);
  const [isUploadingCover, setIsUploadingCover] = useState(false);
  const [isUploadingGallery, setIsUploadingGallery] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showValidationSummary, setShowValidationSummary] = useState(false);

  useEffect(() => {
    let isCancelled = false;

    const loadVenues = async () => {
      try {
        const response = await fetch("/api/admin/venues", {
          method: "GET",
          cache: "no-store",
        });
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error ?? "Joylarni yuklab bo‘lmadi.");
        }

        if (isCancelled) return;

        const loadedVenues = data.venues ?? [];
        const amenityOptionSet = new Set<string>([
          ...(data.amenityOptions ?? []),
          ...loadedVenues.flatMap((venue: AdminVenue) => venue.amenities),
        ]);
        const eventOptionSet = new Set<string>([
          ...(data.eventOptions ?? []),
          ...loadedVenues.flatMap((venue: AdminVenue) => venue.events),
        ]);
        const loadedCategories = data.categoryOptions ?? [];

        setVenues(loadedVenues);
        setCategoryOptions(loadedCategories);
        setCanViewVenueSalesInfo(Boolean(data.permissions?.canViewVenueSalesInfo));
        setAmenityOptions([...amenityOptionSet].sort((a, b) => a.localeCompare(b, "uz")));
        setEventOptions([...eventOptionSet].sort((a, b) => a.localeCompare(b, "uz")));
        setError(null);
      } catch (loadError) {
        if (isCancelled) return;
        setError(
          loadError instanceof Error
            ? loadError.message
            : "Joylarni yuklab bo‘lmadi."
        );
      } finally {
        if (!isCancelled) {
          setIsLoading(false);
        }
      }
    };

    void loadVenues();

    return () => {
      isCancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!autoOpened && !isLoading) {
      const params = new URLSearchParams(window.location.search);
      if (params.get("action") === "create") {
        setAutoOpened(true);
        openCreateModal();
      }
    }
  }, [isLoading, autoOpened]);

  const filtered = useMemo(() => {
    let result = venues;

    if (statusFilter !== "all") {
      result = result.filter((v) => statusFilter === "active" ? v.active : !v.active);
    }
    if (typeFilter !== "all") {
      result = result.filter((v) => v.categoryId === typeFilter);
    }

    const query = search.trim().toLowerCase();
    if (query) {
      result = result.filter(
        (v) =>
          v.name.toLowerCase().includes(query) ||
          v.studio.toLowerCase().includes(query) ||
          v.address.toLowerCase().includes(query)
      );
    }

    result = [...result].sort((a, b) => {
      let cmp = 0;
      if (sortKey === "newest") return getCreatedTime(b) - getCreatedTime(a);
      if (sortKey === "oldest") return getCreatedTime(a) - getCreatedTime(b);
      else if (sortKey === "name") cmp = a.name.localeCompare(b.name, "uz");
      else if (sortKey === "price") cmp = a.price - b.price;
      else if (sortKey === "capacity") cmp = a.capacity - b.capacity;
      return sortAsc ? cmp : -cmp;
    });

    return result;
  }, [search, venues, statusFilter, typeFilter, sortKey, sortAsc]);

  const stats = useMemo(() => ({
    total: venues.length,
    active: venues.filter((v) => v.active).length,
    hidden: venues.filter((v) => !v.active).length,
    promoted: venues.filter((v) => v.promoted).length,
  }), [venues]);
  const sortHasDirection = sortKey !== "newest" && sortKey !== "oldest";

  const allAmenityOptions = useMemo(() => {
    const optionSet = new Set<string>([
      ...amenityOptions,
      ...venues.flatMap((venue) => venue.amenities),
      ...form.amenities,
    ]);

    return [...optionSet].sort((a, b) => a.localeCompare(b, "uz"));
  }, [amenityOptions, form.amenities, venues]);

  const allEventOptions = useMemo(() => {
    const optionSet = new Set<string>([
      ...eventOptions,
      ...venues.flatMap((venue) => venue.events),
      ...form.events,
    ]);

    return [...optionSet].sort((a, b) => a.localeCompare(b, "uz"));
  }, [eventOptions, form.events, venues]);

  const allStyleOptions = useMemo(
    () => mergeOrderedOptions(STYLE_OPTIONS, [...venues.flatMap((venue) => venue.styles), ...form.styles]),
    [form.styles, venues]
  );

  const isModalOpen = modalMode !== null;
  const modalTitle = modalMode === "create" ? "Joy qo‘shish" : "Joyni tahrirlash";
  const parsedGalleryUrls = parseLines(form.galleryUrls);
  const parsedLatitude = parseOptionalNumber(form.latitude);
  const parsedLongitude = parseOptionalNumber(form.longitude);
  const parsedMetro = parseOptionalNumber(form.metro);
  const parsedPrice = parseRequiredNonNegativeInteger(form.price);
  const parsedCapacity = parseRequiredNonNegativeInteger(form.capacity);
  const parsedArea = parseRequiredNonNegativeInteger(form.area);
  const parsedHeight = parseRequiredPositiveNumber(form.height);
  const coordinateFieldsArePaired =
    (form.latitude.trim().length === 0 && form.longitude.trim().length === 0) ||
    (form.latitude.trim().length > 0 && form.longitude.trim().length > 0);
  const hasValidCoordinates =
    coordinateFieldsArePaired &&
    (parsedLatitude === null ||
      (Number.isFinite(parsedLatitude) &&
        parsedLatitude >= -90 &&
        parsedLatitude <= 90)) &&
    (parsedLongitude === null ||
      (Number.isFinite(parsedLongitude) &&
        parsedLongitude >= -180 &&
        parsedLongitude <= 180));
  const hasValidMetro =
    parsedMetro === null ||
    (Number.isInteger(parsedMetro) && parsedMetro >= 0);
  const parsedSalesPartnerPrice = parseOptionalNonNegativeNumber(form.salesPartnerPrice);
  const parsedSalesCommissionPercent = parseOptionalNonNegativeNumber(form.salesCommissionPercent);
  const calculatedCommissionPercent =
    parsedSalesPartnerPrice !== null && Number(form.price) > 0
      ? Math.max(0, ((Number(form.price) - parsedSalesPartnerPrice) / Number(form.price)) * 100)
      : null;

  const validationErrors: string[] = [];
  if (!form.categoryId.trim()) validationErrors.push("Kategoriya");
  if (!form.nameUz.trim()) validationErrors.push("Nomi (UZ)");
  if (!form.addressUz.trim()) validationErrors.push("Manzil (UZ)");
  if (!form.descriptionUz.trim()) validationErrors.push("Tavsif (UZ)");
  if (parsedPrice === null) validationErrors.push("Narx");
  if (parsedCapacity === null) validationErrors.push("Sig'im");
  if (parsedArea === null) validationErrors.push("Maydon");
  if (parsedHeight === null) validationErrors.push("Balandlik");
  if (!hasValidCoordinates) validationErrors.push("Koordinatalar");
  if (!hasValidMetro) validationErrors.push("Metro");
  const isFormValid = validationErrors.length === 0;
  const tabHasErrors = [
    !form.categoryId.trim() ||
      !form.nameUz.trim() ||
      !form.addressUz.trim() ||
      !form.descriptionUz.trim(),
    !hasValidCoordinates || !hasValidMetro,
    parsedPrice === null ||
      parsedCapacity === null ||
      parsedArea === null ||
      parsedHeight === null,
    false,
    false,
    false,
  ];
  const firstInvalidTab = tabHasErrors.findIndex(Boolean);

  const closeModal = () => {
    setModalMode(null);
    setEditingId(null);
    setForm(EMPTY_FORM);
    setShowValidationSummary(false);
  };

  // Escape key to close modal
  useEffect(() => {
    if (!isModalOpen) return;
    const handler = (e: KeyboardEvent) => { if (e.key === "Escape") closeModal(); };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [isModalOpen]);

  // "N" key to open create modal
  useEffect(() => {
    if (isModalOpen || isLoading) return;
    const handler = (e: KeyboardEvent) => {
      if (
        e.key === "n" &&
        !e.metaKey && !e.ctrlKey && !e.altKey &&
        !(e.target instanceof HTMLInputElement) &&
        !(e.target instanceof HTMLTextAreaElement) &&
        !(e.target instanceof HTMLSelectElement)
      ) {
        openCreateModal();
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isModalOpen, isLoading]);

  const openCreateModal = () => {
    setModalMode("create");
    setEditingId(null);
    setForm({
      ...EMPTY_FORM,
      categoryId: getDefaultCategoryId(categoryOptions),
    });
    setModalTab(0);
    setError(null);
    setShowValidationSummary(false);
  };

  const openEditModal = (venue: AdminVenue) => {
    setModalMode("edit");
    setEditingId(venue.id);
    setForm(toFormState(venue));
    setModalTab(0);
    setError(null);
    setShowValidationSummary(false);
  };

  const setField = <K extends keyof VenueFormState>(key: K, value: VenueFormState[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const removeGalleryUrl = (url: string) => {
    setForm((prev) => ({
      ...prev,
      galleryUrls: parseLines(prev.galleryUrls)
        .filter((entry) => entry !== url)
        .join("\n"),
    }));
  };

  const toggleAmenity = (amenity: string) => {
    setForm((prev) => ({
      ...prev,
      amenities: prev.amenities.includes(amenity)
        ? prev.amenities.filter((entry) => entry !== amenity)
        : [...prev.amenities, amenity],
    }));
  };

  const toggleMultiValueField = (field: "events" | "styles", value: string) => {
    setForm((prev) => ({
      ...prev,
      [field]: prev[field].includes(value)
        ? prev[field].filter((entry) => entry !== value)
        : [...prev[field], value],
    }));
  };

  const uploadImages = async (
    files: FileList | null,
    target: "cover" | "gallery"
  ) => {
    if (!files || files.length === 0) return;

    if (target === "cover") {
      setIsUploadingCover(true);
    } else {
      setIsUploadingGallery(true);
    }

    try {
      const formData = new FormData();
      formData.append("purpose", target);

      Array.from(files).forEach((file) => {
        formData.append("files", file);
      });

      const response = await fetch("/api/admin/uploads/images", {
        method: "POST",
        body: formData,
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error ?? "Rasmlarni yuklab bo‘lmadi.");
      }

      const uploadedUrls: string[] = (data.images ?? []).map(
        (image: { url: string }) => image.url
      );

      if (target === "cover") {
        const [firstUrl] = uploadedUrls;
        if (firstUrl) {
          setField("imageUrl", firstUrl);
        }
      } else if (uploadedUrls.length > 0) {
        setForm((prev) => ({
          ...prev,
          galleryUrls: [...new Set([...parseLines(prev.galleryUrls), ...uploadedUrls])].join(
            "\n"
          ),
        }));
      }

      setError(null);
    } catch (uploadError) {
      setError(
        uploadError instanceof Error
          ? uploadError.message
          : "Rasmlarni yuklab bo‘lmadi."
      );
    } finally {
      if (target === "cover") {
        setIsUploadingCover(false);
      } else {
        setIsUploadingGallery(false);
      }
    }
  };

  const handleToggleActive = async (venue: AdminVenue) => {
    try {
      const response = await fetch(`/api/admin/venues/${venue.id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ active: !venue.active }),
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error ?? "Joyni yangilab bo‘lmadi.");
      }

      setVenues((prev) =>
        prev.map((entry) => (entry.id === venue.id ? data.venue : entry))
      );
      setError(null);
    } catch (updateError) {
      setError(
        updateError instanceof Error
          ? updateError.message
          : "Joyni yangilab bo‘lmadi."
      );
    }
  };

  const handleDuplicate = async (venue: AdminVenue) => {
    setDuplicatingId(venue.id);

    try {
      const response = await fetch(`/api/admin/venues/${venue.id}/duplicate`, {
        method: "POST",
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error ?? "Joyni nusxalab bo‘lmadi.");
      }

      setVenues((prev) => [data.venue, ...prev]);
      setError(null);
      openEditModal(data.venue);
    } catch (duplicateError) {
      setError(
        duplicateError instanceof Error
          ? duplicateError.message
          : "Joyni nusxalab bo‘lmadi."
      );
    } finally {
      setDuplicatingId(null);
    }
  };

  const handleSave = async () => {
    if (!isFormValid) {
      setError(null);
      setShowValidationSummary(true);
      if (firstInvalidTab >= 0) {
        setModalTab(firstInvalidTab);
      }
      return;
    }

    setIsSaving(true);
    setError(null);
    setShowValidationSummary(false);
    const name = form.nameUz.trim();
    const studio = form.studioUz.trim() || name;
    const address = form.addressUz.trim();

    const payload = {
      name,
      nameI18n: {
        uz: name,
        ru: name,
      },
      studio,
      studioI18n: {
        uz: studio,
        ru: studio,
      },
      address,
      addressI18n: {
        uz: address,
        ru: address,
      },
      categoryId: form.categoryId,
      lat: parsedLatitude,
      lng: parsedLongitude,
      metro: parsedMetro,
      price: parsedPrice ?? 0,
      capacity: parsedCapacity ?? 0,
      area: parsedArea ?? 0,
      height: parsedHeight ?? 1,
      description: form.descriptionUz.trim(),
      descriptionI18n: {
        uz: form.descriptionUz.trim(),
        ru: form.descriptionRu.trim() || form.descriptionUz.trim(),
      },
      imageUrl: form.imageUrl.trim(),
      galleryUrls: parsedGalleryUrls,
      events: form.events,
      styles: form.styles,
      amenities: form.amenities,
      active: form.active,
      online: form.online,
      promoted: form.promoted,
      ...(canViewVenueSalesInfo
        ? {
            salesInfo: {
              partnerName: form.salesPartnerName,
              managerName: form.salesManagerName,
              managerPhone: form.salesManagerPhone,
              managerTelegram: form.salesManagerTelegram,
              partnerPrice: parseOptionalNonNegativeNumber(form.salesPartnerPrice),
              priceHalfDay: parseOptionalNonNegativeNumber(form.salesPriceHalfDay),
              priceDay: parseOptionalNonNegativeNumber(form.salesPriceDay),
              minBooking: form.salesMinBooking,
              commissionPercent: parsedSalesCommissionPercent,
              commissionType: form.salesCommissionType,
              paymentTerms: form.salesPaymentTerms,
              contractStatus: form.salesContractStatus,
              includedServices: form.salesIncludedServices,
              extraServices: form.salesExtraServices,
              decisionMakerRole: form.salesDecisionMakerRole,
              salesNotes: form.salesNotes,
              lastContactAt: form.salesLastContactAt || null,
              nextFollowUpAt: form.salesNextFollowUpAt || null,
            },
          }
        : {}),
    };

    try {
      const response = await fetch(
        modalMode === "create"
          ? "/api/admin/venues"
          : `/api/admin/venues/${editingId}`,
        {
          method: modalMode === "create" ? "POST" : "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        }
      );
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error ?? "Joyni saqlab bo‘lmadi.");
      }

      setVenues((prev) => {
        if (modalMode === "create") {
          return [data.venue, ...prev];
        }

        return prev.map((venue) => (venue.id === data.venue.id ? data.venue : venue));
      });

      setAmenityOptions((prev) =>
        [...new Set([...prev, ...form.amenities])].sort((a, b) => a.localeCompare(b, "uz"))
      );
      setError(null);
      closeModal();
    } catch (saveError) {
      setError(
        saveError instanceof Error
          ? saveError.message
          : "Joyni saqlab bo‘lmadi."
      );
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      {error && (
        <div className="bg-danger/5 border border-danger/20 rounded-xl px-4 py-3 text-body-sm text-danger font-jakarta flex items-center gap-2" role="alert">
          <span className="w-1.5 h-1.5 rounded-full bg-danger shrink-0" />
          <span className="flex-1">{error}</span>
          <button onClick={() => setError(null)} className="shrink-0 p-1 rounded-lg hover:bg-danger/10 transition-colors border-none bg-transparent cursor-pointer text-danger">
            <X size={14} />
          </button>
        </div>
      )}

      {/* ═══ HEADER ═══ */}
      <div className="flex flex-col sm:flex-row sm:items-end gap-3">
        <div className="flex-1">
          <h2 className="m-0 text-h1 font-outfit text-txt-primary tracking-tight">Joylar</h2>
          <p className="m-0 text-body-sm text-txt-lighter font-jakarta mt-1">
            Barcha joylarni boshqaring · <span className="tabular-nums">{filtered.length}</span> ta ko’rsatilmoqda
          </p>
        </div>
        <button
          onClick={openCreateModal}
          title="Yangi joy qo’shish (N)"
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-navy text-white text-body-sm font-bold font-outfit border-none cursor-pointer hover:bg-navy-light transition-colors shrink-0"
        >
          <Plus size={16} />
          Joy qo’shish
          <kbd className="hidden sm:inline-flex items-center justify-center w-5 h-5 rounded bg-white/15 text-white/70 text-[10px] font-mono leading-none ml-0.5">N</kbd>
        </button>
      </div>

      {/* ═══ STATS BAR ═══ */}
      {!isLoading && (
        <div className="grid grid-cols-2 lg:grid-cols-4 bg-white rounded-2xl border border-line-dark shadow-card overflow-hidden">
          {[
            { label: "Jami joylar", value: stats.total, dot: "bg-navy", accent: "text-navy" },
            { label: "Faol", value: stats.active, dot: "bg-success", accent: "text-success" },
            { label: "Yashirin", value: stats.hidden, dot: "bg-txt-disabled", accent: "text-txt-muted" },
            { label: "Targ'ib", value: stats.promoted, dot: "bg-gold", accent: "text-gold" },
          ].map(({ label, value, dot, accent }, i) => (
            <div
              key={label}
              className={`px-4 sm:px-5 py-3.5 ${
                i % 2 === 1 ? "border-l border-line-grid lg:border-l" : "lg:border-l lg:border-line-grid"
              } ${i >= 2 ? "border-t border-line-grid lg:border-t-0" : ""} ${i === 0 ? "lg:border-l-0" : ""}`}
            >
              <div className="flex items-center gap-1.5 mb-1">
                <span className={`w-1.5 h-1.5 rounded-full ${dot}`} />
                <span className="text-stat-label font-jakarta uppercase text-txt-placeholder">{label}</span>
              </div>
              <div className={`text-price-md font-outfit tabular-nums ${accent}`}>{value}</div>
            </div>
          ))}
        </div>
      )}

      {/* ═══ TOOLBAR ═══ */}
      <div className="bg-white rounded-xl border border-line-dark px-3 sm:px-4 py-3 flex flex-col xl:flex-row xl:items-center gap-3">
        {/* Search */}
        <div className="relative w-full xl:max-w-sm xl:flex-1">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-txt-placeholder" />
          <input
            type="text"
            placeholder="Joy qidirish..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className="w-full h-9 pl-10 pr-4 rounded-lg border-[1.5px] border-line-dark bg-white text-body-sm font-jakarta text-txt-primary outline-none focus:border-navy transition-colors placeholder:text-txt-placeholder/50"
          />
        </div>

        {/* Filters */}
        <div className="grid grid-cols-1 sm:grid-cols-[auto_minmax(0,1fr)_minmax(0,1fr)_auto_auto] xl:flex xl:items-center gap-2">
          {/* Status filter */}
          <div className="flex gap-0.5 bg-[#F5F6F8] rounded-lg p-0.5 overflow-x-auto">
            {STATUS_FILTERS.map(({ value, label }) => {
              const count = value === "all" ? venues.length : value === "active" ? stats.active : stats.hidden;
              return (
                <button
                  key={value}
                  onClick={() => setStatusFilter(value)}
	                  className={`flex shrink-0 items-center gap-1 px-2.5 py-1 rounded-md text-micro font-semibold font-jakarta transition-colors border-none cursor-pointer ${
                    statusFilter === value
                      ? "bg-white text-txt-primary shadow-sm"
                      : "bg-transparent text-txt-placeholder hover:text-txt-muted"
                  }`}
                >
                  {label}
                  {!isLoading && (
                    <span className={`tabular-nums ${statusFilter === value ? "text-txt-muted" : "text-txt-faint"}`}>
                      {count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Type filter */}
          <div className="relative min-w-0">
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
	              className="h-9 w-full pl-3.5 pr-9 rounded-lg border border-line-dark bg-white text-micro font-semibold font-jakarta text-txt-muted outline-none focus:border-navy transition-colors appearance-none cursor-pointer"
            >
              <option value="all">Barcha kategoriyalar</option>
              {categoryOptions.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
            <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-txt-placeholder pointer-events-none" />
          </div>

          {/* Sort */}
          <div className="relative min-w-0">
	            <select
	              value={sortKey}
	              onChange={(e) => {
	                const nextSort = e.target.value as SortKey;
	                setSortKey(nextSort);
	                setSortAsc(nextSort === "oldest" ? true : nextSort === "newest" ? false : true);
	              }}
		              className="h-9 w-full pl-3.5 pr-9 rounded-lg border border-line-dark bg-white text-micro font-semibold font-jakarta text-txt-muted outline-none focus:border-navy transition-colors appearance-none cursor-pointer"
	            >
              {SORT_OPTIONS.map((s) => (
                <option key={s.value} value={s.value}>{s.label}</option>
              ))}
            </select>
            <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-txt-placeholder pointer-events-none" />
          </div>
          <button
            onClick={() => setSortAsc((prev) => !prev)}
            disabled={!sortHasDirection}
            className="w-9 h-9 rounded-lg border border-line-dark bg-white flex items-center justify-center text-txt-placeholder hover:text-navy hover:border-navy transition-colors cursor-pointer disabled:cursor-default disabled:opacity-40 disabled:hover:border-line-dark disabled:hover:text-txt-placeholder"
            title={
              sortHasDirection
                ? sortAsc ? "O’sish bo’yicha" : "Kamayish bo’yicha"
                : "Bu sort yo‘nalishi tanlov ichida berilgan"
            }
          >
            <ArrowUpDown size={14} className={sortAsc ? "" : "rotate-180"} />
          </button>

          {/* Divider */}
          <div className="w-px h-6 bg-line-dark hidden xl:block" />

          {/* View toggle */}
          <div className="flex gap-0.5 bg-[#F5F6F8] rounded-lg p-0.5">
            <button
              onClick={() => setViewMode("grid")}
              className={`w-8 h-7 rounded-md flex items-center justify-center transition-colors border-none cursor-pointer ${
                viewMode === "grid" ? "bg-white text-navy shadow-sm" : "bg-transparent text-txt-placeholder hover:text-txt-muted"
              }`}
              title="Katakcha"
            >
              <LayoutGrid size={14} />
            </button>
            <button
              onClick={() => setViewMode("table")}
              className={`w-8 h-7 rounded-md flex items-center justify-center transition-colors border-none cursor-pointer ${
                viewMode === "table" ? "bg-white text-navy shadow-sm" : "bg-transparent text-txt-placeholder hover:text-txt-muted"
              }`}
              title="Jadval"
            >
              <List size={14} />
            </button>
          </div>
        </div>
      </div>

      {isLoading && (
        <div className="bg-white rounded-xl border border-line-dark overflow-hidden">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="flex items-center gap-3 px-4 py-3 border-b border-line-grid last:border-0 animate-pulse">
              <div className="w-12 h-9 rounded-lg bg-surface-light shrink-0" />
              <div className="flex-1 min-w-0 space-y-1.5">
                <div className="h-3 bg-surface-light rounded w-1/3" />
                <div className="h-2.5 bg-surface-light rounded w-1/2" />
              </div>
              <div className="hidden md:block h-3 bg-surface-light rounded w-16" />
              <div className="hidden md:block h-3 bg-surface-light rounded w-12" />
              <div className="h-6 bg-surface-light rounded-full w-20" />
              <div className="flex gap-1.5">
                <div className="w-8 h-8 rounded-lg bg-surface-light" />
                <div className="w-20 h-8 rounded-lg bg-surface-light" />
              </div>
            </div>
          ))}
        </div>
      )}

      {!isLoading && filtered.length === 0 && (
        <div className="bg-white rounded-xl border border-line-dark px-6 py-14 flex flex-col items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-surface-light flex items-center justify-center text-txt-disabled">
            <Search size={22} strokeWidth={1.5} />
          </div>
          <div className="text-center">
            <p className="text-body-sm font-semibold text-txt-primary font-outfit m-0">
              {search || statusFilter !== "all" || typeFilter !== "all" ? "Joy topilmadi" : "Hali joy yo'q"}
            </p>
            <p className="text-caption text-txt-placeholder font-jakarta mt-1 m-0">
              {search || statusFilter !== "all" || typeFilter !== "all"
                ? "Filtrlarni o'zgartirib ko'ring yoki qidiruvni tozalang"
                : "Birinchi joyni qo'shish uchun \"Joy qo'shish\" tugmasini bosing"}
            </p>
          </div>
          {(search || statusFilter !== "all" || typeFilter !== "all") && (
            <button
              onClick={() => { setSearch(""); setStatusFilter("all"); setTypeFilter("all"); }}
              className="mt-1 px-3 py-1.5 rounded-lg border border-line-dark text-micro font-semibold font-jakarta text-txt-muted hover:border-navy hover:text-navy transition-colors bg-transparent cursor-pointer"
            >
              Filtrlarni tozalash
            </button>
          )}
        </div>
      )}

      {/* ═══ TABLE VIEW ═══ */}
      {!isLoading && filtered.length > 0 && viewMode === "table" && (
        <div className="bg-white rounded-2xl-plus border border-line-dark overflow-x-auto shadow-card">
          <table className="w-full min-w-[640px]">
            <thead>
              <tr className="border-b border-line-dark bg-[#FAFBFC] text-micro font-bold font-jakarta uppercase tracking-[0.08em] text-txt-placeholder">
                <th className="text-left px-4 py-3 font-bold">Joy</th>
                <th className="text-left px-3 py-3 font-bold hidden lg:table-cell">Kategoriya</th>
                <th className="text-left px-3 py-3 font-bold hidden md:table-cell">Sig’imi</th>
                <th className="text-left px-3 py-3 font-bold">Narx</th>
                {canViewVenueSalesInfo && (
                  <th className="text-left px-3 py-3 font-bold hidden xl:table-cell">Sotuvchi</th>
                )}
                <th className="text-center px-3 py-3 font-bold hidden sm:table-cell">Holat</th>
                <th className="text-right px-4 py-3 font-bold">Amallar</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line-grid">
              {filtered.map((venue) => (
                <tr
                  key={venue.id}
                  className={`group/row hover:bg-surface-hover transition-colors ${!venue.active ? "opacity-45 saturate-50" : ""}`}
                >
                  {/* Name + image */}
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div className="w-14 h-10 rounded-lg-plus overflow-hidden shrink-0 bg-surface-light shadow-sm">
                        {venue.imageUrl ? (
                          <VenuePreviewImage
                            imageUrl={venue.imageUrl}
                            alt={venue.name}
                            className="w-full h-full object-cover"
                            fallbackClassName="w-full h-full"
                            fallbackStyle={{ background: venue.gradient }}
                          />
                        ) : (
                          <div className="w-full h-full" style={{ background: venue.gradient }} />
                        )}
                      </div>
                      <div className="min-w-0">
                        <div className="text-body-sm font-semibold text-txt-primary font-outfit truncate group-hover/row:text-navy transition-colors">
                          {venue.name}
                        </div>
                        <div className="text-micro text-txt-placeholder font-jakarta truncate mt-0.5">
                          {venue.studio} · {venue.address}
                        </div>
                      </div>
                    </div>
                  </td>

                  {/* Type */}
                  <td className="px-3 py-3 hidden lg:table-cell">
                    <span className="text-caption text-txt-muted font-jakarta">{getCategoryLabel(venue)}</span>
                  </td>

	                  {/* Capacity */}
                  <td className="px-3 py-3 hidden md:table-cell">
	                    <div className="flex items-center gap-1 text-caption text-txt-muted font-jakarta tabular-nums">
	                      <Users size={11} />
	                      {venue.capacity}
	                    </div>
                  </td>

                  {/* Price */}
                  <td className="px-3 py-3">
                    <div className="text-body-sm font-bold text-txt-primary font-outfit tabular-nums whitespace-nowrap">
                      {formatPrice(venue.price)}
                      <span className="text-micro text-txt-placeholder font-jakarta font-normal ml-1">so‘m</span>
                    </div>
	                  </td>

                  {canViewVenueSalesInfo && (
                    <td className="px-3 py-3 hidden xl:table-cell">
	                      <div className="flex max-w-[180px] items-center gap-2">
	                        <div className="shrink-0 rounded-full bg-gold/10 px-2 py-1 text-caption font-bold text-gold font-outfit tabular-nums">
	                          {getSalesCommissionLabel(venue)}
	                        </div>
	                        <div className="min-w-0">
	                          <div className="truncate text-caption font-semibold text-txt-primary font-jakarta">
	                            {getSalesContactLabel(venue)}
	                          </div>
	                          <div className="truncate text-micro text-txt-placeholder font-jakarta">
	                            {getSalesContactMeta(venue)}
	                          </div>
	                        </div>
	                      </div>
                    </td>
                  )}

                  {/* Status badges */}
                  <td className="px-3 py-3 hidden sm:table-cell">
                    <div className="flex items-center justify-center gap-1.5 flex-wrap">
	                      <VenueVisibilityToggle
	                        active={venue.active}
	                        onToggle={() => void handleToggleActive(venue)}
	                        iconOnly
	                      />
                      {venue.online && (
                        <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-blue-50 text-micro font-semibold text-blue-600 font-jakarta">
                          <Globe size={9} />
                        </span>
                      )}
                      {venue.promoted && (
                        <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-gold/10 text-micro font-semibold text-gold font-jakarta">
                          <Megaphone size={9} />
                        </span>
                      )}
                    </div>
                  </td>

                  {/* Actions */}
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1.5">
	                      <Link
	                        href={`/uz/joylar/${venue.slug}`}
	                        target="_blank"
	                        className="w-8 h-8 rounded-lg border border-line-dark bg-white flex items-center justify-center text-txt-placeholder hover:text-navy hover:border-navy transition-colors"
	                        aria-label="Saytda ochish"
	                        title="Saytda ochish"
	                      >
                        <ExternalLink size={13} />
                      </Link>
	                      <button
	                        onClick={() => openEditModal(venue)}
	                        className="w-8 h-8 rounded-lg border border-line-dark bg-white flex items-center justify-center text-txt-placeholder cursor-pointer hover:border-navy hover:text-navy transition-colors"
	                        aria-label="Tahrirlash"
	                        title="Tahrirlash"
	                      >
	                        <Pencil size={12} />
	                      </button>
	                      <button
	                        onClick={() => void handleDuplicate(venue)}
	                        disabled={duplicatingId === venue.id}
	                        className="w-8 h-8 rounded-lg border border-line-dark bg-white flex items-center justify-center text-txt-placeholder cursor-pointer hover:border-navy hover:text-navy transition-colors disabled:opacity-50 disabled:cursor-default"
	                        aria-label="Nusxalash"
	                        title="Nusxalash"
	                      >
	                        {duplicatingId === venue.id ? (
	                          <LoaderCircle size={12} className="animate-spin" />
	                        ) : (
	                          <Copy size={12} />
	                        )}
	                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* ═══ GRID VIEW ═══ */}
      {!isLoading && filtered.length > 0 && viewMode === "grid" && (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
          {filtered.map((venue, i) => (
            <div
              key={venue.id}
              className={`group bg-white rounded-2xl-plus border border-line-dark overflow-hidden transition-all duration-300 animate-popUp ${
                !venue.active
                  ? "opacity-50 saturate-50"
                  : "hover:shadow-card-hover hover:-translate-y-0.5"
              }`}
              style={{ animationDelay: `${i * 50}ms` }}
            >
              {/* ── Image with overlaid metadata ── */}
              <div className="relative h-[180px] sm:h-[200px] overflow-hidden">
                {venue.imageUrl ? (
                  <VenuePreviewImage
                    imageUrl={venue.imageUrl}
                    alt={venue.name}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                    fallbackClassName="w-full h-full transition-transform duration-500 group-hover:scale-[1.04]"
                    fallbackStyle={{ background: venue.gradient }}
                  />
                ) : (
                  <div className="w-full h-full transition-transform duration-500 group-hover:scale-[1.04]" style={{ background: venue.gradient }} />
                )}
                {/* Bottom scrim for text legibility */}
                <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/60 via-black/25 to-transparent pointer-events-none" />

                {/* Category chip — top-left */}
                {getCategoryLabel(venue) && (
                  <span className="absolute top-3 left-3 inline-flex items-center rounded-full bg-white/90 backdrop-blur-sm px-2.5 py-1 text-micro font-semibold text-txt-secondary font-jakarta shadow-sm">
                    {getCategoryLabel(venue)}
                  </span>
                )}

                {/* Toggle — top-right, reveals on hover */}
                <div className="absolute top-3 right-3 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity duration-200">
	                  <VenueVisibilityToggle
	                    active={venue.active}
	                    onToggle={() => void handleToggleActive(venue)}
	                    compact
	                    iconOnly
	                  />
                </div>

                {/* Promoted badge — top-right when no hover */}
                {venue.promoted && (
	                  <span
	                    className="absolute top-3 right-3 group-hover:opacity-0 transition-opacity duration-200 inline-flex h-8 w-8 items-center justify-center rounded-full bg-gold/90 backdrop-blur-sm text-white shadow-sm"
	                    title="Ajratib ko‘rsatilgan"
	                  >
	                    <Megaphone size={13} />
	                  </span>
	                )}

                {/* Price — bottom-left overlaid */}
                <div className="absolute bottom-3 left-3">
                  <span className="text-body-sm font-outfit font-bold text-white tabular-nums drop-shadow-[0_1px_2px_rgba(0,0,0,0.4)]">
                    {formatPrice(venue.price)}
                    <span className="text-micro text-white/70 font-jakarta font-normal ml-1">so’m/soat</span>
                  </span>
                </div>

	              </div>

              {/* ── Card body ── */}
              <div className="p-4">
                <div className="mb-2.5">
                  <h3 className="m-0 text-h4 font-outfit text-txt-primary truncate group-hover:text-navy transition-colors">
                    {venue.name}
                  </h3>
                  <p className="m-0 mt-0.5 text-micro text-txt-placeholder font-jakarta truncate">
                    {venue.studio}
                  </p>
                </div>

                <div className="flex items-center gap-1 text-micro text-txt-lighter font-jakarta mb-3">
                  <MapPin size={11} className="shrink-0 text-txt-disabled" />
                  <span className="truncate">{venue.address}</span>
                </div>

	                {/* Specs row */}
	                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-micro text-txt-lighter font-jakarta tabular-nums mb-3">
	                  <span className="flex items-center gap-1"><Users size={11} /> {venue.capacity} kishi</span>
	                  {venue.online && (
	                    <>
	                      <span className="text-line-muted">·</span>
	                      <span className="flex items-center gap-1 text-blue-500" title="So‘rov qabul qiladi"><Globe size={11} /></span>
	                    </>
	                  )}
	                </div>

	                {canViewVenueSalesInfo && venue.salesInfo && (
	                  <div className="mb-3 rounded-xl border border-gold/20 bg-gold/10 px-3 py-2">
	                    <div className="flex items-center gap-3">
	                      <div className="shrink-0 rounded-full bg-white px-2.5 py-1 text-body-sm font-bold text-gold font-outfit tabular-nums shadow-sm">
	                        {getSalesCommissionLabel(venue)}
	                      </div>
	                      <div className="min-w-0">
	                        <div className="truncate text-caption font-semibold text-txt-primary font-jakarta">
	                          {getSalesContactLabel(venue)}
	                        </div>
	                        <div className="truncate text-micro text-txt-placeholder font-jakarta">
	                          {getSalesContactMeta(venue)}
	                        </div>
	                      </div>
	                    </div>
	                  </div>
	                )}

                {/* Actions */}
	                <div className="grid grid-cols-3 justify-items-center gap-1.5 pt-3 border-t border-line-grid">
	                  <Link
	                    href={`/uz/joylar/${venue.slug}`}
	                    target="_blank"
	                    className="w-8 h-8 rounded-lg border border-line-dark bg-white flex items-center justify-center text-txt-placeholder hover:text-navy hover:border-navy transition-colors"
	                    aria-label="Saytda ochish"
	                    title="Saytda ochish"
	                  >
	                    <ExternalLink size={12} />
	                  </Link>
	                  <button
	                    onClick={() => openEditModal(venue)}
	                    className="w-8 h-8 rounded-lg border border-line-dark bg-white flex items-center justify-center text-txt-placeholder cursor-pointer hover:border-navy hover:text-navy transition-colors"
	                    aria-label="Tahrirlash"
	                    title="Tahrirlash"
	                  >
	                    <Pencil size={12} />
	                  </button>
	                  <button
	                    onClick={() => void handleDuplicate(venue)}
	                    disabled={duplicatingId === venue.id}
	                    className="w-8 h-8 rounded-lg border border-line-dark bg-white flex items-center justify-center text-txt-placeholder cursor-pointer hover:border-navy hover:text-navy transition-colors disabled:opacity-50 disabled:cursor-default"
	                    aria-label="Nusxalash"
	                    title="Nusxalash"
	                  >
	                    {duplicatingId === venue.id ? (
	                      <LoaderCircle size={12} className="animate-spin" />
	                    ) : (
	                      <Copy size={12} />
	                    )}
	                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ═══ TABBED MODAL ═══ */}
      {isModalOpen && (() => {
        const MODAL_TABS = [
          "Asosiy",
          "Joylashuv",
          "Xususiyatlar",
          "Media",
          "Qulayliklar",
          ...(canViewVenueSalesInfo ? ["Sotuvchilar"] : []),
        ];
        const isLastTab = modalTab === MODAL_TABS.length - 1;
        const isFirstTab = modalTab === 0;

        return (
        <div className="fixed inset-0 z-[9999] flex items-end justify-center p-0 sm:items-center sm:p-4" style={{ isolation: "isolate" }}>
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm" onClick={closeModal} />
          <div className="relative z-10 bg-white rounded-t-2xl sm:rounded-2xl shadow-[0_24px_64px_rgba(6,45,96,0.2)] w-full max-w-[720px] h-[96dvh] sm:h-auto sm:max-h-[88dvh] flex flex-col animate-[popUp_0.35s_cubic-bezier(0.34,1.56,0.64,1)]">

            {/* Header + Tabs */}
            <div className="shrink-0 border-b border-line-dark sticky top-0 bg-white z-10 rounded-t-2xl">
              <div className="flex items-center justify-between gap-3 px-4 py-3 sm:px-6 sm:py-4">
                <h3 className="m-0 truncate text-h4 sm:text-h3 font-outfit text-txt-primary">{modalTitle}</h3>
                <button
                  onClick={closeModal}
                  className="w-9 h-9 sm:w-8 sm:h-8 shrink-0 rounded-lg bg-surface-light flex items-center justify-center text-txt-placeholder hover:text-txt-primary transition-colors border-none cursor-pointer"
                >
                  <X size={16} />
                </button>
              </div>
              <div className="flex gap-0 px-4 sm:px-6 -mb-px overflow-x-auto">
                {MODAL_TABS.map((tab, i) => {
                  const tabHasError = showValidationSummary && tabHasErrors[i];
                  return (
                    <button
                      key={tab}
                      onClick={() => setModalTab(i)}
                      className={`relative shrink-0 px-3 sm:px-4 py-2.5 text-caption font-semibold font-jakarta border-b-2 transition-colors cursor-pointer bg-transparent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy/30 ${
                        modalTab === i
                          ? "border-navy text-navy"
                          : "border-transparent text-txt-placeholder hover:text-txt-muted"
                      }`}
                    >
                      {tab}
                      {tabHasError && (
                        <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-danger" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Tab content */}
            <div className="flex-1 overflow-y-auto px-4 py-4 sm:px-6 sm:py-5">
              {error && (
                <div className="mb-4 rounded-xl border border-danger/20 bg-danger/5 px-4 py-3 text-body-sm text-danger font-jakarta flex items-start gap-2" role="alert">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-danger" />
                  <span className="flex-1">{error}</span>
                  <button onClick={() => setError(null)} className="shrink-0 p-1 rounded-lg hover:bg-danger/10 transition-colors border-none bg-transparent cursor-pointer text-danger">
                    <X size={14} />
                  </button>
                </div>
              )}

              {/* ── Tab 0: Asosiy ── */}
              {modalTab === 0 && (
                <div className="space-y-4">
                  {showValidationSummary && !isFormValid && (
                    <div className="rounded-xl border border-danger/20 bg-danger/5 px-4 py-3 text-body-sm text-danger font-jakarta">
                      Joyni yaratish uchun quyidagilarni to‘ldiring: {validationErrors.join(", ")}
                    </div>
                  )}
                  <div>
                    <label className="text-caption font-semibold text-txt-muted font-jakarta mb-1.5 block">Kategoriya</label>
                    <div className="relative">
                      <select value={form.categoryId} onChange={(e) => setField("categoryId", e.target.value)} className="w-full pl-4 pr-10 py-3 rounded-xl border-[1.5px] border-line-dark text-body font-jakarta text-txt-primary outline-none focus:border-navy transition-colors bg-white appearance-none cursor-pointer">
                        {categoryOptions.length === 0 && <option value="">Kategoriya tanlanmagan</option>}
                        {categoryOptions.map((category) => (
                          <option key={category.id} value={category.id}>
                            {category.name}
                          </option>
                        ))}
                      </select>
                      <ChevronDown size={15} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-txt-placeholder pointer-events-none" />
                    </div>
                    <div className="mt-2 text-micro font-jakarta text-txt-placeholder">
                      Kerakli kategoriya yo‘qmi?{" "}
                      <Link href="/admin/categories" className="text-navy hover:text-navy-light transition-colors">
                        Ro‘yxatni ochish
                      </Link>
                    </div>
                    {categoryOptions.length === 0 && (
                      <div className="mt-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-body-sm text-amber-700 font-jakarta">
                        Avval kamida bitta kategoriya yarating, keyin joy qo‘shish mumkin bo‘ladi.
                      </div>
                    )}
                  </div>

	                  <div className="rounded-2xl border border-line-dark bg-surface-light/40 p-4 space-y-4">
	                    <div>
	                      <div className="text-body-sm font-semibold text-txt-primary font-outfit">Umumiy ma’lumotlar</div>
	                      <div className="mt-1 text-micro text-txt-placeholder font-jakarta">
	                        Joy nomi, studiya nomi va manzil ikkala tilda bir xil saqlanadi.
	                      </div>
	                    </div>
	                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
	                      <div>
	                        <label className="text-caption font-semibold text-txt-muted font-jakarta mb-1.5 block">Joy nomi</label>
	                        <input
	                          value={form.nameUz}
	                          onChange={(e) => {
	                            const value = e.target.value;
	                            setForm((prev) => ({ ...prev, nameUz: value, nameRu: value }));
	                          }}
	                          className="w-full px-4 py-3 rounded-xl border-[1.5px] border-line-dark bg-white text-body font-jakarta text-txt-primary outline-none focus:border-navy transition-colors"
	                        />
	                      </div>
	                      <div>
	                        <label className="text-caption font-semibold text-txt-muted font-jakarta mb-1.5 block">Studiya / joy <span className="font-normal text-txt-placeholder">(ixtiyoriy)</span></label>
	                        <input
	                          value={form.studioUz}
	                          onChange={(e) => {
	                            const value = e.target.value;
	                            setForm((prev) => ({ ...prev, studioUz: value, studioRu: value }));
	                          }}
	                          placeholder="Bo‘sh qolsa joy nomi ishlatiladi"
	                          className="w-full px-4 py-3 rounded-xl border-[1.5px] border-line-dark bg-white text-body font-jakarta text-txt-primary outline-none focus:border-navy transition-colors"
	                        />
	                      </div>
	                    </div>
	                    <div>
	                      <label className="text-caption font-semibold text-txt-muted font-jakarta mb-1.5 block">Manzil</label>
	                      <input
	                        value={form.addressUz}
	                        onChange={(e) => {
	                          const value = e.target.value;
	                          setForm((prev) => ({ ...prev, addressUz: value, addressRu: value }));
	                        }}
	                        className="w-full px-4 py-3 rounded-xl border-[1.5px] border-line-dark bg-white text-body font-jakarta text-txt-primary outline-none focus:border-navy transition-colors"
	                      />
	                    </div>
	                  </div>

	                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
	                    <div className="rounded-2xl border border-line-dark bg-surface-light/40 p-4">
	                      <label className="text-caption font-semibold text-txt-muted font-jakarta mb-1.5 block">Tavsif UZ</label>
	                      <textarea value={form.descriptionUz} onChange={(e) => setField("descriptionUz", e.target.value)} rows={6} className="w-full px-4 py-3 rounded-xl border-[1.5px] border-line-dark bg-white text-body font-jakarta text-txt-primary outline-none focus:border-navy transition-colors resize-y" />
	                    </div>
	                    <div className="rounded-2xl border border-line-dark bg-surface-light/40 p-4">
	                      <label className="text-caption font-semibold text-txt-muted font-jakarta mb-1.5 block">Tavsif RU</label>
	                      <textarea value={form.descriptionRu} onChange={(e) => setField("descriptionRu", e.target.value)} rows={6} placeholder="Bo‘sh qolsa UZ tavsif ishlatiladi" className="w-full px-4 py-3 rounded-xl border-[1.5px] border-line-dark bg-white text-body font-jakarta text-txt-primary outline-none focus:border-navy transition-colors resize-y" />
	                    </div>
	                  </div>
                </div>
              )}

	              {/* ── Tab 1: Joylashuv ── */}
	              {modalTab === 1 && (
	                <div className="space-y-4">
	                  <div className="rounded-2xl border border-line-dark bg-surface-light/50 px-4 py-3">
	                    <div className="flex items-start gap-2.5">
	                      <MapPin size={16} className="mt-0.5 shrink-0 text-navy" />
	                      <div className="min-w-0">
	                        <div className="text-micro font-semibold uppercase tracking-wide text-txt-placeholder font-jakarta">
	                          Asosiy bo‘limdagi manzil
	                        </div>
	                        <div className="mt-0.5 text-body-sm font-semibold text-txt-primary font-jakarta">
	                          {form.addressUz.trim() || "Manzil hali kiritilmagan"}
	                        </div>
	                        <p className="m-0 mt-1 text-caption text-txt-placeholder font-jakarta">
	                          Bu manzil xaritada avtomatik qidiriladi. Kerak bo‘lsa pastdagi marker yoki qidiruv orqali aniq joyni tuzating.
	                        </p>
	                      </div>
	                    </div>
	                  </div>
	                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="text-caption font-semibold text-txt-muted font-jakarta mb-1.5 block">Latitude</label>
                      <input type="number" step="any" value={form.latitude} onChange={(e) => setField("latitude", e.target.value)} placeholder="41.311" className="w-full px-4 py-3 rounded-xl border-[1.5px] border-line-dark text-body font-jakarta text-txt-primary outline-none focus:border-navy transition-colors" />
                    </div>
                    <div>
                      <label className="text-caption font-semibold text-txt-muted font-jakarta mb-1.5 block">Longitude</label>
                      <input type="number" step="any" value={form.longitude} onChange={(e) => setField("longitude", e.target.value)} placeholder="69.279" className="w-full px-4 py-3 rounded-xl border-[1.5px] border-line-dark text-body font-jakarta text-txt-primary outline-none focus:border-navy transition-colors" />
                    </div>
                    <div>
                      <label className="text-caption font-semibold text-txt-muted font-jakarta mb-1.5 block">Metrogacha (m)</label>
                      <input type="number" value={form.metro} onChange={(e) => setField("metro", e.target.value)} placeholder="350" className="w-full px-4 py-3 rounded-xl border-[1.5px] border-line-dark text-body font-jakarta text-txt-primary outline-none focus:border-navy transition-colors" />
                    </div>
                  </div>
                  {!coordinateFieldsArePaired && (
                    <div className="rounded-xl border border-danger/20 bg-danger/5 px-4 py-3 text-body-sm text-danger font-jakarta">
                      Latitude va longitude ikkisi ham birga to‘ldirilishi kerak.
                    </div>
                  )}
                  <VenueLocationPicker address={form.addressUz} latitude={form.latitude} longitude={form.longitude} onChange={(lat, lng) => setForm((p) => ({ ...p, latitude: lat, longitude: lng }))} />
                </div>
              )}

              {/* ── Tab 2: Xususiyatlar ── */}
              {modalTab === 2 && (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div>
                      <label className="text-caption font-semibold text-txt-muted font-jakarta mb-1.5 block">Narx</label>
                      <input type="number" value={form.price} onChange={(e) => setField("price", e.target.value)} className="w-full px-4 py-3 rounded-xl border-[1.5px] border-line-dark text-body font-jakarta text-txt-primary outline-none focus:border-navy transition-colors" />
                    </div>
                    <div>
                      <label className="text-caption font-semibold text-txt-muted font-jakarta mb-1.5 block">Sig‘imi</label>
                      <input type="number" value={form.capacity} onChange={(e) => setField("capacity", e.target.value)} className="w-full px-4 py-3 rounded-xl border-[1.5px] border-line-dark text-body font-jakarta text-txt-primary outline-none focus:border-navy transition-colors" />
                    </div>
                    <div>
                      <label className="text-caption font-semibold text-txt-muted font-jakarta mb-1.5 block">Maydon</label>
                      <input type="number" value={form.area} onChange={(e) => setField("area", e.target.value)} className="w-full px-4 py-3 rounded-xl border-[1.5px] border-line-dark text-body font-jakarta text-txt-primary outline-none focus:border-navy transition-colors" />
                    </div>
                    <div>
                      <label className="text-caption font-semibold text-txt-muted font-jakarta mb-1.5 block">Balandligi</label>
                      <input type="number" value={form.height} onChange={(e) => setField("height", e.target.value)} className="w-full px-4 py-3 rounded-xl border-[1.5px] border-line-dark text-body font-jakarta text-txt-primary outline-none focus:border-navy transition-colors" />
                    </div>
                  </div>
                  <div>
                    <label className="text-caption font-semibold text-txt-muted font-jakarta mb-2 block">Joy holati</label>
                    <div className="space-y-3">
                      <VenueStatusToggleCard
                        label="Faol"
                        description="Public saytda joy ko‘rinadi."
                        active={form.active}
                        onToggle={() => setField("active", !form.active)}
                        tone="border-success/30 bg-success-bg text-success-dark"
                      />
                      <VenueStatusToggleCard
                        label="So‘rov qabul qiladi"
                        description="Public cardda Onlayn belgisi chiqadi va bu joy bo‘yicha lead/bron so‘rovlari qabul qilinadi."
                        active={form.online}
                        onToggle={() => setField("online", !form.online)}
                        tone="border-blue-200 bg-blue-50 text-blue-700"
                      />
                      <VenueStatusToggleCard
                        label="Ajratib ko‘rsatish"
                        description="Admin ro‘yxatda yuqoriroq turadi va public’da tavsiya/top joy sifatida ajratib ko‘rsatish uchun ishlatiladi."
                        active={form.promoted}
                        onToggle={() => setField("promoted", !form.promoted)}
                        tone="border-gold/20 bg-gold/10 text-gold"
                      />
                    </div>
                  </div>
                  <div>
                    <div className="mb-2 flex items-center justify-between gap-3">
                      <label className="text-caption font-semibold text-txt-muted font-jakarta block">Mos tadbirlar</label>
                      <div className="flex items-center gap-3">
                        <span className="text-micro text-txt-placeholder font-jakarta">{form.events.length} tanlangan</span>
                        <Link href="/admin/events" className="text-micro font-semibold text-navy font-jakarta hover:text-navy-light transition-colors">Ro‘yxatni boshqarish</Link>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {allEventOptions.map((eventOption) => {
                        const selected = form.events.includes(eventOption);

                        return (
                          <button
                            key={eventOption}
                            type="button"
                            onClick={() => toggleMultiValueField("events", eventOption)}
                            className={`px-3 py-2 rounded-full border text-caption font-semibold font-jakarta transition-colors ${selected ? "border-navy bg-navy text-white" : "border-line-dark bg-white text-txt-muted hover:border-navy hover:text-navy"}`}
                          >
                            {eventOption}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                  <div>
                    <div className="mb-2 flex items-center justify-between gap-3">
                      <label className="text-caption font-semibold text-txt-muted font-jakarta block">Interyer uslublari</label>
                      <span className="text-micro text-txt-placeholder font-jakarta">{form.styles.length} tanlangan</span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {allStyleOptions.map((styleOption) => {
                        const selected = form.styles.includes(styleOption);

                        return (
                          <button
                            key={styleOption}
                            type="button"
                            onClick={() => toggleMultiValueField("styles", styleOption)}
                            className={`px-3 py-2 rounded-full border text-caption font-semibold font-jakarta transition-colors ${selected ? "border-navy bg-navy text-white" : "border-line-dark bg-white text-txt-muted hover:border-navy hover:text-navy"}`}
                          >
                            {styleOption}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              {/* ── Tab 3: Media ── */}
              {modalTab === 3 && (
                <div className="space-y-4">
                  <div>
                    <label className="text-caption font-semibold text-txt-muted font-jakarta mb-1.5 block">Asosiy rasm</label>
                    <div className="space-y-2">
                      <input value={form.imageUrl} onChange={(e) => setField("imageUrl", e.target.value)} placeholder="/uploads/... yoki https://..." className="w-full px-4 py-3 rounded-xl border-[1.5px] border-line-dark text-body font-jakarta text-txt-primary outline-none focus:border-navy transition-colors" />
                      <label className="inline-flex items-center gap-2 px-3 py-2 rounded-xl border border-line-dark bg-white text-body-sm font-semibold text-txt-muted font-jakarta cursor-pointer hover:border-navy hover:text-navy transition-colors">
                        {isUploadingCover ? <LoaderCircle size={14} className="animate-spin" /> : <Upload size={14} />}
                        {isUploadingCover ? "Yuklanmoqda..." : "Muqova yuklash"}
                        <input type="file" accept="image/*" className="hidden" onChange={(e) => { void uploadImages(e.target.files, "cover"); e.currentTarget.value = ""; }} />
                      </label>
                    </div>
                  </div>
                  <div>
                    <label className="text-caption font-semibold text-txt-muted font-jakarta mb-1.5 block">Galereya</label>
                    <textarea value={form.galleryUrls} onChange={(e) => setField("galleryUrls", e.target.value)} rows={4} placeholder={"Har qatorda bitta URL\n/uploads/... yoki https://..."} className="w-full px-4 py-3 rounded-xl border-[1.5px] border-line-dark text-body font-jakarta text-txt-primary outline-none focus:border-navy transition-colors resize-y" />
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mt-2">
                      <p className="m-0 text-micro text-txt-placeholder font-jakarta">
                        {parsedGalleryUrls.length > 0 ? `Galereyada ${parsedGalleryUrls.length} ta URL` : "Foto URL’larini har qatorda bittadan kiriting."}
                      </p>
                      <label className="inline-flex items-center gap-2 px-3 py-2 rounded-xl border border-line-dark bg-white text-body-sm font-semibold text-txt-muted font-jakarta cursor-pointer hover:border-navy hover:text-navy transition-colors">
                        {isUploadingGallery ? <LoaderCircle size={14} className="animate-spin" /> : <Upload size={14} />}
                        {isUploadingGallery ? "Yuklanmoqda..." : "Galereyaga yuklash"}
                        <input type="file" accept="image/*" multiple className="hidden" onChange={(e) => { void uploadImages(e.target.files, "gallery"); e.currentTarget.value = ""; }} />
                      </label>
                    </div>
                    {parsedGalleryUrls.length > 0 && (
                      <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {parsedGalleryUrls.map((url) => (
                          <div key={url} className="flex items-center gap-3 rounded-xl border border-line-dark bg-surface-light/40 p-3">
                            <div className="h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-white">
                              <VenuePreviewImage
                                imageUrl={url}
                                alt=""
                                className="h-full w-full object-cover"
                                fallbackClassName="h-full w-full"
                                fallbackStyle={{
                                  background:
                                    "linear-gradient(135deg, #062D60 0%, #0A4A8F 50%, #1565C0 100%)",
                                }}
                              />
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="m-0 truncate text-caption font-semibold text-txt-primary font-jakarta" title={url}>{getGalleryImageLabel(url)}</p>
                            </div>
                            <button type="button" onClick={() => removeGalleryUrl(url)} className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-line-dark bg-white text-txt-placeholder hover:border-danger/30 hover:text-danger transition-colors">
                              <X size={13} />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* ── Tab 4: Qulayliklar ── */}
              {modalTab === 4 && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-3">
                    <label className="text-caption font-semibold text-txt-muted font-jakarta block">Qulayliklar</label>
                    <Link href="/admin/amenities" className="text-micro font-semibold text-navy font-jakarta hover:text-navy-light transition-colors">Ro‘yxatni boshqarish</Link>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {allAmenityOptions.map((amenity) => {
                      const selected = form.amenities.includes(amenity);
                      return (
                        <button key={amenity} type="button" onClick={() => toggleAmenity(amenity)} className={`px-3 py-2 rounded-full border text-caption font-semibold font-jakarta transition-colors ${selected ? "border-navy bg-navy text-white" : "border-line-dark bg-white text-txt-muted hover:border-navy hover:text-navy"}`}>
                          {amenity}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* ── Tab 5: Sotuvchilar ── */}
              {canViewVenueSalesInfo && modalTab === 5 && (
                <div className="space-y-4">
                  <div className="rounded-2xl border border-gold/20 bg-gold/10 px-4 py-3 text-body-sm text-txt-muted font-jakarta">
                    Bu ma'lumotlar public saytda ko‘rinmaydi. Faqat sotuvchilar/owner role uchun admin panelda ochiladi.
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-caption font-semibold text-txt-muted font-jakarta mb-1.5 block">Partner / zal egasi</label>
                      <input value={form.salesPartnerName} onChange={(e) => setField("salesPartnerName", e.target.value)} className="w-full px-4 py-3 rounded-xl border-[1.5px] border-line-dark text-body font-jakarta text-txt-primary outline-none focus:border-navy transition-colors" />
                    </div>
                    <div>
                      <label className="text-caption font-semibold text-txt-muted font-jakarta mb-1.5 block">Menejer ismi</label>
                      <input value={form.salesManagerName} onChange={(e) => setField("salesManagerName", e.target.value)} className="w-full px-4 py-3 rounded-xl border-[1.5px] border-line-dark text-body font-jakarta text-txt-primary outline-none focus:border-navy transition-colors" />
                    </div>
                    <div>
                      <label className="text-caption font-semibold text-txt-muted font-jakarta mb-1.5 block">Lavozim</label>
                      <input value={form.salesDecisionMakerRole} onChange={(e) => setField("salesDecisionMakerRole", e.target.value)} placeholder="Event menejer / LPR" className="w-full px-4 py-3 rounded-xl border-[1.5px] border-line-dark text-body font-jakarta text-txt-primary outline-none focus:border-navy transition-colors" />
                    </div>
                    <div>
                      <label className="text-caption font-semibold text-txt-muted font-jakarta mb-1.5 block">Menejer telefoni</label>
                      <input value={form.salesManagerPhone} onChange={(e) => setField("salesManagerPhone", e.target.value)} placeholder="+998 ..." className="w-full px-4 py-3 rounded-xl border-[1.5px] border-line-dark text-body font-jakarta text-txt-primary outline-none focus:border-navy transition-colors" />
                    </div>
                    <div>
                      <label className="text-caption font-semibold text-txt-muted font-jakarta mb-1.5 block">Telegram</label>
                      <input value={form.salesManagerTelegram} onChange={(e) => setField("salesManagerTelegram", e.target.value)} placeholder="@username" className="w-full px-4 py-3 rounded-xl border-[1.5px] border-line-dark text-body font-jakarta text-txt-primary outline-none focus:border-navy transition-colors" />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="text-caption font-semibold text-txt-muted font-jakarta mb-1.5 block">Partner narxi</label>
                      <input type="number" value={form.salesPartnerPrice} onChange={(e) => setField("salesPartnerPrice", e.target.value)} className="w-full px-4 py-3 rounded-xl border-[1.5px] border-line-dark text-body font-jakarta text-txt-primary outline-none focus:border-navy transition-colors" />
                    </div>
                    <div>
                      <label className="text-caption font-semibold text-txt-muted font-jakarta mb-1.5 block">Komissiya (%)</label>
                      <input type="number" step="0.1" value={form.salesCommissionPercent} onChange={(e) => setField("salesCommissionPercent", e.target.value)} placeholder={calculatedCommissionPercent === null ? "" : calculatedCommissionPercent.toFixed(1)} className="w-full px-4 py-3 rounded-xl border-[1.5px] border-line-dark text-body font-jakarta text-txt-primary outline-none focus:border-navy transition-colors" />
                      {calculatedCommissionPercent !== null && (
                        <div className="mt-1 text-micro text-txt-placeholder font-jakarta">
                          Hisoblangan: {calculatedCommissionPercent.toFixed(1)}%
                        </div>
                      )}
                    </div>
                    <div>
                      <label className="text-caption font-semibold text-txt-muted font-jakarta mb-1.5 block">Komissiya turi</label>
                      <input value={form.salesCommissionType} onChange={(e) => setField("salesCommissionType", e.target.value)} placeholder="Foiz / fixed / kelishilgan" className="w-full px-4 py-3 rounded-xl border-[1.5px] border-line-dark text-body font-jakarta text-txt-primary outline-none focus:border-navy transition-colors" />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="text-caption font-semibold text-txt-muted font-jakarta mb-1.5 block">Yarim kun narxi</label>
                      <input type="number" value={form.salesPriceHalfDay} onChange={(e) => setField("salesPriceHalfDay", e.target.value)} className="w-full px-4 py-3 rounded-xl border-[1.5px] border-line-dark text-body font-jakarta text-txt-primary outline-none focus:border-navy transition-colors" />
                    </div>
                    <div>
                      <label className="text-caption font-semibold text-txt-muted font-jakarta mb-1.5 block">Kun narxi</label>
                      <input type="number" value={form.salesPriceDay} onChange={(e) => setField("salesPriceDay", e.target.value)} className="w-full px-4 py-3 rounded-xl border-[1.5px] border-line-dark text-body font-jakarta text-txt-primary outline-none focus:border-navy transition-colors" />
                    </div>
                    <div>
                      <label className="text-caption font-semibold text-txt-muted font-jakarta mb-1.5 block">Min bron</label>
                      <input value={form.salesMinBooking} onChange={(e) => setField("salesMinBooking", e.target.value)} placeholder="6 soat / kelishilgan" className="w-full px-4 py-3 rounded-xl border-[1.5px] border-line-dark text-body font-jakarta text-txt-primary outline-none focus:border-navy transition-colors" />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-caption font-semibold text-txt-muted font-jakarta mb-1.5 block">Shartnoma holati</label>
                      <input value={form.salesContractStatus} onChange={(e) => setField("salesContractStatus", e.target.value)} placeholder="Bor / yo‘q / jarayonda" className="w-full px-4 py-3 rounded-xl border-[1.5px] border-line-dark text-body font-jakarta text-txt-primary outline-none focus:border-navy transition-colors" />
                    </div>
                    <div>
                      <label className="text-caption font-semibold text-txt-muted font-jakarta mb-1.5 block">To‘lov shartlari</label>
                      <input value={form.salesPaymentTerms} onChange={(e) => setField("salesPaymentTerms", e.target.value)} placeholder="Avans, naqd, karta..." className="w-full px-4 py-3 rounded-xl border-[1.5px] border-line-dark text-body font-jakarta text-txt-primary outline-none focus:border-navy transition-colors" />
                    </div>
                    <div>
                      <label className="text-caption font-semibold text-txt-muted font-jakarta mb-1.5 block">Oxirgi kontakt</label>
                      <input type="date" value={form.salesLastContactAt} onChange={(e) => setField("salesLastContactAt", e.target.value)} className="w-full px-4 py-3 rounded-xl border-[1.5px] border-line-dark text-body font-jakarta text-txt-primary outline-none focus:border-navy transition-colors" />
                    </div>
                    <div>
                      <label className="text-caption font-semibold text-txt-muted font-jakarta mb-1.5 block">Keyingi follow-up</label>
                      <input type="date" value={form.salesNextFollowUpAt} onChange={(e) => setField("salesNextFollowUpAt", e.target.value)} className="w-full px-4 py-3 rounded-xl border-[1.5px] border-line-dark text-body font-jakarta text-txt-primary outline-none focus:border-navy transition-colors" />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-caption font-semibold text-txt-muted font-jakarta mb-1.5 block">Narxga kiradi</label>
                      <textarea value={form.salesIncludedServices} onChange={(e) => setField("salesIncludedServices", e.target.value)} rows={4} placeholder="Wi-Fi, mikrofon, flipchart..." className="w-full px-4 py-3 rounded-xl border-[1.5px] border-line-dark text-body font-jakarta text-txt-primary outline-none focus:border-navy transition-colors resize-y" />
                    </div>
                    <div>
                      <label className="text-caption font-semibold text-txt-muted font-jakarta mb-1.5 block">Qo‘shimcha xizmatlar</label>
                      <textarea value={form.salesExtraServices} onChange={(e) => setField("salesExtraServices", e.target.value)} rows={4} placeholder="LED ekran, coffee break..." className="w-full px-4 py-3 rounded-xl border-[1.5px] border-line-dark text-body font-jakarta text-txt-primary outline-none focus:border-navy transition-colors resize-y" />
                    </div>
                  </div>

                  <div>
                    <label className="text-caption font-semibold text-txt-muted font-jakarta mb-1.5 block">Sotuvchilar uchun izoh</label>
                    <textarea value={form.salesNotes} onChange={(e) => setField("salesNotes", e.target.value)} rows={4} className="w-full px-4 py-3 rounded-xl border-[1.5px] border-line-dark text-body font-jakarta text-txt-primary outline-none focus:border-navy transition-colors resize-y" />
                  </div>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="shrink-0 border-t border-line-dark px-4 py-3 sm:px-6 sm:py-4 flex flex-col sm:flex-row sm:items-center gap-3 bg-white sm:rounded-b-2xl">
              <button
                onClick={isFirstTab ? closeModal : () => setModalTab((t) => t - 1)}
                className="w-full sm:w-auto px-5 py-2.5 rounded-xl border-[1.5px] border-line-dark bg-white text-body-sm font-semibold text-txt-lighter font-jakarta cursor-pointer hover:border-navy hover:text-navy transition-colors"
              >
                {isFirstTab ? "Bekor qilish" : "← Orqaga"}
              </button>

              {/* Step indicator (clickable) */}
              <div className="order-first sm:order-none flex w-full sm:flex-1 items-center justify-center gap-1.5">
                {MODAL_TABS.map((_, i) => (
                  <button key={i} type="button" onClick={() => setModalTab(i)} className={`w-2.5 h-2.5 rounded-full transition-colors border-none cursor-pointer p-0 ${i === modalTab ? "bg-navy" : i < modalTab ? "bg-navy/30 hover:bg-navy/50" : "bg-line-dark hover:bg-line-muted"}`} title={MODAL_TABS[i]} />
                ))}
              </div>

              <div className="flex w-full sm:w-auto flex-col sm:flex-row sm:items-center gap-2 sm:gap-3">
                {showValidationSummary && !isFormValid && validationErrors.length > 0 && (
                  <span className="text-micro text-danger font-jakarta sm:max-w-[320px]" title={validationErrors.join(", ")}>
                    To'ldiring: {validationErrors.join(", ")}
                  </span>
                )}
                {!isLastTab && (
                  <button
                    onClick={() => setModalTab((t) => t + 1)}
                    className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-navy text-white text-body-sm font-bold font-outfit border-none cursor-pointer hover:bg-navy-light transition-colors"
                  >
                    Keyingi →
                  </button>
                )}
                <button
                  onClick={() => void handleSave()}
                  disabled={isSaving}
                  className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-navy text-white text-body-sm font-bold font-outfit border-none cursor-pointer hover:bg-navy-light transition-colors disabled:opacity-50 disabled:cursor-not-allowed shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy/30"
                >
                  {isSaving ? "Saqlanmoqda..." : modalMode === "create" ? "Yaratish" : "Saqlash"}
                </button>
              </div>
            </div>
          </div>
        </div>
        );
      })()}
    </div>
  );
}
