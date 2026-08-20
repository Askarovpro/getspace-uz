"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Search,
  Phone,
  PhoneOutgoing,
  CalendarDays,
  Clock,
  Users,
  Inbox,
  CheckCircle2,
  ArrowRightCircle,
  RotateCcw,
  MapPin,
  Loader2,
  PhoneCall,
  CalendarClock,
  X,
} from "lucide-react";
import { STATUS_CONFIG, type Inquiry, type InquiryStatus } from "@/lib/data/admin";

/* ── Helpers ── */

function timeAgo(dateStr: string): string {
  const now = new Date();
  const date = new Date(dateStr);
  const diffMs = now.getTime() - date.getTime();
  const diffMin = Math.floor(diffMs / 60000);
  if (diffMin < 1) return "hozirgina";
  if (diffMin < 60) return `${diffMin} min oldin`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr} soat oldin`;
  const diffDay = Math.floor(diffHr / 24);
  if (diffDay < 7) return `${diffDay} kun oldin`;
  return date.toLocaleDateString("uz-UZ", { day: "numeric", month: "short" });
}

function formatEventDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString("uz-UZ", {
    day: "numeric",
    month: "long",
  });
}

/* ── Status tab config ── */

const STATUS_TABS: {
  value: InquiryStatus | "all";
  label: string;
  dotColor: string;
}[] = [
  { value: "all", label: "Barchasi", dotColor: "bg-txt-placeholder" },
  { value: "new", label: "Yangi", dotColor: "bg-blue-500" },
  { value: "in_progress", label: "Jarayonda", dotColor: "bg-amber-500" },
  { value: "done", label: "Yakunlangan", dotColor: "bg-success" },
];

/* ── Main component ── */

export default function InquiriesPage() {
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [statusFilter, setStatusFilter] = useState<InquiryStatus | "all">("all");
  const [search, setSearch] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const [updatingId, setUpdatingId] = useState<number | null>(null);

  useEffect(() => {
    let isCancelled = false;

    const loadInquiries = async () => {
      try {
        const response = await fetch("/api/admin/inquiries", {
          method: "GET",
          cache: "no-store",
        });
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error ?? "So'rovlarni yuklab bo'lmadi.");
        }

        if (isCancelled) return;

        setInquiries(data.inquiries ?? []);
        setError(null);
      } catch (loadError) {
        if (isCancelled) return;
        setError(
          loadError instanceof Error
            ? loadError.message
            : "So'rovlarni yuklab bo'lmadi."
        );
      } finally {
        if (!isCancelled) {
          setIsLoading(false);
        }
      }
    };

    void loadInquiries();

    return () => {
      isCancelled = true;
    };
  }, []);

  const filtered = useMemo(() => {
    let result = inquiries;
    if (statusFilter !== "all") result = result.filter((i) => i.status === statusFilter);
    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(
        (i) =>
          i.name.toLowerCase().includes(q) ||
          i.phone.includes(q) ||
          i.venueName.toLowerCase().includes(q)
      );
    }
    return result;
  }, [inquiries, statusFilter, search]);

  const changeStatus = async (id: number, status: InquiryStatus) => {
    setUpdatingId(id);
    try {
      const response = await fetch(`/api/admin/inquiries/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error ?? "Statusni yangilab bo'lmadi.");
      }

      setInquiries((prev) =>
        prev.map((inquiry) => (inquiry.id === id ? data.inquiry : inquiry))
      );
      setError(null);
    } catch (updateError) {
      setError(
        updateError instanceof Error
          ? updateError.message
          : "Statusni yangilab bo'lmadi."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const counts = {
    all: inquiries.length,
    new: inquiries.filter((i) => i.status === "new").length,
    in_progress: inquiries.filter((i) => i.status === "in_progress").length,
    done: inquiries.filter((i) => i.status === "done").length,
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
          <h2 className="m-0 text-h2 font-outfit text-txt-primary">So'rovlar</h2>
          <p className="m-0 text-body-sm text-txt-placeholder font-jakarta mt-1">
            {counts.new > 0 && (
              <span className="text-blue-600 font-semibold">{counts.new} ta yangi</span>
            )}
            {counts.new > 0 && counts.in_progress > 0 && <span className="text-line-muted mx-1.5">·</span>}
            {counts.in_progress > 0 && (
              <span className="text-amber-600 font-semibold">{counts.in_progress} ta jarayonda</span>
            )}
            {(counts.new > 0 || counts.in_progress > 0) && <span className="text-line-muted mx-1.5">·</span>}
            <span>{inquiries.length} ta jami</span>
          </p>
        </div>
      </div>

      {/* ═══ FILTER BAR ═══ */}
      <div className="bg-white rounded-xl border border-line-dark p-1.5 flex flex-col sm:flex-row sm:items-center gap-2">
        {/* Status tabs */}
        <div className="flex gap-0.5 flex-1">
          {STATUS_TABS.map(({ value, label, dotColor }) => {
            const active = statusFilter === value;
            const count = counts[value];
            return (
              <button
                key={value}
                onClick={() => setStatusFilter(value)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-caption font-jakarta font-semibold transition-all border-none cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy/30 ${
                  active
                    ? "bg-navy text-white shadow-[0_1px_3px_rgba(6,45,96,0.2)]"
                    : "bg-transparent text-txt-placeholder hover:bg-[#F5F6F8] hover:text-txt-muted"
                }`}
              >
                <span className={`w-2 h-2 rounded-full ${active ? "bg-white/60" : dotColor} transition-colors`} />
                {label}
                <span className={`tabular-nums text-micro ${active ? "text-white/50" : "text-txt-disabled"}`}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Search */}
        <div className="relative w-full sm:w-64">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-txt-placeholder" />
          <input
            type="text"
            placeholder="Qidirish..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full h-9 pl-9 pr-3 rounded-lg border border-line-dark bg-[#FAFBFC] text-caption font-jakarta text-txt-primary outline-none focus:border-navy focus:bg-white transition-all placeholder:text-txt-placeholder/50"
          />
        </div>
      </div>

      {/* ═══ INQUIRY LIST ═══ */}
      {isLoading ? (
        <div className="bg-white rounded-xl border border-line-dark px-5 py-16 flex flex-col items-center gap-3">
          <Loader2 size={24} className="text-navy/30 animate-spin" />
          <p className="m-0 text-body-sm text-txt-placeholder font-jakarta">So'rovlar yuklanmoqda...</p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white rounded-xl border border-line-dark px-5 py-16 flex flex-col items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-navy/[0.04] flex items-center justify-center">
            <Inbox size={22} className="text-txt-disabled" />
          </div>
          <div className="text-center">
            <p className="m-0 text-body-sm font-semibold text-txt-muted font-outfit">So'rov topilmadi</p>
            <p className="m-0 mt-1 text-caption text-txt-placeholder font-jakarta">
              {search.trim() ? "Qidiruv natijasi topilmadi" : "Yangi so'rovlar bu yerda paydo bo'ladi"}
            </p>
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-line-dark overflow-hidden">
          {/* Table header */}
          <div className="hidden md:grid grid-cols-[1fr_140px_130px_100px_180px] gap-3 px-5 py-2.5 border-b border-line-dark bg-[#FAFBFC]">
            <span className="text-micro font-bold font-jakarta uppercase tracking-[0.08em] text-txt-placeholder">Mijoz</span>
            <span className="text-micro font-bold font-jakarta uppercase tracking-[0.08em] text-txt-placeholder">Joy</span>
            <span className="text-micro font-bold font-jakarta uppercase tracking-[0.08em] text-txt-placeholder">Status</span>
            <span className="text-micro font-bold font-jakarta uppercase tracking-[0.08em] text-txt-placeholder">Vaqt</span>
            <span className="text-micro font-bold font-jakarta uppercase tracking-[0.08em] text-txt-placeholder text-right">Amallar</span>
          </div>

          <div className="divide-y divide-line-grid">
            {filtered.map((inq) => {
              const st = STATUS_CONFIG[inq.status];
              const isExpanded = expandedId === inq.id;
              const isUpdating = updatingId === inq.id;

              return (
                <div key={inq.id} className={`transition-colors ${isUpdating ? "opacity-60" : ""}`}>
                  {/* Main row */}
                  <div
                    className="grid grid-cols-1 md:grid-cols-[1fr_140px_130px_100px_180px] gap-2 md:gap-3 px-5 py-3.5 items-center cursor-pointer hover:bg-[#FAFBFC] transition-colors"
                    onClick={() => setExpandedId(isExpanded ? null : inq.id)}
                  >
                    {/* Client */}
                    <div className="flex items-center gap-3">
                      <div className={`w-9 h-9 rounded-full flex items-center justify-center text-caption font-bold font-outfit shrink-0 ${
                        inq.status === "new"
                          ? "bg-blue-100 text-blue-700"
                          : inq.status === "in_progress"
                            ? "bg-amber-100 text-amber-700"
                            : "bg-success-bg text-success-dark"
                      }`}>
                        {inq.name[0]?.toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-body-sm font-semibold text-txt-primary font-outfit truncate">{inq.name}</span>
                          {inq.type === "callback" && (
                            <PhoneCall size={12} className="text-purple-500 shrink-0" />
                          )}
                        </div>
                        <span className="text-micro text-txt-placeholder font-jakarta">{inq.phone}</span>
                      </div>
                    </div>

                    {/* Venue */}
                    <div className="hidden md:flex items-center gap-1.5 min-w-0">
                      <MapPin size={12} className="text-txt-disabled shrink-0" />
                      <span className="text-caption text-txt-muted font-jakarta truncate">{inq.venueName}</span>
                    </div>

                    {/* Status */}
                    <div className="hidden md:block">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-micro font-bold ${st.color} ${st.bg}`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${
                          inq.status === "new" ? "bg-blue-500" : inq.status === "in_progress" ? "bg-amber-500" : "bg-success"
                        }`} />
                        {st.label}
                      </span>
                    </div>

                    {/* Time */}
                    <div className="hidden md:flex items-center gap-1 text-micro text-txt-disabled font-jakarta">
                      <Clock size={11} />
                      <span>{timeAgo(inq.date)}</span>
                    </div>

                    {/* Actions */}
                    <div className="hidden md:flex items-center justify-end gap-1.5">
                      {inq.status === "new" && (
                        <button
                          onClick={(e) => { e.stopPropagation(); changeStatus(inq.id, "in_progress"); }}
                          disabled={isUpdating}
                          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-navy text-white text-micro font-bold font-jakarta border-none cursor-pointer hover:bg-navy-light transition-colors disabled:opacity-50"
                        >
                          {isUpdating ? <Loader2 size={12} className="animate-spin" /> : <ArrowRightCircle size={12} />}
                          Ishga olish
                        </button>
                      )}
                      {inq.status === "in_progress" && (
                        <button
                          onClick={(e) => { e.stopPropagation(); changeStatus(inq.id, "done"); }}
                          disabled={isUpdating}
                          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-success text-white text-micro font-bold font-jakarta border-none cursor-pointer hover:bg-success-dark transition-colors disabled:opacity-50"
                        >
                          {isUpdating ? <Loader2 size={12} className="animate-spin" /> : <CheckCircle2 size={12} />}
                          Yakunlash
                        </button>
                      )}
                      {inq.status === "done" && (
                        <button
                          onClick={(e) => { e.stopPropagation(); changeStatus(inq.id, "new"); }}
                          disabled={isUpdating}
                          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#F5F6F8] text-txt-muted text-micro font-bold font-jakarta border-none cursor-pointer hover:bg-[#ECEEF2] transition-colors disabled:opacity-50"
                        >
                          {isUpdating ? <Loader2 size={12} className="animate-spin" /> : <RotateCcw size={12} />}
                          Qayta ochish
                        </button>
                      )}
                      <a
                        href={`tel:${inq.phone.replace(/\s/g, "")}`}
                        onClick={(e) => e.stopPropagation()}
                        className="w-8 h-8 rounded-lg border border-line-dark bg-white flex items-center justify-center text-txt-placeholder hover:text-navy hover:border-navy transition-colors"
                        title="Qo'ng'iroq qilish"
                      >
                        <PhoneOutgoing size={13} />
                      </a>
                    </div>

                    {/* Mobile: status + time inline */}
                    <div className="flex md:hidden items-center gap-2 mt-1">
                      <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-micro font-bold ${st.color} ${st.bg}`}>
                        {st.label}
                      </span>
                      <span className="text-micro text-txt-disabled font-jakarta flex items-center gap-1">
                        <Clock size={10} /> {timeAgo(inq.date)}
                      </span>
                      <span className="text-micro text-txt-placeholder font-jakarta flex items-center gap-1 ml-auto">
                        <MapPin size={10} /> {inq.venueName}
                      </span>
                    </div>
                  </div>

                  {/* Expanded detail panel */}
                  {isExpanded && (
                    <div className="px-5 pb-4 pt-0">
                      <div className="ml-12 bg-[#FAFBFC] rounded-xl p-4 border border-line-dark/60 space-y-3">
                        {/* Detail grid */}
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                          <div>
                            <div className="text-micro text-txt-placeholder font-jakarta mb-0.5">Telefon</div>
                            <a href={`tel:${inq.phone.replace(/\s/g, "")}`} className="text-caption font-semibold text-navy font-jakarta hover:text-navy-light transition-colors">
                              {inq.phone}
                            </a>
                          </div>
                          <div>
                            <div className="text-micro text-txt-placeholder font-jakarta mb-0.5">Turi</div>
                            <div className="flex items-center gap-1 text-caption font-semibold text-txt-primary font-jakarta">
                              {inq.type === "callback" ? (
                                <><PhoneCall size={12} className="text-purple-500" /> Qo'ng'iroq</>
                              ) : (
                                <><CalendarClock size={12} className="text-blue-500" /> Bron</>
                              )}
                            </div>
                          </div>
                          {inq.guests && (
                            <div>
                              <div className="text-micro text-txt-placeholder font-jakarta mb-0.5">Mehmonlar</div>
                              <div className="flex items-center gap-1 text-caption font-semibold text-txt-primary font-jakarta">
                                <Users size={12} /> {inq.guests} kishi
                              </div>
                            </div>
                          )}
                          {inq.eventDate && (
                            <div>
                              <div className="text-micro text-txt-placeholder font-jakarta mb-0.5">Tadbir sanasi</div>
                              <div className="flex items-center gap-1 text-caption font-semibold text-txt-primary font-jakarta">
                                <CalendarDays size={12} /> {formatEventDate(inq.eventDate)}
                              </div>
                            </div>
                          )}
                        </div>

                        {/* Mobile actions */}
                        <div className="flex items-center gap-2 md:hidden pt-1">
                          {inq.status === "new" && (
                            <button
                              onClick={() => changeStatus(inq.id, "in_progress")}
                              disabled={isUpdating}
                              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-navy text-white text-micro font-bold font-jakarta border-none cursor-pointer hover:bg-navy-light transition-colors disabled:opacity-50"
                            >
                              <ArrowRightCircle size={12} /> Ishga olish
                            </button>
                          )}
                          {inq.status === "in_progress" && (
                            <button
                              onClick={() => changeStatus(inq.id, "done")}
                              disabled={isUpdating}
                              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-success text-white text-micro font-bold font-jakarta border-none cursor-pointer hover:bg-success-dark transition-colors disabled:opacity-50"
                            >
                              <CheckCircle2 size={12} /> Yakunlash
                            </button>
                          )}
                          {inq.status === "done" && (
                            <button
                              onClick={() => changeStatus(inq.id, "new")}
                              disabled={isUpdating}
                              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#F5F6F8] text-txt-muted text-micro font-bold font-jakarta border-none cursor-pointer hover:bg-[#ECEEF2] transition-colors disabled:opacity-50"
                            >
                              <RotateCcw size={12} /> Qayta ochish
                            </button>
                          )}
                          <a
                            href={`tel:${inq.phone.replace(/\s/g, "")}`}
                            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-line-dark bg-white text-micro font-bold text-txt-muted font-jakarta hover:border-navy hover:text-navy transition-colors"
                          >
                            <PhoneOutgoing size={12} /> Qo'ng'iroq
                          </a>
                        </div>

                        {/* Timestamp */}
                        <div className="text-micro text-txt-disabled font-jakarta">
                          Qabul qilingan: {new Date(inq.date).toLocaleDateString("uz-UZ", { day: "numeric", month: "long", year: "numeric" })} · {inq.createdAt}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
