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

interface AdminEventOption {
  id: string;
  name: string;
  nameI18n?: { uz: string; ru: string } | null;
  active: boolean;
  sortOrder: number;
  venueCount: number;
}

function getTranslationDraft(value: AdminEventOption["nameI18n"], fallback: string) {
  return {
    uz: value?.uz ?? fallback,
    ru: value?.ru ?? value?.uz ?? fallback,
  };
}

export default function EventOptionsPage() {
  const [eventOptions, setEventOptions] = useState<AdminEventOption[]>([]);
  const [draftNames, setDraftNames] = useState<Record<string, { uz: string; ru: string }>>({});
  const [draftSortOrders, setDraftSortOrders] = useState<Record<string, string>>({});
  const [draftActive, setDraftActive] = useState<Record<string, boolean>>({});
  const [search, setSearch] = useState("");
  const [newEventName, setNewEventName] = useState({ uz: "", ru: "" });
  const [newEventSortOrder, setNewEventSortOrder] = useState("0");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isCreating, setIsCreating] = useState(false);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isCancelled = false;

    const loadEventOptions = async () => {
      try {
        const response = await fetch("/api/admin/events", {
          method: "GET",
          cache: "no-store",
        });
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error ?? "Tadbir turlarini yuklab bo‘lmadi.");
        }

        if (isCancelled) return;

        const loadedEventOptions = data.eventOptions ?? [];
        setEventOptions(loadedEventOptions);
        setDraftNames(
          Object.fromEntries(
            loadedEventOptions.map((eventOption: AdminEventOption) => [
              eventOption.id,
              getTranslationDraft(eventOption.nameI18n, eventOption.name),
            ])
          )
        );
        setDraftSortOrders(
          Object.fromEntries(
            loadedEventOptions.map((eventOption: AdminEventOption) => [
              eventOption.id,
              String(eventOption.sortOrder),
            ])
          )
        );
        setDraftActive(
          Object.fromEntries(
            loadedEventOptions.map((eventOption: AdminEventOption) => [
              eventOption.id,
              eventOption.active,
            ])
          )
        );
        setError(null);
      } catch (loadError) {
        if (isCancelled) return;
        setError(
          loadError instanceof Error
            ? loadError.message
            : "Tadbir turlarini yuklab bo‘lmadi."
        );
      } finally {
        if (!isCancelled) {
          setIsLoading(false);
        }
      }
    };

    void loadEventOptions();

    return () => {
      isCancelled = true;
    };
  }, []);

  const filteredEventOptions = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return eventOptions;

    return eventOptions.filter((eventOption) => {
      const translation = getTranslationDraft(eventOption.nameI18n, eventOption.name);

      return [eventOption.name, translation.uz, translation.ru]
        .some((value) => value.toLowerCase().includes(query));
    });
  }, [eventOptions, search]);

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

  const setDraftSortOrder = (id: string, value: string) => {
    setDraftSortOrders((prev) => ({ ...prev, [id]: value }));
  };

  const setDraftActiveValue = (id: string, value: boolean) => {
    setDraftActive((prev) => ({ ...prev, [id]: value }));
  };

  const sortEventOptions = (items: AdminEventOption[]) =>
    [...items].sort((a, b) => {
      if (a.active !== b.active) return a.active ? -1 : 1;
      if (a.sortOrder !== b.sortOrder) return a.sortOrder - b.sortOrder;
      return a.name.localeCompare(b.name, "uz");
    });

  const createEventOption = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const nextNameUz = newEventName.uz.trim();
    if (!nextNameUz) return;

    setIsCreating(true);

    try {
      const response = await fetch("/api/admin/events", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: nextNameUz,
          nameI18n: {
            uz: nextNameUz,
            ru: newEventName.ru.trim() || nextNameUz,
          },
          sortOrder: Number(newEventSortOrder || 0),
          active: true,
        }),
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error ?? "Tadbir turini yaratib bo‘lmadi.");
      }

      setEventOptions((prev) => sortEventOptions([...prev, data.eventOption]));
      setDraftNames((prev) => ({
        ...prev,
        [data.eventOption.id]: getTranslationDraft(
          data.eventOption.nameI18n,
          data.eventOption.name
        ),
      }));
      setDraftSortOrders((prev) => ({
        ...prev,
        [data.eventOption.id]: String(data.eventOption.sortOrder),
      }));
      setDraftActive((prev) => ({
        ...prev,
        [data.eventOption.id]: data.eventOption.active,
      }));
      setNewEventName({ uz: "", ru: "" });
      setNewEventSortOrder("0");
      setError(null);
    } catch (createError) {
      setError(
        createError instanceof Error
          ? createError.message
          : "Tadbir turini yaratib bo‘lmadi."
      );
    } finally {
      setIsCreating(false);
    }
  };

  const saveEventOption = async (eventOption: AdminEventOption) => {
    const nextTranslation =
      draftNames[eventOption.id] ??
      getTranslationDraft(eventOption.nameI18n, eventOption.name);
    const nextNameUz = nextTranslation.uz.trim();
    const nextNameRu = nextTranslation.ru.trim() || nextNameUz;
    const nextSortOrder = Number(draftSortOrders[eventOption.id] ?? eventOption.sortOrder);
    const nextActive = draftActive[eventOption.id] ?? eventOption.active;
    const currentTranslation = getTranslationDraft(eventOption.nameI18n, eventOption.name);

    if (
      !nextNameUz ||
      Number.isNaN(nextSortOrder) ||
      (nextNameUz === currentTranslation.uz &&
        nextNameRu === currentTranslation.ru &&
        nextSortOrder === eventOption.sortOrder &&
        nextActive === eventOption.active)
    ) {
      return;
    }

    setSavingId(eventOption.id);

    try {
      const response = await fetch(`/api/admin/events/${eventOption.id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: nextNameUz,
          nameI18n: { uz: nextNameUz, ru: nextNameRu },
          sortOrder: nextSortOrder,
          active: nextActive,
        }),
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error ?? "Tadbir turini yangilab bo‘lmadi.");
      }

      setEventOptions((prev) =>
        sortEventOptions(
          prev.map((entry) => (entry.id === eventOption.id ? data.eventOption : entry))
        )
      );
      setDraftNames((prev) => ({
        ...prev,
        [eventOption.id]: getTranslationDraft(
          data.eventOption.nameI18n,
          data.eventOption.name
        ),
      }));
      setDraftSortOrders((prev) => ({
        ...prev,
        [eventOption.id]: String(data.eventOption.sortOrder),
      }));
      setDraftActive((prev) => ({
        ...prev,
        [eventOption.id]: data.eventOption.active,
      }));
      setError(null);
    } catch (saveError) {
      setError(
        saveError instanceof Error
          ? saveError.message
          : "Tadbir turini yangilab bo‘lmadi."
      );
    } finally {
      setSavingId(null);
    }
  };

  const deleteEventOption = async (eventOption: AdminEventOption) => {
    if (eventOption.active) {
      setError("Avval tadbir turini Yashirin qilib saqlang, keyin o‘chiring.");
      return;
    }

    if (eventOption.venueCount > 0) {
      setError("Avval bu tadbir turini joylardan olib tashlang, keyin o‘chiring.");
      return;
    }

    setDeletingId(eventOption.id);

    try {
      const response = await fetch(`/api/admin/events/${eventOption.id}`, {
        method: "DELETE",
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error ?? "Tadbir turini o‘chirib bo‘lmadi.");
      }

      setEventOptions((prev) => prev.filter((entry) => entry.id !== eventOption.id));
      setDraftNames((prev) => {
        const next = { ...prev };
        delete next[eventOption.id];
        return next;
      });
      setDraftSortOrders((prev) => {
        const next = { ...prev };
        delete next[eventOption.id];
        return next;
      });
      setDraftActive((prev) => {
        const next = { ...prev };
        delete next[eventOption.id];
        return next;
      });
      setError(null);
    } catch (deleteError) {
      setError(
        deleteError instanceof Error
          ? deleteError.message
          : "Tadbir turini o‘chirib bo‘lmadi."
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
        <h2 className="m-0 text-h2 font-outfit text-txt-primary">Tadbir turlari</h2>
        <p className="m-0 text-body-sm text-txt-placeholder font-jakarta">
          Venue ichidagi “Mos tadbirlar” ro‘yxati shu yerdan boshqariladi.
        </p>
      </div>

      <form
        onSubmit={(event) => void createEventOption(event)}
        className="bg-white rounded-2xl border border-line-dark p-4 sm:p-5"
      >
        <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_120px_auto] md:items-end">
          <div>
            <label className="text-caption font-semibold text-txt-muted font-jakarta mb-1.5 block">
              O‘zbekcha nom
            </label>
            <input
              value={newEventName.uz}
              onChange={(event) =>
                setNewEventName((prev) => ({ ...prev, uz: event.target.value }))
              }
              placeholder="Masalan, Seminar"
              className="w-full px-4 py-3 rounded-xl border-[1.5px] border-line-dark text-body font-jakarta text-txt-primary outline-none focus:border-navy transition-colors"
            />
          </div>
          <div>
            <label className="text-caption font-semibold text-txt-muted font-jakarta mb-1.5 block">
              Ruscha nom
            </label>
            <input
              value={newEventName.ru}
              onChange={(event) =>
                setNewEventName((prev) => ({ ...prev, ru: event.target.value }))
              }
              placeholder="Например, Семинар"
              className="w-full px-4 py-3 rounded-xl border-[1.5px] border-line-dark text-body font-jakarta text-txt-primary outline-none focus:border-navy transition-colors"
            />
          </div>
          <div>
            <label className="text-caption font-semibold text-txt-muted font-jakarta mb-1.5 block">
              Tartib
            </label>
            <input
              value={newEventSortOrder}
              onChange={(event) => setNewEventSortOrder(event.target.value)}
              inputMode="numeric"
              className="w-full px-4 py-3 rounded-xl border-[1.5px] border-line-dark text-body font-jakarta text-txt-primary outline-none focus:border-navy transition-colors"
            />
          </div>
          <button
            type="submit"
            disabled={!newEventName.uz.trim() || isCreating}
            className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-navy text-white text-body-sm font-bold font-outfit border-none cursor-pointer hover:bg-navy-light transition-colors disabled:opacity-50 disabled:cursor-default"
          >
            {isCreating ? (
              <LoaderCircle size={16} className="animate-spin" />
            ) : (
              <Plus size={16} />
            )}
            {isCreating ? "Yaratilmoqda..." : "Tadbir turi qo‘shish"}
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
          placeholder="Tadbir turi qidirish..."
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          className="w-full h-10 pl-10 pr-4 rounded-xl border-[1.5px] border-line-dark bg-white text-body-sm font-jakarta text-txt-primary outline-none focus:border-navy transition-colors placeholder:text-txt-placeholder/50"
        />
      </div>

      <div className="bg-white rounded-2xl border border-line-dark overflow-hidden">
        <div className="px-5 py-3 border-b border-line-dark text-micro font-bold font-jakarta uppercase tracking-[0.12em] text-txt-placeholder">
          {filteredEventOptions.length} ta tadbir turi
        </div>

        {isLoading ? (
          <div className="px-5 py-10 text-center text-body-sm text-txt-placeholder font-jakarta">
            Tadbir turlari yuklanmoqda...
          </div>
        ) : filteredEventOptions.length === 0 ? (
          <div className="px-5 py-10 text-center text-body-sm text-txt-placeholder font-jakarta">
            Tadbir turi topilmadi.
          </div>
        ) : (
          <div className="divide-y divide-line-grid">
            {filteredEventOptions.map((eventOption) => {
              const draftValue =
                draftNames[eventOption.id] ??
                getTranslationDraft(eventOption.nameI18n, eventOption.name);
              const draftSortOrder = draftSortOrders[eventOption.id] ?? String(eventOption.sortOrder);
              const draftActiveValue = draftActive[eventOption.id] ?? eventOption.active;
              const currentTranslation = getTranslationDraft(eventOption.nameI18n, eventOption.name);
              const isDirty =
                draftValue.uz.trim() !== currentTranslation.uz ||
                draftValue.ru.trim() !== currentTranslation.ru ||
                Number(draftSortOrder) !== eventOption.sortOrder ||
                draftActiveValue !== eventOption.active;
              const isSavingThis = savingId === eventOption.id;
              const isDeletingThis = deletingId === eventOption.id;
              const isEditing = editingId === eventOption.id;
              const deleteDisabled =
                eventOption.active ||
                eventOption.venueCount > 0 ||
                isSavingThis ||
                isDeletingThis;
              const deleteTitle = eventOption.active
                ? "Avval Yashirin qilib saqlang"
                : eventOption.venueCount > 0
                  ? "Avval joy ichidan olib tashlang"
                  : "O‘chirish";

              return (
                <div key={eventOption.id} className="px-5 py-3.5">
                  <div className="flex items-start gap-3">
                    <div className={`mt-0.5 flex h-10 w-10 items-center justify-center rounded-xl border shrink-0 ${draftActiveValue ? "border-success/30 bg-success/10 text-success" : "border-line-dark bg-surface-light text-txt-placeholder"}`}>
                      {draftActiveValue ? <Eye size={16} /> : <EyeOff size={16} />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <span className="text-body-sm font-semibold text-txt-primary font-jakarta">
                        {currentTranslation.uz}
                      </span>
                      <span className="block text-caption text-txt-placeholder font-jakarta mt-0.5">
                        {currentTranslation.ru}
                      </span>
                      <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1">
                        <span className="text-micro text-txt-placeholder font-jakarta">
                          {eventOption.venueCount} ta joy
                        </span>
                        <span className="text-micro text-txt-placeholder font-jakarta">
                          tartib: {eventOption.sortOrder}
                        </span>
                        {!eventOption.active && (
                          <span className="text-micro text-amber-600 font-bold font-jakarta">
                            yashirin
                          </span>
                        )}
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
                        onClick={() => setEditingId(isEditing ? null : eventOption.id)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-line-dark bg-white text-micro font-semibold text-txt-muted font-jakarta cursor-pointer hover:border-navy hover:text-navy transition-colors"
                      >
                        <Pencil size={12} />
                        {isEditing ? "Yopish" : "Tahrirlash"}
                      </button>
                      <button
                        type="button"
                        onClick={() => void deleteEventOption(eventOption)}
                        disabled={deleteDisabled}
                        className="inline-flex items-center justify-center w-8 h-8 rounded-lg border border-line-dark bg-white text-txt-placeholder cursor-pointer hover:border-danger/30 hover:text-danger transition-colors disabled:opacity-40 disabled:cursor-default"
                        title={deleteTitle}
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
                    <div className="mt-3 pt-3 border-t border-line-grid space-y-3">
                      <div className="grid gap-3 md:grid-cols-2">
                        <div className="min-w-0">
                          <label className="text-micro font-semibold text-txt-placeholder font-jakarta mb-1 block">
                            O‘zbekcha nom
                          </label>
                          <input
                            value={draftValue.uz}
                            onChange={(event) => setDraftName(eventOption.id, "uz", event.target.value)}
                            className="w-full min-w-0 px-3 py-2 rounded-xl border-[1.5px] border-line-dark text-body-sm font-jakarta text-txt-primary outline-none focus:border-navy transition-colors"
                          />
                        </div>
                        <div className="min-w-0">
                          <label className="text-micro font-semibold text-txt-placeholder font-jakarta mb-1 block">
                            Ruscha nom
                          </label>
                          <input
                            value={draftValue.ru}
                            onChange={(event) => setDraftName(eventOption.id, "ru", event.target.value)}
                            className="w-full min-w-0 px-3 py-2 rounded-xl border-[1.5px] border-line-dark text-body-sm font-jakarta text-txt-primary outline-none focus:border-navy transition-colors"
                          />
                        </div>
                      </div>
                      <div className="grid gap-3 md:grid-cols-[140px_auto]">
                        <div>
                          <label className="text-micro font-semibold text-txt-placeholder font-jakarta mb-1 block">
                            Tartib
                          </label>
                          <input
                            value={draftSortOrder}
                            onChange={(event) => setDraftSortOrder(eventOption.id, event.target.value)}
                            inputMode="numeric"
                            className="w-full px-3 py-2 rounded-xl border-[1.5px] border-line-dark text-body-sm font-jakarta text-txt-primary outline-none focus:border-navy transition-colors"
                          />
                        </div>
                        <div className="flex items-end">
                          <button
                            type="button"
                            onClick={() => setDraftActiveValue(eventOption.id, !draftActiveValue)}
                            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl border text-body-sm font-semibold font-jakarta transition-colors ${
                              draftActiveValue
                                ? "border-success/30 bg-success/10 text-success"
                                : "border-line-dark bg-white text-txt-muted hover:border-navy hover:text-navy"
                            }`}
                          >
                            {draftActiveValue ? <Eye size={14} /> : <EyeOff size={14} />}
                            {draftActiveValue ? "Faol" : "Yashirin"}
                          </button>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 pt-1">
                        <button
                          type="button"
                          onClick={async () => {
                            await saveEventOption(eventOption);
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
                              [eventOption.id]: currentTranslation,
                            }));
                            setDraftSortOrders((prev) => ({
                              ...prev,
                              [eventOption.id]: String(eventOption.sortOrder),
                            }));
                            setDraftActive((prev) => ({
                              ...prev,
                              [eventOption.id]: eventOption.active,
                            }));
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
        O‘chirish faqat yashirin va ishlatilmayotgan tadbir turlari uchun mumkin. Agar tadbir turi faol bo‘lsa, avval uni Yashirin qilib saqlang; venue ichida tanlangan bo‘lsa, avval uni joy tahrirlash oynasida olib tashlang.
      </div>
    </div>
  );
}
