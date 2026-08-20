"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ExternalLink, Loader2, LoaderCircle, Search, Star, X } from "lucide-react";

type ReviewStatus = "PENDING" | "APPROVED" | "REJECTED";

interface AdminReview {
  id: string;
  venueId: number;
  venueName: string;
  venueSlug: string;
  name: string;
  phone: string | null;
  rating: number;
  text: string;
  dateLabel: string;
  status: ReviewStatus;
  sourcePath: string | null;
  createdAt: string;
}

async function readJsonResponse(response: Response) {
  const text = await response.text();
  if (!text) {
    return null;
  }

  try {
    return JSON.parse(text) as {
      error?: string;
      reviews?: AdminReview[];
      review?: AdminReview;
    };
  } catch {
    return null;
  }
}

function formatDate(value: string) {
  return new Date(value).toLocaleString("uz-UZ", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function getStatusMeta(status: ReviewStatus) {
  switch (status) {
    case "APPROVED":
      return {
        label: "Tasdiqlangan",
        className: "bg-success-bg text-success",
      };
    case "REJECTED":
      return {
        label: "Rad etilgan",
        className: "bg-danger/10 text-danger",
      };
    default:
      return {
        label: "Kutilmoqda",
        className: "bg-navy/10 text-navy",
      };
  }
}

export default function AdminReviewsPage() {
  const router = useRouter();
  const [reviews, setReviews] = useState<AdminReview[]>([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<ReviewStatus | "ALL">("ALL");
  const [isLoading, setIsLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadReviews = async () => {
    try {
      const response = await fetch("/api/admin/reviews", {
        method: "GET",
        cache: "no-store",
      });

      if (response.status === 401) {
        router.replace("/admin/login?next=/admin/reviews");
        return;
      }

      const data = await readJsonResponse(response);
      if (!response.ok) {
        throw new Error(data?.error ?? "Sharhlarni yuklab bo‘lmadi.");
      }

      setReviews(data?.reviews ?? []);
      setError(null);
    } catch (loadError) {
      setError(
        loadError instanceof Error
          ? loadError.message
          : "Sharhlarni yuklab bo‘lmadi."
      );
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    void loadReviews();
  }, []);

  const filteredReviews = useMemo(() => {
    const query = search.trim().toLowerCase();

    return reviews.filter((review) => {
      const matchesStatus =
        statusFilter === "ALL" ? true : review.status === statusFilter;
      if (!matchesStatus) {
        return false;
      }

      if (!query) {
        return true;
      }

      return [
        review.venueName,
        review.name,
        review.phone ?? "",
        review.text,
        review.sourcePath ?? "",
      ]
        .join(" ")
        .toLowerCase()
        .includes(query);
    });
  }, [reviews, search, statusFilter]);

  const updateStatus = async (id: string, status: ReviewStatus) => {
    setUpdatingId(id);

    try {
      const response = await fetch(`/api/admin/reviews/${id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ status }),
      });

      if (response.status === 401) {
        router.replace("/admin/login?next=/admin/reviews");
        return;
      }

      const data = await readJsonResponse(response);
      if (!response.ok) {
        throw new Error(data?.error ?? "Sharh statusini saqlab bo‘lmadi.");
      }

      setReviews((prev) =>
        prev.map((review) => (review.id === id ? data?.review ?? review : review))
      );
      setError(null);
    } catch (updateError) {
      setError(
        updateError instanceof Error
          ? updateError.message
          : "Sharh statusini saqlab bo‘lmadi."
      );
    } finally {
      setUpdatingId(null);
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

      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <div className="flex-1">
          <h2 className="m-0 text-h2 font-outfit text-txt-primary">
            Sharhlar
          </h2>
          <p className="m-0 mt-0.5 text-body-sm text-txt-placeholder font-jakarta">
            Jami {reviews.length} ta sharh
          </p>
        </div>

        <div className="relative w-full lg:w-[280px]">
          <Search
            size={16}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-txt-placeholder"
          />
          <input
            type="text"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Sharh ichidan qidirish..."
            className="w-full h-10 pl-10 pr-4 rounded-xl border-[1.5px] border-line-dark bg-white text-body-sm font-jakarta text-txt-primary outline-none focus:border-navy transition-colors placeholder:text-txt-placeholder/50"
          />
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {[
          { value: "ALL" as const, label: "Barchasi" },
          { value: "PENDING" as const, label: "Kutilmoqda" },
          { value: "APPROVED" as const, label: "Tasdiqlangan" },
          { value: "REJECTED" as const, label: "Rad etilgan" },
        ].map((item) => (
          <button
            key={item.value}
            onClick={() => setStatusFilter(item.value)}
            className={`h-9 px-3.5 rounded-lg border-[1.5px] text-body-sm font-medium font-jakarta cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy/30 ${
              statusFilter === item.value
                ? "bg-navy border-navy text-white"
                : "bg-white border-line-dark text-txt-muted hover:border-navy hover:text-navy"
            }`}
            type="button"
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="space-y-4">
        {isLoading && (
          <div className="bg-white rounded-xl border border-line-dark px-5 py-16 flex flex-col items-center gap-3">
            <Loader2 size={24} className="text-navy/30 animate-spin" />
            <p className="m-0 text-body-sm text-txt-placeholder font-jakarta">Sharhlar yuklanmoqda...</p>
          </div>
        )}

        {!isLoading && filteredReviews.length === 0 && (
          <div className="bg-white rounded-xl border border-line-dark px-5 py-10 text-center text-body-sm text-txt-placeholder font-jakarta">
            Sharhlar topilmadi.
          </div>
        )}

        {filteredReviews.map((review) => {
          const statusMeta = getStatusMeta(review.status);

          return (
            <div
              key={review.id}
              className="bg-white rounded-2xl border border-line-dark p-5"
            >
              <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                <div className="space-y-3 flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-body font-semibold text-txt-primary font-outfit">
                      {review.venueName}
                    </span>
                    <span
                      className={`inline-flex items-center rounded-full px-2 py-0.5 text-micro font-semibold font-jakarta ${statusMeta.className}`}
                    >
                      {statusMeta.label}
                    </span>
                    <Link
                      href={`/uz/joylar/${review.venueSlug}`}
                      target="_blank"
                      className="inline-flex items-center gap-1 text-micro text-navy hover:text-navy-light transition-colors font-jakarta"
                    >
                      Saytda ochish
                      <ExternalLink size={11} />
                    </Link>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 text-caption text-txt-placeholder font-jakarta">
                    <span>{review.name}</span>
                    {review.phone && <span>{review.phone}</span>}
                    <span>{formatDate(review.createdAt)}</span>
                    {review.sourcePath && <span>{review.sourcePath}</span>}
                  </div>

                  <div className="flex items-center gap-1.5">
                    {[1, 2, 3, 4, 5].map((value) => (
                      <Star
                        key={value}
                        size={14}
                        fill={value <= review.rating ? "#C9A96E" : "none"}
                        color={value <= review.rating ? "#C9A96E" : "#D5DAE3"}
                        strokeWidth={1.7}
                      />
                    ))}
                  </div>

                  <div className="rounded-xl bg-surface-light px-4 py-3 text-body-sm text-txt-primary font-jakarta leading-[1.7] whitespace-pre-wrap">
                    {review.text}
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 lg:w-[220px] lg:justify-end">
                  <button
                    onClick={() => void updateStatus(review.id, "APPROVED")}
                    disabled={
                      updatingId === review.id || review.status === "APPROVED"
                    }
                    className="h-10 inline-flex items-center justify-center gap-2 px-4 rounded-xl bg-success text-white text-body-sm font-semibold font-jakarta border-none cursor-pointer hover:bg-success-dark transition-colors disabled:opacity-60 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-success/30"
                    type="button"
                  >
                    {updatingId === review.id ? (
                      <LoaderCircle size={14} className="animate-spin" />
                    ) : null}
                    Tasdiqlash
                  </button>
                  <button
                    onClick={() => void updateStatus(review.id, "REJECTED")}
                    disabled={
                      updatingId === review.id || review.status === "REJECTED"
                    }
                    className="h-10 inline-flex items-center justify-center gap-2 px-4 rounded-xl border-[1.5px] border-danger/25 bg-white text-danger text-body-sm font-semibold font-jakarta cursor-pointer hover:bg-danger/5 transition-colors disabled:opacity-60 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-danger/30"
                    type="button"
                  >
                    Rad etish
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
