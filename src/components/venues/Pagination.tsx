"use client";

import { useMemo } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { usePublicLocale } from "@/components/i18n/LocaleProvider";

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

function getVisiblePages(current: number, total: number): number[] {
  if (total <= 5) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }
  if (current <= 3) {
    return [1, 2, 3, 4, 5];
  }
  if (current >= total - 2) {
    return Array.from({ length: 5 }, (_, i) => total - 4 + i);
  }
  return [current - 2, current - 1, current, current + 1, current + 2];
}

const pageBtn =
  "w-11 h-11 rounded-xl border-[1.5px] text-body-sm font-semibold font-jakarta focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy/20 transition-colors [touch-action:manipulation] [-webkit-tap-highlight-color:transparent] inline-flex items-center justify-center shrink-0";

const pageBtnIdle =
  "bg-white border-line-dark text-txt-muted hover:border-navy hover:text-navy";

const pageBtnActive = "bg-navy border-navy text-white";

export default function Pagination({
  currentPage,
  totalPages,
  onPageChange,
}: PaginationProps) {
  const locale = usePublicLocale();

  const copy =
    locale === "uz"
      ? {
          previous: "Oldingi",
          next: "Keyingi",
          page: "Sahifa",
          pagination: "Sahifalash",
        }
      : {
          previous: "Назад",
          next: "Вперёд",
          page: "Страница",
          pagination: "Пагинация",
        };

  const visiblePages = useMemo(
    () => getVisiblePages(currentPage, totalPages),
    [currentPage, totalPages]
  );

  if (totalPages <= 1) return null;

  const showLeadingEllipsis = visiblePages[0] > 2;
  const showTrailingEllipsis =
    visiblePages[visiblePages.length - 1] < totalPages - 1;

  return (
    <nav className="w-full max-w-[680px]" aria-label={copy.pagination}>
      <div className="flex items-center justify-center gap-1.5 sm:gap-2">
        {/* Prev */}
        <button
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage === 1}
          aria-label={`${copy.previous} ${copy.page.toLowerCase()}`}
          className="h-11 pl-2.5 pr-3 sm:px-4 rounded-xl text-body-sm font-semibold font-jakarta inline-flex items-center justify-center gap-1 sm:gap-1.5 shrink-0 text-txt-muted border-[1.5px] border-line-dark bg-white enabled:hover:border-navy enabled:hover:text-navy disabled:opacity-40 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy/20 transition-colors [touch-action:manipulation] [-webkit-tap-highlight-color:transparent]"
        >
          <ChevronLeft size={16} />
          <span className="text-caption sm:text-body-sm">{copy.previous}</span>
        </button>

        {/* First page + leading ellipsis */}
        {visiblePages[0] > 1 && (
          <>
            <button
              onClick={() => onPageChange(1)}
              className={`${pageBtn} ${pageBtnIdle}`}
              aria-label={`${copy.page} 1`}
            >
              1
            </button>
            {showLeadingEllipsis && (
              <span className="w-4 sm:w-6 text-center text-txt-disabled font-jakarta select-none shrink-0">
                …
              </span>
            )}
          </>
        )}

        {/* Visible window */}
        {visiblePages.map((page) => (
          <button
            key={page}
            onClick={() => onPageChange(page)}
            aria-current={currentPage === page ? "page" : undefined}
            aria-label={`${copy.page} ${page}`}
            className={`${pageBtn} ${currentPage === page ? pageBtnActive : pageBtnIdle}`}
          >
            {page}
          </button>
        ))}

        {/* Trailing ellipsis + last page */}
        {visiblePages[visiblePages.length - 1] < totalPages && (
          <>
            {showTrailingEllipsis && (
              <span className="w-4 sm:w-6 text-center text-txt-disabled font-jakarta select-none shrink-0">
                …
              </span>
            )}
            <button
              onClick={() => onPageChange(totalPages)}
              className={`${pageBtn} ${pageBtnIdle}`}
              aria-label={`${copy.page} ${totalPages}`}
            >
              {totalPages}
            </button>
          </>
        )}

        {/* Next */}
        <button
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage === totalPages}
          aria-label={`${copy.next} ${copy.page.toLowerCase()}`}
          className="h-11 pl-3 pr-2.5 sm:px-4 rounded-xl text-body-sm font-semibold font-jakarta inline-flex items-center justify-center gap-1 sm:gap-1.5 shrink-0 text-txt-muted border-[1.5px] border-line-dark bg-white enabled:hover:border-navy enabled:hover:text-navy disabled:opacity-40 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy/20 transition-colors [touch-action:manipulation] [-webkit-tap-highlight-color:transparent]"
        >
          <span className="text-caption sm:text-body-sm">{copy.next}</span>
          <ChevronRight size={16} />
        </button>
      </div>
    </nav>
  );
}
