"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { LoaderCircle, Pencil, Plus, Save, Search, Trash2, X } from "lucide-react";
import {
  AMENITY_ICON_OPTIONS,
  DEFAULT_AMENITY_ICON,
} from "@/lib/data/venues";

interface AdminAmenity {
  id: string;
  name: string;
  nameI18n?: { uz: string; ru: string } | null;
  iconKey: string | null;
  venueCount: number;
}

function getTranslationDraft(value: AdminAmenity["nameI18n"], fallback: string) {
  return {
    uz: value?.uz ?? fallback,
    ru: value?.ru ?? value?.uz ?? fallback,
  };
}

function AmenityIconPreview({ iconKey }: { iconKey: string | null }) {
  return (
    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-surface-light border border-line-dark shrink-0">
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="#6B7C93"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d={iconKey || DEFAULT_AMENITY_ICON} />
      </svg>
    </div>
  );
}

function AmenityIconSelect({
  value,
  onChange,
}: {
  value: string | null;
  onChange: (value: string | null) => void;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {AMENITY_ICON_OPTIONS.map((option) => {
        const active = value === option.path;

        return (
          <button
            key={`${option.label}-${option.path}`}
            type="button"
            onClick={() => onChange(option.path)}
            title={option.label}
            className={`flex h-11 w-11 items-center justify-center rounded-xl border transition-colors ${
              active
                ? "border-navy bg-navy/[0.08]"
                : "border-line-dark bg-white hover:border-navy/30"
            }`}
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke={active ? "#062D60" : "#6B7C93"}
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d={option.path} />
            </svg>
          </button>
        );
      })}
      <button
        type="button"
        onClick={() => onChange(null)}
        className={`px-3 h-11 rounded-xl border text-micro font-semibold font-jakarta transition-colors ${
          value === null
            ? "border-navy bg-navy/[0.08] text-navy"
            : "border-line-dark bg-white text-txt-muted hover:border-navy/30"
        }`}
      >
        Ikonasiz
      </button>
    </div>
  );
}

