"use client";

import { useState, useMemo } from "react";
import { Star, Heart, Upload, Phone, ArrowRight, ArrowLeft, Check, Clock, CircleCheck, Calendar, Users, ChevronLeft, ChevronRight, User } from "lucide-react";
import { usePublicLocale } from "@/components/i18n/LocaleProvider";
import { getPublicPath, getPublicVenuePath } from "@/lib/i18n/paths";
import { Venue } from "@/lib/types";
import { formatPrice } from "@/lib/data/venues";
import { ICON } from "@/lib/icons";

interface InquiryFormProps {
  venue: Venue;
  liked: boolean;
  onToggleLike: () => void;
}

type Tab = "callback" | "booking";

/* ─── Mini Calendar ─── */
function MiniCalendar({
  selected,
  onSelect,
  locale,
}: {
  selected: string;
  onSelect: (v: string) => void;
  locale: "uz" | "ru";
}) {
  const [viewDate, setViewDate] = useState(() => {
    const d = selected ? new Date(selected) : new Date();
    return { year: d.getFullYear(), month: d.getMonth() };
  });

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const monthName = new Date(viewDate.year, viewDate.month).toLocaleDateString(
    locale === "uz" ? "uz-UZ" : "ru",
    { month: "long", year: "numeric" }
  );

  const days = useMemo(() => {
    const first = new Date(viewDate.year, viewDate.month, 1);
    const lastDay = new Date(viewDate.year, viewDate.month + 1, 0).getDate();
    // Monday = 0
    let startDay = first.getDay() - 1;
    if (startDay < 0) startDay = 6;

    const cells: (number | null)[] = [];
    for (let i = 0; i < startDay; i++) cells.push(null);
    for (let d = 1; d <= lastDay; d++) cells.push(d);
    return cells;
  }, [viewDate.year, viewDate.month]);

  const prevMonth = () => {
    setViewDate((v) => {
      if (v.month === 0) return { year: v.year - 1, month: 11 };
      return { ...v, month: v.month - 1 };
    });
  };

  const nextMonth = () => {
    setViewDate((v) => {
      if (v.month === 11) return { year: v.year + 1, month: 0 };
      return { ...v, month: v.month + 1 };
    });
  };

  const isDisabled = (day: number) => {
    const d = new Date(viewDate.year, viewDate.month, day);
    return d < today;
  };

  const toValue = (day: number) => {
    const m = String(viewDate.month + 1).padStart(2, "0");
    const d = String(day).padStart(2, "0");
    return `${viewDate.year}-${m}-${d}`;
  };

  const isToday = (day: number) => {
    return viewDate.year === today.getFullYear() && viewDate.month === today.getMonth() && day === today.getDate();
  };

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <button onClick={prevMonth} className="w-7 h-7 rounded-lg hover:bg-surface-light flex items-center justify-center text-txt-placeholder hover:text-txt-primary transition-colors">
          <ChevronLeft size={16} />
        </button>
        <span className="text-caption font-semibold text-txt-primary font-outfit capitalize">{monthName}</span>
        <button onClick={nextMonth} className="w-7 h-7 rounded-lg hover:bg-surface-light flex items-center justify-center text-txt-placeholder hover:text-txt-primary transition-colors">
          <ChevronRight size={16} />
        </button>
      </div>

      {/* Weekday headers */}
      <div className="grid grid-cols-7 mb-1">
        {(locale === "uz"
          ? ["Du", "Se", "Cho", "Pa", "Ju", "Sha", "Ya"]
          : ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"]).map((d) => (
          <div key={d} className="text-center text-micro text-txt-disabled font-jakarta py-1">{d}</div>
        ))}
      </div>

      {/* Days */}
      <div className="grid grid-cols-7">
        {days.map((day, i) => {
          if (day === null) return <div key={`e-${i}`} />;
          const val = toValue(day);
          const disabled = isDisabled(day);
          const sel = val === selected;
          const todayMark = isToday(day);

          return (
            <button
              key={val}
              disabled={disabled}
              onClick={() => onSelect(val)}
              className={`relative w-full aspect-square flex items-center justify-center text-caption font-jakarta rounded-lg transition-all ${
                sel
                  ? "bg-navy text-white font-bold"
                  : disabled
                    ? "text-txt-disabled/40 cursor-default"
                    : "text-txt-muted hover:bg-surface-light"
              }`}
            >
              {day}
              {todayMark && !sel && (
                <span className="absolute bottom-[3px] left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-navy" />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* ─── Format date for display ─── */
function formatDateLabel(val: string, locale: "uz" | "ru"): string {
  if (!val) return "";
  const d = new Date(val);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  if (d.getTime() === today.getTime()) return locale === "uz" ? "Bugun" : "Сегодня";
  if (d.getTime() === tomorrow.getTime()) return locale === "uz" ? "Ertaga" : "Завтра";
  return d.toLocaleDateString(locale === "uz" ? "uz-UZ" : "ru", {
    day: "numeric",
    month: "short",
    weekday: "short",
  });
}

/* ─── Main Component ─── */
export default function InquiryForm({ venue, liked, onToggleLike }: InquiryFormProps) {
  const locale = usePublicLocale();
  const [tab, setTab] = useState<Tab>("callback");
  const [sent, setSent] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  // Callback
  const [cbPhone, setCbPhone] = useState("");

  const COUNTRIES = [
    { code: "UZ", name: "O'zbekiston", dial: "+998", flag: "\u{1F1FA}\u{1F1FF}", maxDigits: 9 },
    { code: "RU", name: "Rossiya", dial: "+7", flag: "\u{1F1F7}\u{1F1FA}", maxDigits: 10 },
    { code: "KZ", name: "Qozog'iston", dial: "+7", flag: "\u{1F1F0}\u{1F1FF}", maxDigits: 10 },
    { code: "KG", name: "Qirg'iziston", dial: "+996", flag: "\u{1F1F0}\u{1F1EC}", maxDigits: 9 },
    { code: "TJ", name: "Tojikiston", dial: "+992", flag: "\u{1F1F9}\u{1F1EF}", maxDigits: 9 },
    { code: "TM", name: "Turkmaniston", dial: "+993", flag: "\u{1F1F9}\u{1F1F2}", maxDigits: 8 },
  ];

  const [countryIdx, setCountryIdx] = useState(0);
  const [countryOpen, setCountryOpen] = useState(false);
  const country = COUNTRIES[countryIdx];

  const formatPhoneInput = (raw: string) => {
    const digits = raw.replace(/\D/g, "").slice(0, country.maxDigits);
    let formatted = "";
    if (digits.length > 0) formatted = digits.slice(0, 2);
    if (digits.length > 2) formatted += " " + digits.slice(2, 5);
    if (digits.length > 5) formatted += " " + digits.slice(5, 7);
    if (digits.length > 7) formatted += " " + digits.slice(7);
    return formatted;
  };

  const handlePhoneChange = (value: string) => {
    const digits = value.replace(/\D/g, "");
    setCbPhone(digits.slice(0, country.maxDigits));
  };

  const fullPhone = cbPhone.length > 0 ? `${country.dial}${cbPhone}` : "";
  const isPhoneValid = cbPhone.replace(/\D/g, "").length === country.maxDigits;

  // Booking wizard
  const [bookStep, setBookStep] = useState(0); // 0 = date, 1 = guests, 2 = contact
  const [bookDate, setBookDate] = useState("");
  const [bookGuests, setBookGuests] = useState("");
  const [bookName, setBookName] = useState("");
  const [bookPhone, setBookPhone] = useState("");
  const guestOptions =
    locale === "uz"
      ? [
          { value: "small", label: "30 gacha", icon: "👥" },
          { value: "medium", label: "50–150", icon: "👥" },
          { value: "large", label: "150–300", icon: "👥" },
          { value: "xlarge", label: "300+", icon: "👥" },
        ]
      : [
          { value: "small", label: "до 30", icon: "👥" },
          { value: "medium", label: "50–150", icon: "👥" },
          { value: "large", label: "150–300", icon: "👥" },
          { value: "xlarge", label: "300+", icon: "👥" },
        ];
  const copy =
    locale === "uz"
      ? {
          priceFrom: "Narx boshlanishi",
          perHour: "so‘m / soat",
          reviews: "sharh",
          callbackTab: "Menga qo‘ng‘iroq qiling",
          bookingTab: "So‘rov qoldirish",
          stepTitles: ["Sanani tanlang", "Necha mehmon?", "Kontakt ma’lumotlari"],
          step: "Qadam",
          of: "/",
          sendFailed: "So‘rov yuborilmadi.",
          sentCallback: "Qo‘ng‘iroq qilamiz!",
          sentBooking: "So‘rov yuborildi!",
          callbackSentText: "Menejer tez orada siz bilan bog‘lanadi",
          bookingSentText: "Eng yaxshi variantlarni tanlab, sizga qo‘ng‘iroq qilamiz",
          averageResponse: "O‘rtacha javob vaqti — 12 daqiqa",
          newInquiry: "Yangi so‘rov",
          callbackDescription:
            "Raqamingizni qoldiring — menejer qo‘ng‘iroq qilib barcha savollarga javob beradi",
          phonePlaceholder: "+998 __ ___ __ __",
          sending: "Yuborilmoqda...",
          callbackAction: "Menga qo‘ng‘iroq qiling",
          freeResponse: "Bepul · 30 daqiqada javob",
          chooseDate: "Sanani tanlang",
          next: "Davom etish",
          guests: "mehmon",
          name: "Ism",
          namePlaceholder: "Sizga qanday murojaat qilaylik?",
          phone: "Telefon",
          submit: "So‘rov yuborish",
          agreement: "Tugmani bosish orqali siz ma’lumotlarni qayta ishlash shartlariga rozilik bildirasiz",
          removeFavorite: "Sevimlilardan olib tashlash",
          addFavorite: "Sevimlilarga qo‘shish",
          inFavorites: "Sevimlilarda",
          favorite: "Sevimlilarga",
          share: "Ulashish",
        }
      : {
          priceFrom: "Стоимость от",
          perHour: "сум / час",
          reviews: "отзывов",
          callbackTab: "Перезвоните мне",
          bookingTab: "Оставить заявку",
          stepTitles: ["Выберите дату", "Сколько гостей?", "Контактные данные"],
          step: "Шаг",
          of: "из",
          sendFailed: "Не удалось отправить заявку.",
          sentCallback: "Перезвоним!",
          sentBooking: "Заявка отправлена!",
          callbackSentText: "Менеджер свяжется с вами в ближайшее время",
          bookingSentText: "Мы подберём лучшие варианты и перезвоним",
          averageResponse: "Среднее время ответа — 12 мин",
          newInquiry: "Новая заявка",
          callbackDescription:
            "Оставьте номер — менеджер перезвонит и ответит на все вопросы",
          phonePlaceholder: "+998 __ ___ __ __",
          sending: "Отправляем...",
          callbackAction: "Перезвоните мне",
          freeResponse: "Бесплатно · Ответ за 30 минут",
          chooseDate: "Выберите дату",
          next: "Далее",
          guests: "гостей",
          name: "Имя",
          namePlaceholder: "Как к вам обращаться?",
          phone: "Телефон",
          submit: "Отправить заявку",
          agreement: "Нажимая кнопку, вы соглашаетесь с условиями обработки данных",
          removeFavorite: "Убрать из избранного",
          addFavorite: "Добавить в избранное",
          inFavorites: "В избранном",
          favorite: "В избранное",
          share: "Поделиться",
        };

  const inputClass =
    "w-full px-4 py-3 rounded-xl border-[1.5px] border-line text-body font-jakarta text-txt-primary bg-white outline-none transition-all duration-200 focus:border-navy focus:shadow-focus-navy placeholder:text-txt-placeholder/50";

  const reset = () => {
    setSent(false);
    setIsSubmitting(false);
    setSubmitError(null);
    setCbPhone("");
    setBookStep(0);
    setBookDate("");
    setBookGuests("");
    setBookName("");
    setBookPhone("");
  };

  const stepTitles = copy.stepTitles;

  const selectedGuestLabel =
    guestOptions.find((g) => g.value === bookGuests)?.label;

  const submitInquiry = async (
    payload:
      | {
          type: "callback";
          venueId: number;
          phone: string;
          sourcePath: string;
        }
      | {
          type: "booking";
          venueId: number;
          phone: string;
          name?: string;
          guests?: string;
          eventDate?: string;
          sourcePath: string;
        }
  ) => {
    setIsSubmitting(true);
    setSubmitError(null);

    try {
      const response = await fetch("/api/inquiries", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error ?? copy.sendFailed);
      }

      setSent(true);
    } catch (error) {
      setSubmitError(
        error instanceof Error
          ? error.message
          : copy.sendFailed
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <div className="bg-white rounded-2xl-plus border border-line overflow-hidden shadow-card hover:shadow-float transition-shadow duration-500">
        {/* Price header */}
        <div className="p-5">
          <div className="text-label text-txt-placeholder font-jakarta uppercase tracking-wider mb-[6px]">{copy.priceFrom}</div>
          <div className="flex items-baseline gap-[6px]">
            <span className="text-price-lg text-txt-primary font-outfit tabular-nums">{formatPrice(venue.price)}</span>
            <span className="text-body text-txt-placeholder font-jakarta">{copy.perHour}</span>
          </div>
          <div className="flex gap-1.5 mt-3">
            <div className="flex items-center gap-1 bg-surface-light rounded-sm-plus px-[10px] py-1">
              <Star size={ICON.xs} fill="#C9A96E" color="#C9A96E" aria-hidden="true" />
              <span className="text-price-sm text-txt-primary font-outfit tabular-nums">{venue.rating}</span>
            </div>
            <div className="flex items-center gap-1 bg-surface-light rounded-sm-plus px-[10px] py-1">
              <span className="text-caption text-txt-lighter font-jakarta tabular-nums">{venue.reviews} {copy.reviews}</span>
            </div>
          </div>
        </div>

        <div className="h-px bg-line/60" />

        {/* Tabs */}
        <div className="flex">
          <button
            onClick={() => { setTab("callback"); setSent(false); setSubmitError(null); }}
            className={`flex-1 py-3 text-body-sm font-jakarta font-semibold text-center transition-colors relative ${
              tab === "callback" ? "text-navy" : "text-txt-placeholder hover:text-txt-muted"
            }`}
          >
            {copy.callbackTab}
            {tab === "callback" && <span className="absolute bottom-0 inset-x-4 h-[2px] bg-navy rounded-full" />}
          </button>
          <button
            onClick={() => { setTab("booking"); setSent(false); setSubmitError(null); }}
            className={`flex-1 py-3 text-body-sm font-jakarta font-semibold text-center transition-colors relative ${
              tab === "booking" ? "text-navy" : "text-txt-placeholder hover:text-txt-muted"
            }`}
          >
            {copy.bookingTab}
            {tab === "booking" && <span className="absolute bottom-0 inset-x-4 h-[2px] bg-navy rounded-full" />}
          </button>
        </div>

        <div className="h-px bg-line/60" />

        {/* Content */}
        <div className="p-5">
          {submitError && (
            <div className="mb-4 rounded-xl border border-danger/20 bg-danger/5 px-4 py-3 text-body-sm text-danger font-jakarta">
              {submitError}
            </div>
          )}

          {sent ? (
            /* ═══ SUCCESS ═══ */
            <div className="text-center py-4">
              <div className="w-14 h-14 rounded-2xl bg-success/10 mx-auto mb-4 flex items-center justify-center animate-[scaleIn_0.4s_ease]">
                <div className="w-9 h-9 rounded-full bg-success flex items-center justify-center">
                  <Check size={18} className="text-white" strokeWidth={3} />
                </div>
              </div>
              <h3 className="m-0 mb-1 text-h3 text-txt-primary font-outfit">
                {tab === "callback" ? copy.sentCallback : copy.sentBooking}
              </h3>
              <p className="m-0 text-body-sm text-txt-lighter font-jakarta leading-relaxed mb-1">
                {tab === "callback"
                  ? copy.callbackSentText
                  : copy.bookingSentText}
              </p>
              <div className="inline-flex items-center gap-1.5 bg-surface-light rounded-full px-3 py-1 mt-2 mb-4">
                <Clock size={12} className="text-success" />
                <span className="text-micro font-semibold text-txt-muted font-jakarta">{copy.averageResponse}</span>
              </div>
              <br />
              <button onClick={reset} className="mt-2 px-5 py-2 rounded-lg border-[1.5px] border-line-dark bg-white text-caption font-semibold text-txt-lighter font-jakarta hover:border-navy hover:text-navy transition-colors">
                {copy.newInquiry}
              </button>
            </div>

          ) : tab === "callback" ? (
            /* ═══ CALLBACK ═══ */
            <>
              <p className="m-0 text-body-sm text-txt-light font-jakarta mb-4 leading-relaxed">
                {copy.callbackDescription}
              </p>
              <div className="relative mb-3">
                <div className="flex items-center rounded-xl border-[1.5px] border-line bg-white transition-colors focus-within:border-navy">
                  <button
                    type="button"
                    onClick={() => setCountryOpen((v) => !v)}
                    className="shrink-0 flex items-center gap-1 pl-3.5 pr-2 py-3 text-body-sm font-outfit text-txt-primary border-none bg-transparent cursor-pointer select-none"
                  >
                    <span className="text-[18px] leading-none">{country.flag}</span>
                    <span className="font-semibold">{country.dial}</span>
                    <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="text-txt-placeholder ml-0.5"><path d="m6 9 6 6 6-6"/></svg>
                  </button>
                  <input
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    placeholder="90 123 45 67"
                    value={formatPhoneInput(cbPhone)}
                    onChange={(e) => handlePhoneChange(e.target.value)}
                    className="flex-1 min-w-0 pr-4 py-3 text-[16px] leading-normal font-jakarta text-txt-primary bg-transparent outline-none placeholder:text-txt-placeholder/50 tabular-nums"
                  />
                </div>
                {countryOpen && (
                  <>
                    <div className="fixed inset-0 z-10" onClick={() => setCountryOpen(false)} />
                    <div className="absolute bottom-full left-0 mb-1 w-60 bg-white rounded-xl border border-line shadow-float z-20 py-1">
                      {COUNTRIES.map((c, i) => (
                        <button
                          key={c.code}
                          type="button"
                          onClick={() => { setCountryIdx(i); setCountryOpen(false); setCbPhone(""); }}
                          className={`w-full flex items-center gap-2.5 px-3.5 py-2.5 text-body-sm font-jakarta transition-colors border-none cursor-pointer ${
                            i === countryIdx ? "bg-navy/[0.05] text-navy font-semibold" : "bg-transparent text-txt-primary hover:bg-surface-light"
                          }`}
                        >
                          <span className="text-[18px] leading-none">{c.flag}</span>
                          <span className="flex-1 text-left">{c.name}</span>
                          <span className="text-txt-placeholder tabular-nums text-caption">{c.dial}</span>
                        </button>
                      ))}
                    </div>
                  </>
                )}
              </div>
              <button
                onClick={() =>
                  void submitInquiry({
                    type: "callback",
                    venueId: venue.id,
                    phone: fullPhone,
                    sourcePath: getPublicVenuePath(locale, venue.slug),
                  })
                }
                disabled={!isPhoneValid || isSubmitting}
                className="w-full py-[14px] rounded-xl bg-navy text-white text-body font-bold font-outfit flex items-center justify-center gap-2 hover:bg-navy-light active:scale-[0.98] transition-all disabled:opacity-30 disabled:pointer-events-none"
              >
                {isSubmitting ? copy.sending : copy.callbackAction}
              </button>
              <a
                href="tel:+998770609090"
                className="w-full mt-3 py-3 rounded-xl border-[1.5px] border-line-dark bg-white text-body-sm font-semibold text-txt-muted font-jakarta flex items-center justify-center gap-2 hover:border-navy hover:text-navy transition-colors"
              >
                <Phone size={14} />
                {locale === "uz" ? "Hozir qo'ng'iroq qilish" : "Позвонить сейчас"}
              </a>
            </>

          ) : (
            /* ═══ BOOKING — 3-Step Wizard ═══ */
            <>
              {/* Step indicator */}
              <div className="flex gap-1 mb-4">
                {[0, 1, 2].map((s) => (
                  <div key={s} className={`flex-1 h-[3px] rounded-full transition-colors duration-300 ${s <= bookStep ? "bg-navy" : "bg-line"}`} />
                ))}
              </div>

              {/* Step header */}
              <div className="flex items-center gap-2 mb-4">
                {bookStep > 0 && (
                  <button
                    onClick={() => setBookStep((s) => s - 1)}
                    disabled={isSubmitting}
                    className="w-7 h-7 rounded-lg bg-surface-light flex items-center justify-center text-txt-placeholder hover:text-txt-primary hover:bg-surface-hover transition-colors shrink-0"
                  >
                    <ArrowLeft size={14} />
                  </button>
                )}
                <div className="flex items-center gap-2 flex-1">
                  <div className="w-7 h-7 rounded-lg bg-navy/[0.06] flex items-center justify-center shrink-0">
                    {bookStep === 0 && <Calendar size={14} className="text-navy" />}
                    {bookStep === 1 && <Users size={14} className="text-navy" />}
                    {bookStep === 2 && <User size={14} className="text-navy" />}
                  </div>
                  <div>
                    <h3 className="m-0 text-h4 text-txt-primary font-outfit leading-tight">{stepTitles[bookStep]}</h3>
                    <span className="text-micro text-txt-disabled font-jakarta">{copy.step} {bookStep + 1} {copy.of} 3</span>
                  </div>
                </div>
              </div>

              {/* ── Step 0: Date ── */}
              {bookStep === 0 && (
                <>
                  <div className="bg-surface-card rounded-xl p-3 mb-4">
                    <MiniCalendar selected={bookDate} onSelect={setBookDate} locale={locale} />
                  </div>

                  <button
                    onClick={() => setBookStep(1)}
                    disabled={!bookDate}
                    className="w-full py-[14px] rounded-xl bg-navy text-white text-body-sm font-bold font-outfit flex items-center justify-center gap-2 hover:bg-navy-light active:scale-[0.98] transition-all disabled:opacity-30 disabled:pointer-events-none"
                  >
                    {bookDate ? `${formatDateLabel(bookDate, locale)} — ${copy.next.toLowerCase()}` : copy.chooseDate}
                    <ArrowRight size={16} />
                  </button>
                </>
              )}

              {/* ── Step 1: Guests ── */}
              {bookStep === 1 && (
                <>
                  {/* Selected date badge */}
                  <div className="flex items-center gap-1.5 bg-navy/[0.05] rounded-lg px-3 py-2 mb-4 text-caption font-jakarta text-navy font-semibold">
                    <Calendar size={13} />
                    {formatDateLabel(bookDate, locale)}
                  </div>

                  <div className="grid grid-cols-2 gap-2 mb-5">
                    {guestOptions.map((g) => (
                      <button
                        key={g.value}
                        onClick={() => setBookGuests(g.value)}
                        className={`relative flex flex-col items-center gap-1 py-4 rounded-xl border-[1.5px] transition-all duration-150 ${
                          bookGuests === g.value
                            ? "border-navy bg-navy/[0.04] shadow-[0_0_0_1px_rgba(6,45,96,0.08)]"
                            : "border-line bg-white hover:border-line-muted hover:bg-surface-card"
                        }`}
                      >
                        {bookGuests === g.value && (
                          <div className="absolute top-1.5 right-1.5 w-4 h-4 rounded-full bg-navy flex items-center justify-center">
                            <Check size={10} className="text-white" strokeWidth={3} />
                          </div>
                        )}
                        <Users size={18} className={bookGuests === g.value ? "text-navy" : "text-txt-placeholder"} strokeWidth={1.5} />
                        <span className={`text-body-sm font-jakarta ${bookGuests === g.value ? "text-navy font-bold" : "text-txt-lighter"}`}>
                          {g.label}
                        </span>
                      </button>
                    ))}
                  </div>

                  <button
                    onClick={() => setBookStep(2)}
                    disabled={!bookGuests}
                    className="w-full py-[14px] rounded-xl bg-navy text-white text-body-sm font-bold font-outfit flex items-center justify-center gap-2 hover:bg-navy-light active:scale-[0.98] transition-all disabled:opacity-30 disabled:pointer-events-none"
                  >
                    {copy.next}
                    <ArrowRight size={16} />
                  </button>
                </>
              )}

              {/* ── Step 2: Contact ── */}
              {bookStep === 2 && (
                <>
                  {/* Summary badges */}
                  <div className="flex gap-2 mb-4">
                    <button onClick={() => setBookStep(0)} className="flex items-center gap-1.5 bg-navy/[0.05] rounded-lg px-2.5 py-1.5 text-caption font-jakarta text-navy font-semibold hover:bg-navy/[0.08] transition-colors">
                      <Calendar size={12} />
                      {formatDateLabel(bookDate, locale)}
                    </button>
                    <button onClick={() => setBookStep(1)} className="flex items-center gap-1.5 bg-navy/[0.05] rounded-lg px-2.5 py-1.5 text-caption font-jakarta text-navy font-semibold hover:bg-navy/[0.08] transition-colors">
                      <Users size={12} />
                    {guestOptions.find((g) => g.value === bookGuests)?.label} {copy.guests}
                  </button>
                  </div>

                  <div className="flex flex-col gap-3 mb-4">
                    <div>
                      <label className="text-micro font-semibold text-txt-placeholder font-jakarta mb-1.5 block">{copy.name}</label>
                      <input autoComplete="name" placeholder={copy.namePlaceholder} value={bookName} onChange={(e) => setBookName(e.target.value)} className={inputClass} />
                    </div>
                    <div>
                      <label className="text-micro font-semibold text-txt-placeholder font-jakarta mb-1.5 block">{copy.phone}</label>
                      <div className="flex items-center rounded-xl border-[1.5px] border-line bg-white transition-colors focus-within:border-navy">
                        <div className="shrink-0 flex items-center gap-1 pl-3.5 pr-2 py-3 text-body-sm font-outfit text-txt-primary select-none">
                          <span className="text-[18px] leading-none">{country.flag}</span>
                          <span className="font-semibold">{country.dial}</span>
                        </div>
                        <input
                          type="tel"
                          inputMode="tel"
                          autoComplete="tel"
                          placeholder="90 123 45 67"
                          value={formatPhoneInput(bookPhone)}
                          onChange={(e) => {
                            const digits = e.target.value.replace(/\D/g, "").slice(0, country.maxDigits);
                            setBookPhone(digits);
                          }}
                          className="flex-1 min-w-0 pr-4 py-3 text-[16px] leading-normal font-jakarta text-txt-primary bg-transparent outline-none placeholder:text-txt-placeholder/50 tabular-nums"
                        />
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() =>
                      void submitInquiry({
                        type: "booking",
                        venueId: venue.id,
                        phone: bookPhone.length > 0 ? `${country.dial}${bookPhone}` : "",
                        name: bookName || undefined,
                        guests: selectedGuestLabel,
                        eventDate: bookDate || undefined,
                        sourcePath: getPublicVenuePath(locale, venue.slug),
                      })
                    }
                    disabled={bookPhone.replace(/\D/g, "").length !== country.maxDigits || isSubmitting}
                    className="w-full py-[14px] rounded-xl bg-navy text-white text-body-sm font-bold font-outfit flex items-center justify-center gap-2 hover:bg-navy-light active:scale-[0.98] transition-all disabled:opacity-30 disabled:pointer-events-none"
                  >
                    {isSubmitting ? copy.sending : copy.submit}
                  </button>

                  <p className="m-0 mt-3 text-center text-micro text-txt-disabled font-jakarta">
                    {copy.agreement}
                  </p>
                </>
              )}
            </>
          )}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="flex gap-2 mt-3">
        <button
          onClick={onToggleLike}
          aria-label={liked ? copy.removeFavorite : copy.addFavorite}
          className={`flex-1 flex items-center justify-center gap-[7px] py-3 rounded-xl border-[1.5px] bg-white text-body-sm font-semibold font-jakarta cursor-pointer transition-all duration-200 ${
            liked ? "border-danger/30 text-danger" : "border-line-dark text-txt-lighter hover:text-navy hover:border-navy"
          }`}
        >
          <Heart size={ICON.md} fill={liked ? "#E74C3C" : "none"} color={liked ? "#E74C3C" : "currentColor"} aria-hidden="true" />
          {liked ? copy.inFavorites : copy.favorite}
        </button>
        <button className="flex-1 flex items-center justify-center gap-[7px] py-3 rounded-xl border-[1.5px] border-line-dark bg-white text-body-sm font-semibold text-txt-lighter font-jakarta cursor-pointer hover:border-navy hover:text-navy transition-colors">
          <Upload size={ICON.md} aria-hidden="true" />
          {copy.share}
        </button>
      </div>
    </>
  );
}
