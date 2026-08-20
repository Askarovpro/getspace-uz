"use client";

import { useState } from "react";
import {
  X,
  ChevronDown,
  LayoutGrid,
  CalendarDays,
  Users,
  Sparkles,
  Palette,
  Check,
} from "lucide-react";
import { usePublicLocale } from "@/components/i18n/LocaleProvider";
import { getVenueOptionLabel } from "@/lib/data/venues";
import { FilterState, FilterSectionConfig } from "@/lib/types";
import { ICON } from "@/lib/icons";

interface FilterSidebarProps {
  selectedFilters: FilterState;
  sections: FilterSectionConfig[];
  activeCount: number;
  onToggleFilter: (section: keyof FilterState, value: string) => void;
  onReset: () => void;
  isMobile?: boolean;
  onApply?: () => void;
}

/* Section icon mapping */
const SECTION_ICONS: Record<string, React.ReactNode> = {
  category: <LayoutGrid size={ICON.sm} />,
  event: <CalendarDays size={ICON.sm} />,
  capacity: <Users size={ICON.sm} />,
  amenities: <Sparkles size={ICON.sm} />,
  style: <Palette size={ICON.sm} />,
};

/* How many items to show before "Show more" */
const COLLAPSE_THRESHOLD = 6;

/* ─── Collapsible Filter Section ─── */
function FilterSection({
  config,
  selected,
  onToggle,
  defaultOpen,
}: {
  config: FilterSectionConfig;
  selected: string[];
  onToggle: (val: string) => void;
  defaultOpen: boolean;
}) {
  const locale = usePublicLocale();
  const count = selected.length;
  const [open, setOpen] = useState(defaultOpen);
  const [expanded, setExpanded] = useState(false);

  const showExpandToggle = config.options.length > COLLAPSE_THRESHOLD;
  const visibleOptions =
    !open ? [] : expanded ? config.options : config.options.slice(0, COLLAPSE_THRESHOLD);
  const hiddenCount = config.options.length - COLLAPSE_THRESHOLD;

  const expandLabel =
    locale === "uz"
      ? expanded
        ? "Kamroq"
        : `Yana ${hiddenCount} ta`
      : expanded
        ? "Меньше"
        : `Ещё ${hiddenCount}`;

  return (
    <div className="py-2 first:pt-0">
      {/* Section header — clickable to toggle */}
      <button
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center gap-2 py-1.5 px-0 bg-transparent border-none cursor-pointer group text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy/20 rounded"
      >
        <span className="text-txt-lighter group-hover:text-navy transition-colors shrink-0">
          {SECTION_ICONS[config.key]}
        </span>
        <span className="flex-1 text-[12px] font-semibold text-txt-secondary font-jakarta uppercase tracking-wide leading-none">
          {config.label}
        </span>
        {count > 0 && (
          <span className="bg-navy text-white text-[9px] font-bold min-w-[18px] h-[18px] rounded-full flex items-center justify-center tabular-nums px-1">
            {count}
          </span>
        )}
        <ChevronDown
          size={ICON.xs}
          className={`text-txt-placeholder transition-transform duration-200 shrink-0 ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      {/* Options — collapsible */}
      <div
        className={`overflow-hidden transition-all duration-200 ease-out ${
          open ? "max-h-[500px] opacity-100 mt-1.5" : "max-h-0 opacity-0"
        }`}
      >
        {config.key === "capacity" ? (
          /* Capacity — horizontal segmented row */
          <div className="flex flex-wrap gap-1">
            {config.options.map((opt) => {
              const active = selected.includes(opt);
              const label = getVenueOptionLabel("capacity", opt, locale);
              return (
                <button
                  key={opt}
                  onClick={() => onToggle(opt)}
                  aria-pressed={active}
                  className={`flex-1 min-w-[52px] px-1.5 py-[6px] rounded-lg border text-[11px] font-jakarta font-semibold leading-none text-center cursor-pointer transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy/20 ${
                    active
                      ? "bg-navy border-navy text-white shadow-sm"
                      : "bg-surface-card border-line text-txt-muted hover:border-navy/30 hover:text-navy"
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        ) : (
          /* Standard — pill chips */
          <div className="flex flex-wrap gap-1">
            {visibleOptions.map((opt) => {
              const active = selected.includes(opt);
              const label =
                config.key === "event" || config.key === "style"
                  ? getVenueOptionLabel(config.key, opt, locale)
                  : opt;
              return (
                <button
                  key={opt}
                  onClick={() => onToggle(opt)}
                  aria-pressed={active}
                  className={`inline-flex items-center gap-1 px-2.5 py-[5px] rounded-lg border cursor-pointer text-[11px] font-jakarta font-medium leading-none transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy/20 ${
                    active
                      ? "bg-navy border-navy text-white shadow-sm"
                      : "bg-white border-line text-txt-muted hover:border-navy/30 hover:text-navy"
                  }`}
                >
                  {active && <Check size={10} strokeWidth={3} className="shrink-0" />}
                  {label}
                </button>
              );
            })}

            {/* Show more / less toggle */}
            {showExpandToggle && (
              <button
                onClick={() => setExpanded((e) => !e)}
                className="px-2 py-[5px] text-[10px] font-jakarta font-semibold text-navy/70 hover:text-navy bg-transparent border-none cursor-pointer transition-colors"
              >
                {expandLabel}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

/* ─── Active Filters Summary (removable chips) ─── */
function ActiveChips({
  selectedFilters,
  sections,
  onToggleFilter,
  onReset,
}: {
  selectedFilters: FilterState;
  sections: FilterSectionConfig[];
  onToggleFilter: (section: keyof FilterState, value: string) => void;
  onReset: () => void;
}) {
  const locale = usePublicLocale();
  const chips: { section: keyof FilterState; value: string; label: string }[] = [];

  for (const s of sections) {
    for (const val of selectedFilters[s.key]) {
      const label =
        s.key === "event" || s.key === "style" || s.key === "capacity"
          ? getVenueOptionLabel(s.key, val, locale)
          : val;
      chips.push({ section: s.key, value: val, label });
    }
  }

  if (chips.length === 0) return null;

  const clearLabel = locale === "uz" ? "Hammasini tozalash" : "Очистить все";

  return (
    <div className="pb-2.5 mb-1 border-b border-line/60">
      <div className="flex flex-wrap gap-1">
        {chips.map((c) => (
          <button
            key={`${c.section}-${c.value}`}
            onClick={() => onToggleFilter(c.section, c.value)}
            className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-navy/8 text-navy text-[10px] font-jakarta font-semibold leading-none cursor-pointer border-none hover:bg-navy/15 transition-colors group"
          >
            {c.label}
            <X
              size={9}
              strokeWidth={3}
              className="opacity-50 group-hover:opacity-100 transition-opacity"
            />
          </button>
        ))}
        {chips.length > 1 && (
          <button
            onClick={onReset}
            className="px-2 py-1 text-[10px] font-jakarta font-semibold text-danger bg-transparent border-none cursor-pointer hover:text-danger/80 transition-colors"
          >
            {clearLabel}
          </button>
        )}
      </div>
    </div>
  );
}

/* ─── Filter Content (shared between desktop & mobile) ─── */
function FilterContent({
  selectedFilters,
  sections,
  activeCount,
  onToggleFilter,
  onReset,
}: Omit<FilterSidebarProps, "isMobile" | "onApply">) {
  const locale = usePublicLocale();
  const copy =
    locale === "uz"
      ? { reset: "Tozalash", filters: "Filtrlar" }
      : { reset: "Сбросить", filters: "Фильтры" };

  return (
    <>
      {/* Header row */}
      <div className="flex items-center justify-between pb-2 border-b border-line mb-0.5">
        <span className="text-[13px] font-bold text-txt-secondary font-outfit tracking-tight">
          {copy.filters}
        </span>
        {activeCount > 0 && (
          <button
            onClick={onReset}
            className="flex items-center gap-1 bg-transparent border-none cursor-pointer text-[11px] font-jakarta font-medium text-navy hover:text-navy-light transition-colors duration-150 p-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy/30 rounded"
          >
            <X size={11} strokeWidth={2.5} aria-hidden="true" />
            {copy.reset} ({activeCount})
          </button>
        )}
      </div>

      {/* Active filter chips */}
      {activeCount > 0 && (
        <div className="mt-2">
          <ActiveChips
            selectedFilters={selectedFilters}
            sections={sections}
            onToggleFilter={onToggleFilter}
            onReset={onReset}
          />
        </div>
      )}

      {/* Filter sections — collapsible, with smart defaults */}
      <div className="divide-y divide-line/40">
        {sections.map((s, i) => (
          <FilterSection
            key={s.key}
            config={s}
            selected={selectedFilters[s.key]}
            onToggle={(val) => onToggleFilter(s.key, val)}
            defaultOpen={i < 3}
          />
        ))}
      </div>
    </>
  );
}

/* ─── Main Export ─── */
export default function FilterSidebar({
  selectedFilters,
  sections,
  activeCount,
  onToggleFilter,
  onReset,
  isMobile = false,
}: FilterSidebarProps) {
  if (isMobile) {
    return (
      <FilterContent
        selectedFilters={selectedFilters}
        sections={sections}
        activeCount={activeCount}
        onToggleFilter={onToggleFilter}
        onReset={onReset}
      />
    );
  }

  return (
    <aside
      aria-label="Filters"
      className="w-[232px] shrink-0 bg-white rounded-xl px-3.5 py-3 sticky top-[96px] max-h-[calc(100vh-112px)] overflow-y-auto overscroll-contain scrollbar-hide border border-line hidden lg:block"
    >
      <FilterContent
        selectedFilters={selectedFilters}
        sections={sections}
        activeCount={activeCount}
        onToggleFilter={onToggleFilter}
        onReset={onReset}
      />
    </aside>
  );
}