export default function AmenitiesPage() {
  const [amenities, setAmenities] = useState<AdminAmenity[]>([]);
  const [draftNames, setDraftNames] = useState<Record<string, { uz: string; ru: string }>>({});
  const [draftIcons, setDraftIcons] = useState<Record<string, string | null>>({});
  const [search, setSearch] = useState("");
  const [newAmenityName, setNewAmenityName] = useState({ uz: "", ru: "" });
  const [newAmenityIconKey, setNewAmenityIconKey] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isCreating, setIsCreating] = useState(false);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isCancelled = false;

    const loadAmenities = async () => {
      try {
        const response = await fetch("/api/admin/amenities", {
          method: "GET",
          cache: "no-store",
        });
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error ?? "Qulayliklarni yuklab bo‘lmadi.");
        }

        if (isCancelled) return;

        const loadedAmenities = data.amenities ?? [];
        setAmenities(loadedAmenities);
        setDraftNames(
          Object.fromEntries(
            loadedAmenities.map((amenity: AdminAmenity) => [
              amenity.id,
              getTranslationDraft(amenity.nameI18n, amenity.name),
            ])
          )
        );
        setDraftIcons(
          Object.fromEntries(
            loadedAmenities.map((amenity: AdminAmenity) => [amenity.id, amenity.iconKey ?? null])
          )
        );
        setError(null);
      } catch (loadError) {
        if (isCancelled) return;
        setError(
          loadError instanceof Error
            ? loadError.message
            : "Qulayliklarni yuklab bo‘lmadi."
        );
      } finally {
        if (!isCancelled) {
          setIsLoading(false);
        }
      }
    };

    void loadAmenities();

    return () => {
      isCancelled = true;
    };
  }, []);

  const filteredAmenities = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return amenities;

    return amenities.filter((amenity) => {
      const translation = getTranslationDraft(amenity.nameI18n, amenity.name);

      return [amenity.name, translation.uz, translation.ru]
        .some((value) => value.toLowerCase().includes(query));
    });
  }, [amenities, search]);

  const setDraftName = (
    id: string,
    locale: "uz" | "ru",
    value: string
  ) => {
    setDraftNames((prev) => ({
      ...prev,
      [id]: {
        ...(prev[id] ?? { uz: "", ru: "" }),
        [locale]: value,
      },
    }));
  };

  const setDraftIcon = (id: string, value: string | null) => {
    setDraftIcons((prev) => ({ ...prev, [id]: value }));
  };

  const createAmenity = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const nextNameUz = newAmenityName.uz.trim();
    if (!nextNameUz) return;

    setIsCreating(true);

    try {
      const response = await fetch("/api/admin/amenities", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: nextNameUz,
          nameI18n: {
            uz: nextNameUz,
            ru: newAmenityName.ru.trim() || nextNameUz,
          },
          iconKey: newAmenityIconKey,
        }),
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error ?? "Qulaylikni yaratib bo‘lmadi.");
      }

      setAmenities((prev) =>
        [...prev, data.amenity].sort((a, b) => a.name.localeCompare(b.name, "uz"))
      );
      setDraftNames((prev) => ({
        ...prev,
        [data.amenity.id]: getTranslationDraft(
          data.amenity.nameI18n,
          data.amenity.name
        ),
      }));
      setDraftIcons((prev) => ({ ...prev, [data.amenity.id]: data.amenity.iconKey ?? null }));
      setNewAmenityName({ uz: "", ru: "" });
      setNewAmenityIconKey(null);
      setError(null);
    } catch (createError) {
      setError(
        createError instanceof Error
          ? createError.message
          : "Qulaylikni yaratib bo‘lmadi."
      );
    } finally {
      setIsCreating(false);
    }
  };

  const saveAmenity = async (amenity: AdminAmenity) => {
    const nextTranslation = draftNames[amenity.id] ?? getTranslationDraft(amenity.nameI18n, amenity.name);
    const nextNameUz = nextTranslation.uz.trim();
    const nextNameRu = nextTranslation.ru.trim() || nextNameUz;
    const nextIconKey = draftIcons[amenity.id] ?? null;
    const currentTranslation = getTranslationDraft(amenity.nameI18n, amenity.name);

    if (
      !nextNameUz ||
      (nextNameUz === currentTranslation.uz &&
        nextNameRu === currentTranslation.ru &&
        nextIconKey === (amenity.iconKey ?? null))
    ) {
      return;
    }

    setSavingId(amenity.id);

    try {
      const response = await fetch(`/api/admin/amenities/${amenity.id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: nextNameUz,
          nameI18n: { uz: nextNameUz, ru: nextNameRu },
          iconKey: nextIconKey,
        }),
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error ?? "Qulaylikni yangilab bo‘lmadi.");
      }

      setAmenities((prev) =>
        prev
          .map((entry) => (entry.id === amenity.id ? data.amenity : entry))
          .sort((a, b) => a.name.localeCompare(b.name, "uz"))
      );
      setDraftNames((prev) => ({
        ...prev,
        [amenity.id]: getTranslationDraft(
          data.amenity.nameI18n,
          data.amenity.name
        ),
      }));
      setDraftIcons((prev) => ({ ...prev, [amenity.id]: data.amenity.iconKey ?? null }));
      setError(null);
    } catch (saveError) {
      setError(
        saveError instanceof Error
          ? saveError.message
          : "Qulaylikni yangilab bo‘lmadi."
      );
    } finally {
      setSavingId(null);
    }
  };

  const deleteAmenity = async (amenity: AdminAmenity) => {
    if (amenity.venueCount > 0) {
      setError("Avval bu qulaylikni joydan olib tashlang, keyin o‘chiring.");
      return;
    }

    setDeletingId(amenity.id);

    try {
      const response = await fetch(`/api/admin/amenities/${amenity.id}`, {
        method: "DELETE",
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error ?? "Qulaylikni o‘chirib bo‘lmadi.");
      }

      setAmenities((prev) => prev.filter((entry) => entry.id !== amenity.id));
      setDraftNames((prev) => {
        const next = { ...prev };
        delete next[amenity.id];
        return next;
      });
      setDraftIcons((prev) => {
        const next = { ...prev };
        delete next[amenity.id];
        return next;
      });
      setError(null);
    } catch (deleteError) {
      setError(
        deleteError instanceof Error
          ? deleteError.message
          : "Qulaylikni o‘chirib bo‘lmadi."
      );
    } finally {
      setDeletingId(null);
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

      <div className="flex flex-col gap-2">
        <h2 className="m-0 text-h2 font-outfit text-txt-primary">Qulayliklar</h2>
        <p className="m-0 text-body-sm text-txt-placeholder font-jakarta">
          Barcha joylar uchun umumiy qulayliklar ro‘yxati. Qulayliklar endi bazadan boshqariladi.
        </p>
      </div>

      <form
        onSubmit={(event) => void createAmenity(event)}
        className="bg-white rounded-2xl border border-line-dark p-4 sm:p-5"
      >
        <div className="flex flex-col lg:flex-row gap-3 lg:items-end">
          <div className="flex-1">
            <label className="text-caption font-semibold text-txt-muted font-jakarta mb-1.5 block">
              O‘zbekcha nom
            </label>
            <input
              value={newAmenityName.uz}
              onChange={(event) =>
                setNewAmenityName((prev) => ({ ...prev, uz: event.target.value }))
              }
              placeholder="Masalan, Generator"
              className="w-full px-4 py-3 rounded-xl border-[1.5px] border-line-dark text-body font-jakarta text-txt-primary outline-none focus:border-navy transition-colors"
            />
          </div>
          <div className="flex-1">
            <label className="text-caption font-semibold text-txt-muted font-jakarta mb-1.5 block">
              Ruscha nom
            </label>
            <input
              value={newAmenityName.ru}
              onChange={(event) =>
                setNewAmenityName((prev) => ({ ...prev, ru: event.target.value }))
              }
              placeholder="Masalan, Генератор"
              className="w-full px-4 py-3 rounded-xl border-[1.5px] border-line-dark text-body font-jakarta text-txt-primary outline-none focus:border-navy transition-colors"
            />
          </div>
          <AmenityIconPreview iconKey={newAmenityIconKey} />
          <button
            type="submit"
            disabled={!newAmenityName.uz.trim() || isCreating}
            className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-navy text-white text-body-sm font-bold font-outfit border-none cursor-pointer hover:bg-navy-light transition-colors disabled:opacity-50 disabled:cursor-default"
          >
            {isCreating ? (
              <LoaderCircle size={16} className="animate-spin" />
            ) : (
              <Plus size={16} />
            )}
            {isCreating ? "Yaratilmoqda..." : "Qulaylik qo‘shish"}
          </button>
        </div>
        <div className="mt-4 space-y-2">
          <label className="text-caption font-semibold text-txt-muted font-jakarta block">
            Ikona
          </label>
          <AmenityIconSelect
            value={newAmenityIconKey}
            onChange={setNewAmenityIconKey}
          />
        </div>
      </form>

      <div className="relative max-w-sm">
        <Search
          size={16}
          className="absolute left-3.5 top-1/2 -translate-y-1/2 text-txt-placeholder"
        />
        <input
          type="text"
          placeholder="Qulaylik qidirish..."
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          className="w-full h-10 pl-10 pr-4 rounded-xl border-[1.5px] border-line-dark bg-white text-body-sm font-jakarta text-txt-primary outline-none focus:border-navy transition-colors placeholder:text-txt-placeholder/50"
        />
      </div>

      <div className="bg-white rounded-2xl border border-line-dark overflow-hidden">
        <div className="px-5 py-3 border-b border-line-dark text-micro font-bold font-jakarta uppercase tracking-[0.12em] text-txt-placeholder">
          {filteredAmenities.length} ta qulaylik
        </div>

        {isLoading ? (
          <div className="px-5 py-10 text-center text-body-sm text-txt-placeholder font-jakarta">
            Qulayliklar yuklanmoqda...
          </div>
        ) : filteredAmenities.length === 0 ? (
          <div className="px-5 py-10 text-center text-body-sm text-txt-placeholder font-jakarta">
            Qulaylik topilmadi.
          </div>
        ) : (
          <div className="divide-y divide-line-grid">
            {filteredAmenities.map((amenity) => {
              const draftValue = draftNames[amenity.id] ?? getTranslationDraft(amenity.nameI18n, amenity.name);
              const draftIcon = draftIcons[amenity.id] ?? amenity.iconKey ?? null;
              const currentTranslation = getTranslationDraft(amenity.nameI18n, amenity.name);
              const isDirty =
                draftValue.uz.trim() !== currentTranslation.uz ||
                draftValue.ru.trim() !== currentTranslation.ru ||
                draftIcon !== (amenity.iconKey ?? null);
              const isSavingThis = savingId === amenity.id;
              const isDeletingThis = deletingId === amenity.id;
              const isEditing = editingId === amenity.id;

              return (
                <div key={amenity.id} className="px-5 py-3.5">
                  {/* Compact row */}
                  <div className="flex items-start gap-3">
                    <AmenityIconPreview iconKey={draftIcon} />
                    <div className="flex-1 min-w-0">
                      <span className="text-body-sm font-semibold text-txt-primary font-jakarta">
                        {currentTranslation.uz}
                      </span>
                      <span className="block text-caption text-txt-placeholder font-jakarta mt-0.5">
                        {currentTranslation.ru}
                      </span>
                      <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1">
                        <span className="text-micro text-txt-placeholder font-jakarta">
                          {amenity.venueCount} ta joy
                        </span>
                        {isDirty && (
                          <span className="text-micro text-amber-500 font-bold font-jakarta">
                            (o‘zgargan)
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => setEditingId(isEditing ? null : amenity.id)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-line-dark bg-white text-micro font-semibold text-txt-muted font-jakarta cursor-pointer hover:border-navy hover:text-navy transition-colors"
                      >
                        <Pencil size={12} />
                        {isEditing ? "Yopish" : "Tahrirlash"}
                      </button>
                      <button
                        type="button"
                        onClick={() => void deleteAmenity(amenity)}
                        disabled={amenity.venueCount > 0 || isSavingThis || isDeletingThis}
                        className="inline-flex items-center justify-center w-8 h-8 rounded-lg border border-line-dark bg-white text-txt-placeholder cursor-pointer hover:border-danger/30 hover:text-danger transition-colors disabled:opacity-40 disabled:cursor-default"
                        title={amenity.venueCount > 0 ? "Avval joy ichidan olib tashlang" : "O‘chirish"}
                      >
                        {isDeletingThis ? (
                          <LoaderCircle size={13} className="animate-spin" />
                        ) : (
                          <Trash2 size={13} />
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Expanded edit panel */}
                  {isEditing && (
                    <div className="mt-3 pt-3 border-t border-line-grid space-y-3">
                      <div className="flex flex-col md:flex-row items-stretch md:items-center gap-2">
                        <div className="min-w-0 flex-1">
                          <label className="text-micro font-semibold text-txt-placeholder font-jakarta mb-1 block">
                            O‘zbekcha nom
                          </label>
                          <input
                            value={draftValue.uz}
                            onChange={(event) => setDraftName(amenity.id, "uz", event.target.value)}
                            className="w-full min-w-0 px-3 py-2 rounded-xl border-[1.5px] border-line-dark text-body-sm font-jakarta text-txt-primary outline-none focus:border-navy transition-colors"
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <label className="text-micro font-semibold text-txt-placeholder font-jakarta mb-1 block">
                            Ruscha nom
                          </label>
                          <input
                            value={draftValue.ru}
                            onChange={(event) => setDraftName(amenity.id, "ru", event.target.value)}
                            className="w-full min-w-0 px-3 py-2 rounded-xl border-[1.5px] border-line-dark text-body-sm font-jakarta text-txt-primary outline-none focus:border-navy transition-colors"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="text-micro font-semibold text-txt-placeholder font-jakarta mb-1.5 block">
                          Ikona
                        </label>
                        <AmenityIconSelect
                          value={draftIcon}
                          onChange={(value) => setDraftIcon(amenity.id, value)}
                        />
                      </div>
                      <div className="flex items-center gap-2 pt-1">
                        <button
                          type="button"
                          onClick={async () => {
                            await saveAmenity(amenity);
                            setEditingId(null);
                          }}
                          disabled={!isDirty || isSavingThis}
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-navy text-white text-micro font-bold font-jakarta border-none cursor-pointer hover:bg-navy-light transition-colors disabled:opacity-50 disabled:cursor-default"
                        >
                          {isSavingThis ? (
                            <LoaderCircle size={13} className="animate-spin" />
                          ) : (
                            <Save size={13} />
                          )}
                          Saqlash
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setDraftNames((prev) => ({
                              ...prev,
                              [amenity.id]: currentTranslation,
                            }));
                            setDraftIcon(amenity.id, amenity.iconKey ?? null);
                            setEditingId(null);
                          }}
                          className="px-4 py-2 rounded-lg border border-line-dark bg-white text-micro font-semibold text-txt-muted font-jakarta cursor-pointer hover:border-navy/30 transition-colors"
                        >
                          Bekor qilish
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="rounded-2xl border border-line-dark bg-surface-light/40 px-4 py-3 text-body-sm text-txt-placeholder font-jakarta">
        O‘chirish faqat ishlatilmayotgan qulayliklar uchun mumkin. Agar qulaylik joyga biriktirilgan bo‘lsa, avval uni joy tahrirlash oynasida olib tashlang.
      </div>
    </div>
  );
}
