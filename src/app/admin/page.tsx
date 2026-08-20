"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  ArrowRightCircle,
  CheckCircle2,
  Clock,
  Inbox,
  Loader2,
  Phone,
  PhoneCall,
  TrendingUp,
  X,
} from "lucide-react";
import {
  EMPTY_WEEKLY_STATS,
  STATUS_CONFIG,
  type DashboardSnapshot,
  type InquiryStatus,
} from "@/lib/data/admin";

const EMPTY_DASHBOARD: DashboardSnapshot = {
  inquiries: [],
  weeklyStats: EMPTY_WEEKLY_STATS,
  overview: {
    totalInquiries: 0, newCount: 0, inProgressCount: 0, doneCount: 0,
    callbackCount: 0, bookingCount: 0, todayCount: 0, last7DaysCount: 0,
    last30DaysCount: 0, averagePerDay: 0, completionRate: 0,
  },
  venueInventory: { total: 0, active: 0, online: 0, promoted: 0, categoryCount: 0 },
  topVenues: [],
};

export default function AdminDashboard() {
  const [dashboard, setDashboard] = useState<DashboardSnapshot>(EMPTY_DASHBOARD);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [, startRefresh] = useTransition();

  const load = async () => {
    try {
      const r = await fetch("/api/admin/dashboard", { method: "GET", cache: "no-store" });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error ?? "Yuklab bo'lmadi.");
      setDashboard({
        inquiries: d.inquiries ?? [],
        weeklyStats: d.weeklyStats ?? EMPTY_WEEKLY_STATS,
        overview: d.overview ?? EMPTY_DASHBOARD.overview,
        venueInventory: d.venueInventory ?? EMPTY_DASHBOARD.venueInventory,
        topVenues: d.topVenues ?? [],
      });
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Yuklab bo'lmadi.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { void load(); }, []);

  const attention = useMemo(
    () => dashboard.inquiries.filter((i) => i.status === "new" || i.status === "in_progress"),
    [dashboard.inquiries]
  );

  const wTotal = dashboard.weeklyStats.reduce((s, d) => s + d.count, 0);
  const wMax = Math.max(...dashboard.weeklyStats.map((d) => d.count), 1);
  const ov = dashboard.overview;

  const act = async (id: number, status: InquiryStatus) => {
    try {
      const r = await fetch(`/api/admin/inquiries/${id}`, {
        method: "PATCH", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error ?? "Xatolik.");
      setDashboard((p) => ({ ...p, inquiries: p.inquiries.map((i) => i.id === id ? d.inquiry : i) }));
      startRefresh(() => { void load(); });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Xatolik.");
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-40">
        <Loader2 size={24} className="text-navy/20 animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {error && (
        <div className="bg-danger/5 border border-danger/20 rounded-xl px-4 py-3 text-body-sm text-danger font-jakarta flex items-center gap-2" role="alert">
          <span className="w-1.5 h-1.5 rounded-full bg-danger shrink-0" />
          <span className="flex-1">{error}</span>
          <button onClick={() => setError(null)} className="shrink-0 p-1 rounded-lg hover:bg-danger/10 transition-colors border-none bg-transparent cursor-pointer text-danger">
            <X size={14} />
          </button>
        </div>
      )}

      {/* ═══ HERO: New inquiries alert ═══ */}
      {ov.newCount > 0 && (
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#0A1628] via-navy-dark to-navy px-6 sm:px-8 py-6">
          {/* Decorative rings */}
          <div className="absolute -top-12 -right-12 w-48 h-48 rounded-full border border-white/[0.03]" />
          <div className="absolute bottom-0 right-40 w-20 h-20 rounded-full border border-white/[0.02]" />
          <div className="absolute top-4 right-28 w-1.5 h-1.5 rounded-full bg-gold/30" />

          <div className="relative flex flex-col sm:flex-row sm:items-center gap-5">
            <div className="flex items-center gap-4 flex-1">
              <div className="w-12 h-12 rounded-2xl bg-gold/15 flex items-center justify-center shrink-0 backdrop-blur-sm">
                <AlertCircle size={24} className="text-gold" />
              </div>
              <div>
                <p className="m-0 text-caption text-white/35 font-jakarta uppercase tracking-widest font-bold">Yangi so'rovlar</p>
                <h2 className="m-0 mt-1 text-[2.25rem] leading-none text-white font-outfit font-extrabold tabular-nums">
                  {ov.newCount}
                </h2>
              </div>
            </div>
            <Link href="/admin/inquiries" className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-white text-navy text-body-sm font-bold font-outfit hover:bg-white/90 transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold/50">
              Ko'rish <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      )}

      {/* ═══ STATS ROW ═══ */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { n: ov.newCount, label: "Yangi", accent: "#3B82F6" },
          { n: ov.inProgressCount, label: "Jarayonda", accent: "#F59E0B" },
          { n: ov.doneCount, label: "Yakunlangan", accent: "#27AE60" },
          { n: dashboard.venueInventory.total, label: "Joy", accent: "#062D60" },
        ].map((s) => (
          <div key={s.label} className="bg-white rounded-xl border border-line-dark px-5 py-4">
            <div className="text-[2rem] leading-none font-outfit font-extrabold text-txt-primary tabular-nums">
              {s.n}
            </div>
            <div className="mt-2.5 flex items-center gap-2">
              <div className="w-2 h-2 rounded-full" style={{ background: s.accent }} />
              <span className="text-caption text-txt-muted font-jakarta">{s.label}</span>
            </div>
          </div>
        ))}
      </div>

      {/* ═══ MAIN: Attention + Chart ═══ */}
      <div className="grid lg:grid-cols-5 gap-4">

        {/* Attention list */}
        <div className="lg:col-span-3 bg-white rounded-2xl border border-line-dark overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-line-dark">
            <h3 className="m-0 text-h4 font-outfit text-txt-primary">
              E'tibor talab qiladi
              {attention.length > 0 && (
                <span className="ml-2 inline-flex items-center justify-center min-w-[22px] h-5.5 rounded-full bg-danger text-white text-micro font-bold px-1.5 tabular-nums align-middle">
                  {attention.length > 99 ? "99+" : attention.length}
                </span>
              )}
            </h3>
            <Link href="/admin/inquiries" className="text-caption font-semibold text-navy font-jakarta hover:text-navy-light transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy/30 rounded">
              Barchasi{attention.length > 5 ? ` (${attention.length})` : ""} →
            </Link>
          </div>

          {attention.length > 0 ? (
            <div className="divide-y divide-line-grid">
              {attention.slice(0, 5).map((inq) => {
                const st = STATUS_CONFIG[inq.status];
                return (
                  <div key={inq.id} className="px-5 py-3.5 hover:bg-[#FAFBFC] transition-colors">
                    <div className="flex items-start gap-3">
                      <div className={`w-9 h-9 rounded-full flex items-center justify-center text-caption font-bold font-outfit shrink-0 ${
                        inq.status === "new" ? "bg-blue-50 text-blue-600" : "bg-amber-50 text-amber-600"
                      }`}>
                        {inq.name[0]?.toUpperCase()}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-body-sm font-semibold text-txt-primary font-outfit truncate">{inq.name}</span>
                          <span className={`px-2 py-0.5 rounded-full text-micro font-bold ${st.color} ${st.bg}`}>{st.label}</span>
                          {inq.type === "callback" && <PhoneCall size={12} className="text-purple-400 shrink-0" />}
                        </div>
                        <p className="m-0 mt-0.5 text-micro text-txt-placeholder font-jakarta truncate">
                          {inq.venueName}{inq.guests ? ` · ${inq.guests} mehmon` : ""}
                        </p>
                        <div className="flex items-center gap-2 mt-2.5">
                          {inq.status === "new" && (
                            <button onClick={() => void act(inq.id, "in_progress")} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-navy text-white text-micro font-bold font-jakarta border-none cursor-pointer hover:bg-navy-light transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy/30">
                              <ArrowRightCircle size={13} /> Ishga olish
                            </button>
                          )}
                          {inq.status === "in_progress" && (
                            <button onClick={() => void act(inq.id, "done")} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-success text-white text-micro font-bold font-jakarta border-none cursor-pointer hover:bg-success-dark transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-success/30">
                              <CheckCircle2 size={13} /> Yakunlash
                            </button>
                          )}
                          <a href={`tel:${inq.phone.replace(/\s/g, "")}`} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-line-dark text-micro font-bold text-txt-muted font-jakarta hover:border-navy hover:text-navy transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy/30">
                            <Phone size={12} /> {inq.phone}
                          </a>
                        </div>
                      </div>
                      <span className="text-micro text-txt-disabled font-jakarta shrink-0 mt-1">{inq.createdAt}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-16">
              <CheckCircle2 size={28} className="text-success/40 mb-3" />
              <p className="m-0 text-body-sm text-txt-muted font-outfit">Hammasi yaxshi</p>
              <p className="m-0 mt-0.5 text-caption text-txt-placeholder font-jakarta">Kutilayotgan so'rov yo'q</p>
            </div>
          )}
        </div>

        {/* Weekly chart */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-line-dark p-5 flex flex-col">
          <div className="flex items-center justify-between">
            <h3 className="m-0 text-h4 font-outfit text-txt-primary">Haftalik</h3>
            {ov.averagePerDay > 0 && (
              <span className="text-micro text-txt-placeholder font-jakarta flex items-center gap-1">
                <TrendingUp size={12} /> {ov.averagePerDay}/kun
              </span>
            )}
          </div>
          <div className="mt-2 text-[2rem] leading-none font-outfit font-extrabold text-txt-primary tabular-nums">
            {wTotal}
            <span className="text-caption text-txt-placeholder font-jakarta font-normal ml-1.5">so'rov</span>
          </div>

          <div className="flex items-end gap-2 mt-auto pt-6 h-[100px]">
            {dashboard.weeklyStats.map((s, i) => {
              const today = i === dashboard.weeklyStats.length - 1;
              const h = s.count > 0 ? Math.max((s.count / wMax) * 100, 8) : 4;
              return (
                <div key={s.day} className="flex-1 flex flex-col items-center gap-1.5 group" title={`${s.day}: ${s.count} ta so'rov`}>
                  <div className="w-full relative" style={{ height: 72 }}>
                    <div
                      className={`w-full absolute bottom-0 rounded-lg transition-all duration-700 group-hover:opacity-80 ${
                        today
                          ? "bg-gradient-to-t from-gold to-gold/60"
                          : s.count > 0
                            ? "bg-navy/50"
                            : "bg-navy/[0.06]"
                      }`}
                      style={{ height: `${h}%` }}
                    />
                    {/* Tooltip on hover */}
                    <div className="absolute -top-6 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                      <span className="bg-navy text-white text-micro font-bold font-jakarta px-2 py-1 rounded-md whitespace-nowrap tabular-nums">
                        {s.count}
                      </span>
                    </div>
                  </div>
                  <span className={`text-micro font-jakarta ${today ? "text-gold font-bold" : "text-txt-disabled"}`}>
                    {s.day}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
