"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ChevronDown,
  ExternalLink,
  Eye,
  EyeOff,
  LoaderCircle,
  Megaphone,
  Pencil,
  Plus,
  Save,
  Search,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import type { AdBannerPlacement } from "@/lib/types";
import { getManagedThumbnailUrl } from "@/lib/upload-urls";

interface AdminAdBanner {
  id: string;
  placement: AdBannerPlacement;
  brandLabel: string;
  title: string;
  titleI18n?: { uz: string; ru: string } | null;
  description: string;
  descriptionI18n?: { uz: string; ru: string } | null;
  ctaLabel: string;
  ctaLabelI18n?: { uz: string; ru: string } | null;
  targetUrl: string;
  imageUrl: string;
  active: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

interface BannerFormState {
  placement: AdBannerPlacement;
  brandLabel: string;
  titleUz: string;
  titleRu: string;
  descriptionUz: string;
  descriptionRu: string;
  ctaUz: string;
  ctaRu: string;
  targetUrl: string;
  imageUrl: string;
  active: boolean;
  sortOrder: string;
}

const PLACEMENT_OPTIONS: { value: AdBannerPlacement; label: string; helper: string }[] = [
  {
    value: "listing_inline",
    label: "Katalog ichidagi banner",
    helper: "Public katalogdagi kartalar orasida ko‘rinadi.",
  },
];

const EMPTY_FORM: BannerFormState = {
  placement: "listing_inline",
  brandLabel: "",
  titleUz: "",
  titleRu: "",
  descriptionUz: "",
  descriptionRu: "",
  ctaUz: "",
  ctaRu: "",
  targetUrl: "",
  imageUrl: "",
  active: true,
  sortOrder: "0",
};

function toFormState(banner: AdminAdBanner): BannerFormState {
  return {
    placement: banner.placement,
    brandLabel: banner.brandLabel,
    titleUz: banner.titleI18n?.uz ?? banner.title,
    titleRu: banner.titleI18n?.ru ?? banner.titleI18n?.uz ?? banner.title,
    descriptionUz: banner.descriptionI18n?.uz ?? banner.description,
    descriptionRu:
      banner.descriptionI18n?.ru ?? banner.descriptionI18n?.uz ?? banner.description,
    ctaUz: banner.ctaLabelI18n?.uz ?? banner.ctaLabel,
    ctaRu: banner.ctaLabelI18n?.ru ?? banner.ctaLabelI18n?.uz ?? banner.ctaLabel,
    targetUrl: banner.targetUrl,
    imageUrl: banner.imageUrl,
    active: banner.active,
    sortOrder: String(banner.sortOrder),
  };
}

function isFormValid(form: BannerFormState) {
  return (
    form.brandLabel.trim().length > 0 &&
    form.titleUz.trim().length > 0 &&
    form.descriptionUz.trim().length > 0 &&
    form.ctaUz.trim().length > 0 &&
    form.targetUrl.trim().length > 0 &&
    form.imageUrl.trim().length > 0 &&
    form.sortOrder.trim().length > 0 &&
    !Number.isNaN(Number(form.sortOrder))
  );
}

function toPayload(form: BannerFormState) {
  return {
    placement: form.placement,
    brandLabel: form.brandLabel.trim(),
    title: form.titleUz.trim(),
    titleI18n: {
      uz: form.titleUz.trim(),
      ru: form.titleRu.trim() || form.titleUz.trim(),
    },
    description: form.descriptionUz.trim(),
    descriptionI18n: {
      uz: form.descriptionUz.trim(),
      ru: form.descriptionRu.trim() || form.descriptionUz.trim(),
    },
    ctaLabel: form.ctaUz.trim(),
    ctaLabelI18n: {
      uz: form.ctaUz.trim(),
      ru: form.ctaRu.trim() || form.ctaUz.trim(),
    },
    targetUrl: form.targetUrl.trim(),
    imageUrl: form.imageUrl.trim(),
    active: form.active,
    sortOrder: Number(form.sortOrder || 0),
  };
}

function sortBanners(banners: AdminAdBanner[]) {
  return [...banners].sort((a, b) => {
    if (a.active !== b.active) return a.active ? -1 : 1;
    if (a.sortOrder !== b.sortOrder) return a.sortOrder - b.sortOrder;
    return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
  });
}

export default function AdminAdsPage() {
  const router = useRouter();
  const [banners, setBanners] = useState<AdminAdBanner[]>([]);
  const [drafts, setDrafts] = useState<Record<string, BannerFormState>>({});
  const [newBanner, setNewBanner] = useState<BannerFormState>(EMPTY_FORM);
  const [search, setSearch] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isCreating, setIsCreating] = useState(false);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [uploadingKey, setUploadingKey] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isCancelled = false;

