"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import {
  Eye,
  EyeOff,
  LoaderCircle,
  Pencil,
  Plus,
  Save,
  Search,
  Trash2,
  X,
} from "lucide-react";

interface AdminVenueCategory {
  id: string;
  slug: string;
  name: string;
  nameI18n?: { uz: string; ru: string } | null;
  active: boolean;
  sortOrder: number;
  venueCount: number;
}

function getTranslationDraft(value: AdminVenueCategory["nameI18n"], fallback: string) {
  return {
    uz: value?.uz ?? fallback,
    ru: value?.ru ?? value?.uz ?? fallback,
  };
}

export default function VenueCategoriesPage() {
  const [categories, setCategories] = useState<AdminVenueCategory[]>([]);
  const [draftNames, setDraftNames] = useState<Record<string, { uz: string; ru: string }>>({});
  const [draftSortOrders, setDraftSortOrders] = useState<Record<string, string>>({});
  const [draftActive, setDraftActive] = useState<Record<string, boolean>>({});
  const [search, setSearch] = useState("");
  const [newCategoryName, setNewCategoryName] = useState({ uz: "", ru: "" });
  const [newCategorySortOrder, setNewCategorySortOrder] = useState("0");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isCreating, setIsCreating] = useState(false);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isCancelled = false;

    const loadCategories = async () => {
      try {
        const response = await fetch("/api/admin/categories", {
          method: "GET",
          cache: "no-store",
        });
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error ?? "Kategoriyalarni yuklab bo‘lmadi.");
        }

        if (isCancelled) return;

        const loadedCategories = data.categories ?? [];
        setCategories(loadedCategories);
        setDraftNames(
          Object.fromEntries(
            loadedCategories.map((category: AdminVenueCategory) => [
              category.id,
              getTranslationDraft(category.nameI18n, category.name),
            ])
          )
        );
        setDraftSortOrders(
          Object.fromEntries(
            loadedCategories.map((category: AdminVenueCategory) => [
              category.id,
              String(category.sortOrder),
            ])
          )
        );
        setDraftActive(
          Object.fromEntries(
            loadedCategories.map((category: AdminVenueCategory) => [
              category.id,
              category.active,
            ])
          )
        );
        setError(null);
      } catch (loadError) {
        if (isCancelled) return;
        setError(
          loadError instanceof Error
            ? loadError.message
            : "Kategoriyalarni yuklab bo‘lmadi."
        );
      } finally {
        if (!isCancelled) {
          setIsLoading(false);
        }
      }
    };

    void loadCategories();

    return () => {
      isCancelled = true;
    };
  }, []);

  const filteredCategories = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return categories;

    return categories.filter(
      (category) =>
        category.name.toLowerCase().includes(query) ||
        category.slug.toLowerCase().includes(query)
    );
  }, [categories, search]);

  const setDraftName = (id: string, value: string) => {
    setDraftNames((prev) => ({
      ...prev,
      [id]: {
        uz: value,
        ru: value,
      },
    }));
  };

  const setDraftSortOrder = (id: string, value: string) => {
    setDraftSortOrders((prev) => ({ ...prev, [id]: value }));
  };

  const setDraftActiveValue = (id: string, value: boolean) => {
    setDraftActive((prev) => ({ ...prev, [id]: value }));
  };

  const createCategory = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const nextNameUz = newCategoryName.uz.trim();
    if (!nextNameUz) return;

    setIsCreating(true);

    try {
      const response = await fetch("/api/admin/categories", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: nextNameUz,
          nameI18n: { uz: nextNameUz, ru: nextNameUz },
          sortOrder: Number(newCategorySortOrder || 0),
          active: true,
        }),
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error ?? "Kategoriyani yaratib bo‘lmadi.");
      }

      setCategories((prev) =>
        [...prev, data.category].sort((a, b) => {
          if (a.active !== b.active) return a.active ? -1 : 1;
          if (a.sortOrder !== b.sortOrder) return a.sortOrder - b.sortOrder;
          return a.name.localeCompare(b.name, "uz");
        })
      );
      setDraftNames((prev) => ({
        ...prev,
        [data.category.id]: getTranslationDraft(
          data.category.nameI18n,
          data.category.name
        ),
      }));
      setDraftSortOrders((prev) => ({
        ...prev,
        [data.category.id]: String(data.category.sortOrder),
      }));
      setDraftActive((prev) => ({ ...prev, [data.category.id]: data.category.active }));
      setNewCategoryName({ uz: "", ru: "" });
      setNewCategorySortOrder("0");
      setError(null);
    } catch (createError) {
      setError(
        createError instanceof Error
          ? createError.message
          : "Kategoriyani yaratib bo‘lmadi."
      );
    } finally {
      setIsCreating(false);
    }
  };

  const saveCategory = async (category: AdminVenueCategory) => {
    const nextTranslation = draftNames[category.id] ?? getTranslationDraft(category.nameI18n, category.name);
    const nextNameUz = nextTranslation.uz.trim();
    const nextSortOrder = Number(draftSortOrders[category.id] ?? category.sortOrder);
    const nextActive = draftActive[category.id] ?? category.active;
    const currentTranslation = getTranslationDraft(category.nameI18n, category.name);

    if (
      !nextNameUz ||
      Number.isNaN(nextSortOrder) ||
      (nextNameUz === currentTranslation.uz &&
        nextSortOrder === category.sortOrder &&
        nextActive === category.active)
    ) {
      return;
    }

    setSavingId(category.id);

    try {
      const response = await fetch(`/api/admin/categories/${category.id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: nextNameUz,
          nameI18n: { uz: nextNameUz, ru: nextNameUz },
          sortOrder: nextSortOrder,
          active: nextActive,
        }),
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error ?? "Kategoriyani yangilab bo‘lmadi.");
      }

      setCategories((prev) =>
        prev
          .map((entry) => (entry.id === category.id ? data.category : entry))
          .sort((a, b) => {
            if (a.active !== b.active) return a.active ? -1 : 1;
            if (a.sortOrder !== b.sortOrder) return a.sortOrder - b.sortOrder;
            return a.name.localeCompare(b.name, "uz");
          })
      );
      setDraftNames((prev) => ({
        ...prev,
        [category.id]: getTranslationDraft(
          data.category.nameI18n,
          data.category.name
        ),
      }));
      setDraftSortOrders((prev) => ({
        ...prev,
        [category.id]: String(data.category.sortOrder),
      }));
      setDraftActive((prev) => ({ ...prev, [category.id]: data.category.active }));
      setError(null);
    } catch (saveError) {
      setError(
        saveError instanceof Error
          ? saveError.message
          : "Kategoriyani yangilab bo‘lmadi."
      );
    } finally {
      setSavingId(null);
    }
  };

  const deleteCategory = async (category: AdminVenueCategory) => {
    if (category.venueCount > 0) {
      setError("Avval bu turni joylardan olib tashlang, keyin o‘chiring.");
      return;
    }

    setDeletingId(category.id);

    try {
      const response = await fetch(`/api/admin/categories/${category.id}`, {
        method: "DELETE",
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error ?? "Kategoriyani o‘chirib bo‘lmadi.");
      }

      setCategories((prev) => prev.filter((entry) => entry.id !== category.id));
      setDraftNames((prev) => {
        const next = { ...prev };
        delete next[category.id];
        return next;
      });
      setDraftSortOrders((prev) => {
        const next = { ...prev };
        delete next[category.id];
        return next;
      });
      setDraftActive((prev) => {
        const next = { ...prev };
        delete next[category.id];
        return next;
      });
      setError(null);
    } catch (deleteError) {
      setError(
        deleteError instanceof Error
          ? deleteError.message
          : "Kategoriyani o‘chirib bo‘lmadi."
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
        <h2 className="m-0 text-h2 font-outfit text-txt-primary">Joy turlari</h2>
        <p className="m-0 text-body-sm text-txt-placeholder font-jakarta">
          Turlar endi bazadan boshqariladi va joy formasi, filtrlar hamda analitikada ishlatiladi.
        </p>
      </div>

      <form
        onSubmit={(event) => void createCategory(event)}
        className="bg-white rounded-2xl border border-line-dark p-4 sm:p-5"
      >
        <div className="grid gap-3 lg:grid-cols-[1fr_180px_auto] lg:items-end">
          <div>
            <label className="text-caption font-semibold text-txt-muted font-jakarta mb-1.5 block">
              O‘zbekcha nom
            </label>
            <input
              value={newCategoryName.uz}
              onChange={(event) =>
                setNewCategoryName((prev) => ({ ...prev, uz: event.target.value }))
              }
              placeholder="Masalan, Tom maydoni"
              className="w-full px-4 py-3 rounded-xl border-[1.5px] border-line-dark text-body font-jakarta text-txt-primary outline-none focus:border-navy transition-colors"
            />
          </div>
          <div>
            <label className="text-caption font-semibold text-txt-muted font-jakarta mb-1.5 block">
              Tartib
            </label>
            <input
              type="number"
              min="0"
              value={newCategorySortOrder}
              onChange={(event) => setNewCategorySortOrder(event.target.value)}
              className="w-full px-4 py-3 rounded-xl border-[1.5px] border-line-dark text-body font-jakarta text-txt-primary outline-none focus:border-navy transition-colors"
            />
          </div>
          <button
            type="submit"
            disabled={!newCategoryName.uz.trim() || isCreating}
            className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-navy text-white text-body-sm font-bold font-outfit border-none cursor-pointer hover:bg-navy-light transition-colors disabled:opacity-50 disabled:cursor-default"
          >
            {isCreating ? (
              <LoaderCircle size={16} className="animate-spin" />
            ) : (
              <Plus size={16} />
            )}
            {isCreating ? "Yaratilmoqda..." : "Qo‘shish"}
          </button>
        </div>
      </form>

      <div className="relative max-w-sm">
        <Search
          size={16}
          className="absolute left-3.5 top-1/2 -translate-y-1/2 text-txt-placeholder"
        />
        <input
          type="text"
          placeholder="Kategoriya qidirish..."
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          className="w-full h-10 pl-10 pr-4 rounded-xl border-[1.5px] border-line-dark bg-white text-body-sm font-jakarta text-txt-primary outline-none focus:border-navy transition-colors placeholder:text-txt-placeholder/50"
        />
      </div>

      <div className="bg-white rounded-2xl border border-line-dark overflow-hidden">
        <div className="px-5 py-3 border-b border-line-dark text-micro font-bold font-jakarta uppercase tracking-[0.12em] text-txt-placeholder">
          {filteredCategories.length} ta kategoriya
        </div>

        {isLoading ? (
          <div className="px-5 py-10 text-center text-body-sm text-txt-placeholder font-jakarta">
            Kategoriyalar yuklanmoqda...
          </div>
        ) : filteredCategories.length === 0 ? (
          <div className="px-5 py-10 text-center text-body-sm text-txt-placeholder font-jakarta">
            Kategoriya topilmadi.
          </div>
        ) : (
          <div className="divide-y divide-line-grid">
            {filteredCategories.map((category) => {
              const draftName = draftNames[category.id] ?? getTranslationDraft(category.nameI18n, category.name);
              const draftSortOrder = draftSortOrders[category.id] ?? String(category.sortOrder);
              const draftIsActive = draftActive[category.id] ?? category.active;
              const currentTranslation = getTranslationDraft(category.nameI18n, category.name);
              const isDirty =
                draftName.uz.trim() !== currentTranslation.uz ||
                Number(draftSortOrder) !== category.sortOrder ||
                draftIsActive !== category.active;
              const isSavingThis = savingId === category.id;
              const isDeletingThis = deletingId === category.id;
              const isEditing = editingId === category.id;

              return (
                <div key={category.id} className="px-5 py-3.5">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 min-w-10 items-center justify-center rounded-xl bg-surface-light border border-line-dark px-2 text-micro font-bold text-txt-muted font-jakarta tabular-nums">
                      {category.sortOrder}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-body-sm font-semibold text-txt-primary font-jakarta">
                          {currentTranslation.uz}
                        </span>
                        <span className="rounded-md bg-surface-light px-2 py-0.5 text-micro text-txt-placeholder font-jakarta">
                          {category.slug}
                        </span>
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-micro font-semibold font-jakarta ${
                            category.active
                              ? "bg-success-bg text-success"
                              : "bg-[#F5F6F8] text-txt-disabled"
                          }`}
                        >
                          {category.active ? <Eye size={10} /> : <EyeOff size={10} />}
                          {category.active ? "Faol" : "Yashirin"}
                        </span>
                        {isDirty && (
                          <span className="text-micro text-amber-500 font-bold font-jakarta">
                            (o‘zgargan)
                          </span>
                        )}
                      </div>
                      <div className="mt-1 text-micro text-txt-placeholder font-jakarta">
                        {category.venueCount} ta joy shu turdan foydalanmoqda
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => setEditingId(isEditing ? null : category.id)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-line-dark bg-white text-micro font-semibold text-txt-muted font-jakarta cursor-pointer hover:border-navy hover:text-navy transition-colors"
                      >
                        <Pencil size={12} />
                        {isEditing ? "Yopish" : "Tahrirlash"}
                      </button>
                      <button
                        type="button"
                        onClick={() => void deleteCategory(category)}
                        disabled={category.venueCount > 0 || isSavingThis || isDeletingThis}
                        className="inline-flex items-center justify-center w-8 h-8 rounded-lg border border-line-dark bg-white text-txt-placeholder cursor-pointer hover:border-danger/30 hover:text-danger transition-colors disabled:opacity-40 disabled:cursor-default"
                        title={
                          category.venueCount > 0
                            ? "Avval joy ichidan olib tashlang"
                            : "O‘chirish"
                        }
                      >
                        {isDeletingThis ? (
                          <LoaderCircle size={13} className="animate-spin" />
                        ) : (
                          <Trash2 size={13} />
                        )}
                      </button>
                    </div>
                  </div>

                  {isEditing && (
                    <div className="mt-3 pt-3 border-t border-line-grid grid gap-3 sm:grid-cols-2">
                      <div>
                        <label className="text-micro font-semibold text-txt-placeholder font-jakarta mb-1 block">
                          O‘zbekcha nom
                        </label>
                        <input
                          value={draftName.uz}
                          onChange={(event) => setDraftName(category.id, event.target.value)}
                          className="w-full min-w-0 px-3 py-2 rounded-xl border-[1.5px] border-line-dark text-body-sm font-jakarta text-txt-primary outline-none focus:border-navy transition-colors"
                        />
                      </div>
                      <div>
                        <label className="text-micro font-semibold text-txt-placeholder font-jakarta mb-1 block">
                          Tartib
                        </label>
                        <input
                          type="number"
                          min="0"
                          value={draftSortOrder}
                          onChange={(event) =>
                            setDraftSortOrder(category.id, event.target.value)
                          }
                          className="w-full min-w-0 px-3 py-2 rounded-xl border-[1.5px] border-line-dark text-body-sm font-jakarta text-txt-primary outline-none focus:border-navy transition-colors"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setDraftActiveValue(category.id, !draftIsActive)
                        }
                        className={`inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl border text-micro font-semibold font-jakarta transition-colors ${
                          draftIsActive
                            ? "border-success/20 bg-success-bg text-success"
                            : "border-line-dark bg-white text-txt-muted"
                        }`}
                      >
                        {draftIsActive ? <Eye size={12} /> : <EyeOff size={12} />}
                        {draftIsActive ? "Faol" : "Yashirin"}
                      </button>
                      <div className="sm:col-span-2 flex items-center gap-2 pt-1">
                        <button
                          type="button"
                          onClick={async () => {
                            await saveCategory(category);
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
                            setDraftName(category.id, currentTranslation.uz);
                            setDraftSortOrder(category.id, String(category.sortOrder));
                            setDraftActiveValue(category.id, category.active);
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
        O‘chirish faqat ishlatilmayotgan turlar uchun mumkin. Agar tur joylarga biriktirilgan bo‘lsa, avval ularni joy tahrirlash oynasida almashtiring.
      </div>
    </div>
  );
}