    const loadBanners = async () => {
      try {
        const response = await fetch("/api/admin/ads", {
          method: "GET",
          cache: "no-store",
        });

        if (response.status === 401) {
          router.replace("/admin/login?next=/admin/ads");
          return;
        }

        const data = await response.json();
        if (!response.ok) {
          throw new Error(data.error ?? "Bannerlarni yuklab bo‘lmadi.");
        }

        if (isCancelled) return;

        const loadedBanners = sortBanners(data.banners ?? []);
        setBanners(loadedBanners);
        setDrafts(
          Object.fromEntries(
            loadedBanners.map((banner: AdminAdBanner) => [banner.id, toFormState(banner)])
          )
        );
        setError(null);
      } catch (loadError) {
        if (isCancelled) return;
        setError(
          loadError instanceof Error
            ? loadError.message
            : "Bannerlarni yuklab bo‘lmadi."
        );
      } finally {
        if (!isCancelled) {
          setIsLoading(false);
        }
      }
    };

    void loadBanners();

    return () => {
      isCancelled = true;
    };
  }, [router]);

  const filteredBanners = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return banners;

    return banners.filter((banner) => {
      const haystack = [
        banner.brandLabel,
        banner.title,
        banner.description,
        banner.targetUrl,
      ]
        .join(" ")
        .toLowerCase();

      return haystack.includes(query);
    });
  }, [banners, search]);

  const setDraftField = <K extends keyof BannerFormState>(
    id: string,
    key: K,
    value: BannerFormState[K]
  ) => {
    setDrafts((prev) => ({
      ...prev,
      [id]: {
        ...(prev[id] ?? EMPTY_FORM),
        [key]: value,
      },
    }));
  };

  const setNewField = <K extends keyof BannerFormState>(
    key: K,
    value: BannerFormState[K]
  ) => {
    setNewBanner((prev) => ({ ...prev, [key]: value }));
  };

  const uploadImage = async (
    files: FileList | null,
    target: { kind: "new" } | { kind: "existing"; id: string }
  ) => {
    if (!files || files.length === 0) return;

    const uploadKey = target.kind === "new" ? "new" : target.id;
    setUploadingKey(uploadKey);

    try {
      const formData = new FormData();
      formData.append("purpose", "cover");
      Array.from(files).forEach((file) => formData.append("files", file));

      const response = await fetch("/api/admin/uploads/images", {
        method: "POST",
        body: formData,
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error ?? "Rasmni yuklab bo‘lmadi.");
      }

      const imageUrl = data.images?.[0]?.url;
      if (!imageUrl) {
        throw new Error("Rasm URL qaytmadi.");
      }

      if (target.kind === "new") {
        setNewField("imageUrl", imageUrl);
      } else {
        setDraftField(target.id, "imageUrl", imageUrl);
      }

      setError(null);
    } catch (uploadError) {
      setError(
        uploadError instanceof Error
          ? uploadError.message
          : "Rasmni yuklab bo‘lmadi."
      );
    } finally {
      setUploadingKey(null);
    }
  };

  const createBanner = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!isFormValid(newBanner)) return;

    setIsCreating(true);

    try {
      const response = await fetch("/api/admin/ads", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(toPayload(newBanner)),
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error ?? "Bannerni yaratib bo‘lmadi.");
      }

      setBanners((prev) => sortBanners([data.banner, ...prev]));
      setDrafts((prev) => ({
        ...prev,
        [data.banner.id]: toFormState(data.banner),
      }));
      setNewBanner(EMPTY_FORM);
      setEditingId(data.banner.id);
      setError(null);
    } catch (createError) {
      setError(
        createError instanceof Error
          ? createError.message
          : "Bannerni yaratib bo‘lmadi."
      );
    } finally {
      setIsCreating(false);
    }
  };

  const saveBanner = async (banner: AdminAdBanner) => {
    const draft = drafts[banner.id] ?? toFormState(banner);
    if (!isFormValid(draft)) return;

    setSavingId(banner.id);

    try {
      const response = await fetch(`/api/admin/ads/${banner.id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(toPayload(draft)),
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error ?? "Bannerni yangilab bo‘lmadi.");
      }

      setBanners((prev) =>
        sortBanners(prev.map((entry) => (entry.id === banner.id ? data.banner : entry)))
      );
      setDrafts((prev) => ({
        ...prev,
        [banner.id]: toFormState(data.banner),
      }));
      setError(null);
    } catch (saveError) {
      setError(
        saveError instanceof Error
          ? saveError.message
          : "Bannerni yangilab bo‘lmadi."
      );
    } finally {
      setSavingId(null);
    }
  };

  const removeBanner = async (banner: AdminAdBanner) => {
    if (!window.confirm(`"${banner.brandLabel}" bannerini o‘chirilsinmi?`)) {
      return;
    }

    setDeletingId(banner.id);

    try {
      const response = await fetch(`/api/admin/ads/${banner.id}`, {
        method: "DELETE",
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error ?? "Bannerni o‘chirib bo‘lmadi.");
      }

      setBanners((prev) => prev.filter((entry) => entry.id !== banner.id));
      setDrafts((prev) => {
        const next = { ...prev };
        delete next[banner.id];
        return next;
      });
      if (editingId === banner.id) {
        setEditingId(null);
      }
      setError(null);
    } catch (deleteError) {
      setError(
        deleteError instanceof Error
          ? deleteError.message
          : "Bannerni o‘chirib bo‘lmadi."
      );
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-5">
      {error && (
        <div className="rounded-xl border border-danger/20 bg-danger/5 px-4 py-3 text-body-sm text-danger font-jakarta flex items-center gap-2" role="alert">
          <span className="w-1.5 h-1.5 rounded-full bg-danger shrink-0" />
          <span className="flex-1">{error}</span>
          <button onClick={() => setError(null)} className="shrink-0 p-1 rounded-lg hover:bg-danger/10 transition-colors border-none bg-transparent cursor-pointer text-danger">
            <X size={14} />
          </button>
        </div>
      )}

      <section className="rounded-[28px] border border-line-dark bg-white p-5 shadow-[0_18px_48px_rgba(6,45,96,0.06)] md:p-6">
        <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full bg-navy/[0.06] px-3 py-1.5 text-caption font-semibold text-navy font-jakarta">
              <Megaphone size={14} />
              Reklama boshqaruvi
            </div>
            <h2 className="mt-4 text-h2 font-outfit text-txt-primary">Yangi banner qo‘shish</h2>
            <p className="mt-2 text-body-sm text-txt-placeholder font-jakarta">
              Katalog ichidagi reklama bannerlarini shu yerdan boshqaring. Hozircha public sayt uchun
              `listing_inline` joylashuvi qo‘llab-quvvatlanadi.
            </p>
          </div>

          <div className="w-full max-w-[320px]">
            <div className="relative">
              <Search
                size={16}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-txt-placeholder"
              />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Banner qidirish..."
                className="w-full h-11 rounded-xl border-[1.5px] border-line-dark bg-white pl-10 pr-4 text-body-sm text-txt-primary font-jakarta outline-none transition-all focus:border-navy focus:ring-2 focus:ring-navy/10"
              />
            </div>
          </div>
        </div>

        <form onSubmit={createBanner} className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1.1fr)_minmax(320px,420px)]">
          <div className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-caption font-semibold text-txt-muted font-jakarta">
                  Joylashuv
                </label>
                <div className="relative">
                  <select
                    value={newBanner.placement}
                    onChange={(event) =>
                      setNewField("placement", event.target.value as AdBannerPlacement)
                    }
                    className="w-full rounded-xl border-[1.5px] border-line-dark bg-white pl-4 pr-10 py-3 text-body font-jakarta text-txt-primary outline-none transition-all focus:border-navy focus:ring-2 focus:ring-navy/10 appearance-none cursor-pointer"
                  >
                    {PLACEMENT_OPTIONS.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                  <ChevronDown size={15} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-txt-placeholder pointer-events-none" />
                </div>
                <p className="mt-1.5 text-micro text-txt-placeholder font-jakarta">
                  {PLACEMENT_OPTIONS.find((option) => option.value === newBanner.placement)?.helper}
                </p>
              </div>

              <div>
                <label className="mb-1.5 block text-caption font-semibold text-txt-muted font-jakarta">
                  Brend / domen
                </label>
                <input
                  value={newBanner.brandLabel}
                  onChange={(event) => setNewField("brandLabel", event.target.value)}
                  placeholder="eventmaker.uz"
                  className="w-full rounded-xl border-[1.5px] border-line-dark bg-white px-4 py-3 text-body font-jakarta text-txt-primary outline-none transition-all focus:border-navy focus:ring-2 focus:ring-navy/10"
                />
              </div>
            </div>

            <div className="grid gap-4 xl:grid-cols-2">
              <div className="rounded-2xl border border-line-dark bg-surface-light/40 p-4 space-y-4">
                <div>
                  <div className="text-body-sm font-semibold text-txt-primary font-outfit">O‘zbekcha</div>
                  <div className="mt-1 text-micro text-txt-placeholder font-jakarta">
                    Public saytning `uz` versiyasi uchun matnlar.
                  </div>
                </div>
                <div>
                  <label className="mb-1.5 block text-caption font-semibold text-txt-muted font-jakarta">
                    Sarlavha
                  </label>
                  <input
                    value={newBanner.titleUz}
                    onChange={(event) => setNewField("titleUz", event.target.value)}
                    className="w-full rounded-xl border-[1.5px] border-line-dark bg-white px-4 py-3 text-body font-jakarta text-txt-primary outline-none transition-all focus:border-navy focus:ring-2 focus:ring-navy/10"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-caption font-semibold text-txt-muted font-jakarta">
                    Tavsif
                  </label>
                  <textarea
                    value={newBanner.descriptionUz}
                    onChange={(event) => setNewField("descriptionUz", event.target.value)}
                    rows={4}
                    className="w-full rounded-xl border-[1.5px] border-line-dark bg-white px-4 py-3 text-body font-jakarta text-txt-primary outline-none transition-colors focus:border-navy resize-y"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-caption font-semibold text-txt-muted font-jakarta">
                    CTA
                  </label>
                  <input
                    value={newBanner.ctaUz}
                    onChange={(event) => setNewField("ctaUz", event.target.value)}
                    placeholder="Batafsil"
                    className="w-full rounded-xl border-[1.5px] border-line-dark bg-white px-4 py-3 text-body font-jakarta text-txt-primary outline-none transition-all focus:border-navy focus:ring-2 focus:ring-navy/10"
                  />
                </div>
              </div>

              <div className="rounded-2xl border border-line-dark bg-surface-light/40 p-4 space-y-4">
                <div>
                  <div className="text-body-sm font-semibold text-txt-primary font-outfit">Ruscha</div>
                  <div className="mt-1 text-micro text-txt-placeholder font-jakarta">
                    Bo‘sh qoldirilsa, saqlashda o‘zbekcha matn ishlatiladi.
                  </div>
                </div>
                <div>
                  <label className="mb-1.5 block text-caption font-semibold text-txt-muted font-jakarta">
                    Sarlavha
                  </label>
                  <input
                    value={newBanner.titleRu}
                    onChange={(event) => setNewField("titleRu", event.target.value)}
                    className="w-full rounded-xl border-[1.5px] border-line-dark bg-white px-4 py-3 text-body font-jakarta text-txt-primary outline-none transition-all focus:border-navy focus:ring-2 focus:ring-navy/10"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-caption font-semibold text-txt-muted font-jakarta">
                    Tavsif
                  </label>
                  <textarea
                    value={newBanner.descriptionRu}
                    onChange={(event) => setNewField("descriptionRu", event.target.value)}
                    rows={4}
                    className="w-full rounded-xl border-[1.5px] border-line-dark bg-white px-4 py-3 text-body font-jakarta text-txt-primary outline-none transition-colors focus:border-navy resize-y"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-caption font-semibold text-txt-muted font-jakarta">
                    CTA
                  </label>
                  <input
                    value={newBanner.ctaRu}
                    onChange={(event) => setNewField("ctaRu", event.target.value)}
                    placeholder="Подробнее"
                    className="w-full rounded-xl border-[1.5px] border-line-dark bg-white px-4 py-3 text-body font-jakarta text-txt-primary outline-none transition-all focus:border-navy focus:ring-2 focus:ring-navy/10"
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-4 rounded-2xl border border-line-dark bg-[#FAFBFD] p-4">
            <div>
              <label className="mb-1.5 block text-caption font-semibold text-txt-muted font-jakarta">
                O‘tish havolasi
              </label>
              <input
                value={newBanner.targetUrl}
                onChange={(event) => setNewField("targetUrl", event.target.value)}
                placeholder="https://eventmaker.uz/"
                className="w-full rounded-xl border-[1.5px] border-line-dark bg-white px-4 py-3 text-body font-jakarta text-txt-primary outline-none transition-all focus:border-navy focus:ring-2 focus:ring-navy/10"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-caption font-semibold text-txt-muted font-jakarta">
                Banner rasmi
              </label>
              <input
                value={newBanner.imageUrl}
                onChange={(event) => setNewField("imageUrl", event.target.value)}
                placeholder="/uploads/... yoki https://..."
                className="w-full rounded-xl border-[1.5px] border-line-dark bg-white px-4 py-3 text-body font-jakarta text-txt-primary outline-none transition-all focus:border-navy focus:ring-2 focus:ring-navy/10"
              />
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-line-dark bg-white px-3 py-2 text-body-sm font-semibold text-txt-muted font-jakarta transition-colors hover:border-navy hover:text-navy">
                  {uploadingKey === "new" ? (
                    <LoaderCircle size={14} className="animate-spin" />
                  ) : (
                    <Upload size={14} />
                  )}
                  {uploadingKey === "new" ? "Yuklanmoqda..." : "Rasm yuklash"}
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(event) => {
                      void uploadImage(event.target.files, { kind: "new" });
                      event.currentTarget.value = "";
                    }}
                  />
                </label>
                {newBanner.imageUrl.trim() && (
                  <a
                    href={newBanner.imageUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-micro font-semibold text-navy font-jakarta hover:text-navy-light transition-colors"
                  >
                    <ExternalLink size={12} />
                    Ochish
                  </a>
                )}
              </div>
            </div>

            {newBanner.imageUrl.trim() && (
              <div className="overflow-hidden rounded-2xl border border-line-dark bg-white">
                <img
                  src={getManagedThumbnailUrl(newBanner.imageUrl)}
                  alt=""
                  className="h-[170px] w-full object-cover"
                  loading="lazy"
                />
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-caption font-semibold text-txt-muted font-jakarta">
                  Tartib raqami
                </label>
                <input
                  type="number"
                  value={newBanner.sortOrder}
                  onChange={(event) => setNewField("sortOrder", event.target.value)}
                  className="w-full rounded-xl border-[1.5px] border-line-dark bg-white px-4 py-3 text-body font-jakarta text-txt-primary outline-none transition-all focus:border-navy focus:ring-2 focus:ring-navy/10"
                />
              </div>

              <div className="flex items-end">
                <button
                  type="button"
                  onClick={() => setNewField("active", !newBanner.active)}
                  className={`inline-flex h-[50px] w-full items-center justify-center gap-2 rounded-xl border text-body-sm font-semibold font-jakarta transition-colors ${
                    newBanner.active
                      ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                      : "border-line-dark bg-white text-txt-muted"
                  }`}
                >
                  {newBanner.active ? <Eye size={15} /> : <EyeOff size={15} />}
                  {newBanner.active ? "Faol" : "Yashirin"}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={!isFormValid(newBanner) || isCreating}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-navy px-5 py-3 text-body-sm font-bold text-white font-outfit transition-colors hover:bg-navy-light disabled:cursor-default disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy/30 focus-visible:ring-offset-2"
            >
              {isCreating ? <LoaderCircle size={16} className="animate-spin" /> : <Plus size={16} />}
              {isCreating ? "Yaratilmoqda..." : "Banner yaratish"}
            </button>
          </div>
        </form>
      </section>

      <section className="rounded-[28px] border border-line-dark bg-white p-5 shadow-[0_18px_48px_rgba(6,45,96,0.06)] md:p-6">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="text-h3 font-outfit text-txt-primary">Mavjud bannerlar</h2>
            <p className="mt-1 text-body-sm text-txt-placeholder font-jakarta">
              Jami {banners.length} ta banner. Faol bannerlar public katalogda ko‘rinadi.
            </p>
          </div>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-16 text-txt-placeholder font-jakarta">
            <div className="flex items-center gap-3">
              <LoaderCircle size={18} className="animate-spin" />
              Bannerlar yuklanmoqda...
            </div>
          </div>
        ) : filteredBanners.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-line-muted bg-[#FAFBFD] px-6 py-12 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-navy/[0.05] text-navy">
              <Megaphone size={20} />
            </div>
            <h3 className="mt-4 text-h4 font-outfit text-txt-primary">
              Banner topilmadi
            </h3>
            <p className="mt-2 text-body-sm text-txt-placeholder font-jakarta">
              Qidiruvni o‘zgartiring yoki yuqoridan yangi banner yarating.
            </p>
          </div>
        ) : (
          <div className="mt-6 space-y-4">
            {filteredBanners.map((banner) => {
              const draft = drafts[banner.id] ?? toFormState(banner);
              const isEditing = editingId === banner.id;
              const isSaving = savingId === banner.id;
              const isDeleting = deletingId === banner.id;
              const isUploading = uploadingKey === banner.id;

              return (
                <article
                  key={banner.id}
                  className="overflow-hidden rounded-2xl border border-line-dark bg-[#FAFBFD]"
                >
                  <div className="flex flex-col gap-4 border-b border-line-dark bg-white p-4 lg:flex-row lg:items-center">
                    <div className="h-20 w-full overflow-hidden rounded-2xl border border-line-dark bg-surface-light lg:w-[180px]">
                      <img
                        src={getManagedThumbnailUrl(draft.imageUrl || banner.imageUrl)}
                        alt=""
                        className="h-full w-full object-cover"
                        loading="lazy"
                      />
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`inline-flex items-center rounded-full px-2.5 py-1 text-micro font-semibold font-jakarta ${
                            banner.active
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-[#EEF2F6] text-txt-muted"
                          }`}
                        >
                          {banner.active ? "Faol" : "Yashirin"}
                        </span>
                        <span className="inline-flex items-center rounded-full bg-navy/[0.06] px-2.5 py-1 text-micro font-semibold text-navy font-jakarta">
                          {PLACEMENT_OPTIONS.find((option) => option.value === banner.placement)?.label}
                        </span>
                        <span className="text-micro text-txt-placeholder font-jakarta">
                          #{banner.sortOrder}
                        </span>
                      </div>

                      <h3 className="mt-2 truncate text-h4 font-outfit text-txt-primary">
                        {banner.title}
                      </h3>
                      <p className="mt-1 truncate text-body-sm text-txt-placeholder font-jakarta">
                        {banner.brandLabel} · {banner.targetUrl}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setEditingId((prev) => (prev === banner.id ? null : banner.id))}
                        className="inline-flex items-center gap-2 rounded-xl border border-line-dark bg-white px-4 py-2.5 text-body-sm font-semibold text-txt-muted font-jakarta transition-colors hover:border-navy hover:text-navy"
                      >
                        {isEditing ? <X size={15} /> : <Pencil size={15} />}
                        {isEditing ? "Yopish" : "Tahrirlash"}
                      </button>
                      <button
                        type="button"
                        onClick={() => void saveBanner(banner)}
                        disabled={!isFormValid(draft) || isSaving}
                        className="inline-flex items-center gap-2 rounded-xl bg-navy px-4 py-2.5 text-body-sm font-bold text-white font-outfit transition-colors hover:bg-navy-light disabled:cursor-default disabled:opacity-50"
                      >
                        {isSaving ? (
                          <LoaderCircle size={15} className="animate-spin" />
                        ) : (
                          <Save size={15} />
                        )}
                        Saqlash
                      </button>
                      <button
                        type="button"
                        onClick={() => void removeBanner(banner)}
                        disabled={isDeleting}
                        className="inline-flex items-center gap-2 rounded-xl border border-danger/20 bg-danger/5 px-4 py-2.5 text-body-sm font-semibold text-danger font-jakarta transition-colors hover:bg-danger/10 disabled:cursor-default disabled:opacity-50"
                      >
                        {isDeleting ? (
                          <LoaderCircle size={15} className="animate-spin" />
                        ) : (
                          <Trash2 size={15} />
                        )}
                        O‘chirish
                      </button>
                    </div>
                  </div>

                  {isEditing && (
                    <div className="grid gap-6 p-4 xl:grid-cols-[minmax(0,1.1fr)_minmax(320px,420px)]">
                      <div className="space-y-4">
                        <div className="grid gap-4 sm:grid-cols-2">
                          <div>
                            <label className="mb-1.5 block text-caption font-semibold text-txt-muted font-jakarta">
                              Joylashuv
                            </label>
                            <div className="relative">
                              <select
                                value={draft.placement}
                                onChange={(event) =>
                                  setDraftField(
                                    banner.id,
                                    "placement",
                                    event.target.value as AdBannerPlacement
                                  )
                                }
                                className="w-full rounded-xl border-[1.5px] border-line-dark bg-white pl-4 pr-10 py-3 text-body font-jakarta text-txt-primary outline-none transition-all focus:border-navy focus:ring-2 focus:ring-navy/10 appearance-none cursor-pointer"
                              >
                                {PLACEMENT_OPTIONS.map((option) => (
                                  <option key={option.value} value={option.value}>
                                    {option.label}
                                  </option>
                                ))}
                              </select>
                              <ChevronDown size={15} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-txt-placeholder pointer-events-none" />
                            </div>
                          </div>
                          <div>
                            <label className="mb-1.5 block text-caption font-semibold text-txt-muted font-jakarta">
                              Brend / domen
                            </label>
                            <input
                              value={draft.brandLabel}
                              onChange={(event) =>
                                setDraftField(banner.id, "brandLabel", event.target.value)
                              }
                              className="w-full rounded-xl border-[1.5px] border-line-dark bg-white px-4 py-3 text-body font-jakarta text-txt-primary outline-none transition-all focus:border-navy focus:ring-2 focus:ring-navy/10"
                            />
                          </div>
                        </div>

                        <div className="grid gap-4 xl:grid-cols-2">
                          <div className="rounded-2xl border border-line-dark bg-white p-4 space-y-4">
                            <div className="text-body-sm font-semibold text-txt-primary font-outfit">O‘zbekcha</div>
                            <div>
                              <label className="mb-1.5 block text-caption font-semibold text-txt-muted font-jakarta">
                                Sarlavha
                              </label>
                              <input
                                value={draft.titleUz}
                                onChange={(event) =>
                                  setDraftField(banner.id, "titleUz", event.target.value)
                                }
                                className="w-full rounded-xl border-[1.5px] border-line-dark bg-white px-4 py-3 text-body font-jakarta text-txt-primary outline-none transition-all focus:border-navy focus:ring-2 focus:ring-navy/10"
                              />
                            </div>
                            <div>
                              <label className="mb-1.5 block text-caption font-semibold text-txt-muted font-jakarta">
                                Tavsif
                              </label>
                              <textarea
                                value={draft.descriptionUz}
                                onChange={(event) =>
                                  setDraftField(banner.id, "descriptionUz", event.target.value)
                                }
                                rows={4}
                                className="w-full rounded-xl border-[1.5px] border-line-dark bg-white px-4 py-3 text-body font-jakarta text-txt-primary outline-none transition-colors focus:border-navy resize-y"
                              />
                            </div>
                            <div>
                              <label className="mb-1.5 block text-caption font-semibold text-txt-muted font-jakarta">
                                CTA
                              </label>
                              <input
                                value={draft.ctaUz}
                                onChange={(event) =>
                                  setDraftField(banner.id, "ctaUz", event.target.value)
                                }
                                className="w-full rounded-xl border-[1.5px] border-line-dark bg-white px-4 py-3 text-body font-jakarta text-txt-primary outline-none transition-all focus:border-navy focus:ring-2 focus:ring-navy/10"
                              />
                            </div>
                          </div>

                          <div className="rounded-2xl border border-line-dark bg-white p-4 space-y-4">
                            <div className="text-body-sm font-semibold text-txt-primary font-outfit">Ruscha</div>
                            <div>
                              <label className="mb-1.5 block text-caption font-semibold text-txt-muted font-jakarta">
                                Sarlavha
                              </label>
                              <input
                                value={draft.titleRu}
                                onChange={(event) =>
                                  setDraftField(banner.id, "titleRu", event.target.value)
                                }
                                className="w-full rounded-xl border-[1.5px] border-line-dark bg-white px-4 py-3 text-body font-jakarta text-txt-primary outline-none transition-all focus:border-navy focus:ring-2 focus:ring-navy/10"
                              />
                            </div>
                            <div>
                              <label className="mb-1.5 block text-caption font-semibold text-txt-muted font-jakarta">
                                Tavsif
                              </label>
                              <textarea
                                value={draft.descriptionRu}
                                onChange={(event) =>
                                  setDraftField(banner.id, "descriptionRu", event.target.value)
                                }
                                rows={4}
                                className="w-full rounded-xl border-[1.5px] border-line-dark bg-white px-4 py-3 text-body font-jakarta text-txt-primary outline-none transition-colors focus:border-navy resize-y"
                              />
                            </div>
                            <div>
                              <label className="mb-1.5 block text-caption font-semibold text-txt-muted font-jakarta">
                                CTA
                              </label>
                              <input
                                value={draft.ctaRu}
                                onChange={(event) =>
                                  setDraftField(banner.id, "ctaRu", event.target.value)
                                }
                                className="w-full rounded-xl border-[1.5px] border-line-dark bg-white px-4 py-3 text-body font-jakarta text-txt-primary outline-none transition-all focus:border-navy focus:ring-2 focus:ring-navy/10"
                              />
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="space-y-4 rounded-2xl border border-line-dark bg-white p-4">
                        <div>
                          <label className="mb-1.5 block text-caption font-semibold text-txt-muted font-jakarta">
                            O‘tish havolasi
                          </label>
                          <input
                            value={draft.targetUrl}
                            onChange={(event) =>
                              setDraftField(banner.id, "targetUrl", event.target.value)
                            }
                            className="w-full rounded-xl border-[1.5px] border-line-dark bg-white px-4 py-3 text-body font-jakarta text-txt-primary outline-none transition-all focus:border-navy focus:ring-2 focus:ring-navy/10"
                          />
                        </div>

                        <div>
                          <label className="mb-1.5 block text-caption font-semibold text-txt-muted font-jakarta">
                            Banner rasmi
                          </label>
                          <input
                            value={draft.imageUrl}
                            onChange={(event) =>
                              setDraftField(banner.id, "imageUrl", event.target.value)
                            }
                            className="w-full rounded-xl border-[1.5px] border-line-dark bg-white px-4 py-3 text-body font-jakarta text-txt-primary outline-none transition-all focus:border-navy focus:ring-2 focus:ring-navy/10"
                          />
                          <div className="mt-2 flex flex-wrap items-center gap-2">
                            <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-line-dark bg-white px-3 py-2 text-body-sm font-semibold text-txt-muted font-jakarta transition-colors hover:border-navy hover:text-navy">
                              {isUploading ? (
                                <LoaderCircle size={14} className="animate-spin" />
                              ) : (
                                <Upload size={14} />
                              )}
                              {isUploading ? "Yuklanmoqda..." : "Rasm yuklash"}
                              <input
                                type="file"
                                accept="image/*"
                                className="hidden"
                                onChange={(event) => {
                                  void uploadImage(event.target.files, {
                                    kind: "existing",
                                    id: banner.id,
                                  });
                                  event.currentTarget.value = "";
                                }}
                              />
                            </label>
                            {draft.imageUrl.trim() && (
                              <a
                                href={draft.imageUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1.5 text-micro font-semibold text-navy font-jakarta hover:text-navy-light transition-colors"
                              >
                                <ExternalLink size={12} />
                                Ochish
                              </a>
                            )}
                          </div>
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2">
                          <div>
                            <label className="mb-1.5 block text-caption font-semibold text-txt-muted font-jakarta">
                              Tartib raqami
                            </label>
                            <input
                              type="number"
                              value={draft.sortOrder}
                              onChange={(event) =>
                                setDraftField(banner.id, "sortOrder", event.target.value)
                              }
                              className="w-full rounded-xl border-[1.5px] border-line-dark bg-white px-4 py-3 text-body font-jakarta text-txt-primary outline-none transition-all focus:border-navy focus:ring-2 focus:ring-navy/10"
                            />
                          </div>
                          <div className="flex items-end">
                            <button
                              type="button"
                              onClick={() => setDraftField(banner.id, "active", !draft.active)}
                              className={`inline-flex h-[50px] w-full items-center justify-center gap-2 rounded-xl border text-body-sm font-semibold font-jakarta transition-colors ${
                                draft.active
                                  ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                                  : "border-line-dark bg-white text-txt-muted"
                              }`}
                            >
                              {draft.active ? <Eye size={15} /> : <EyeOff size={15} />}
                              {draft.active ? "Faol" : "Yashirin"}
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
