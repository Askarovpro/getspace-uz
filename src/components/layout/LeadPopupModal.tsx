"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { X, Phone, User, CheckCircle2 } from "lucide-react";
import { usePublicLocale } from "@/components/i18n/LocaleProvider";

type Locale = "uz" | "ru";

const LS_DISMISSED = "getspace-lead-popup-dismissed";
const SUPPRESS_MS = 14 * 24 * 60 * 60 * 1000; // 14 kun
const TIMER_MS = 15_000;
const SCROLL_TRIGGER = 0.5; // sahifaning 50% i

function formatPhoneMask(raw: string): string {
  const digits = raw.replace(/\D/g, "").replace(/^998/, "").slice(0, 9);
  if (digits.length === 0) return "+998 ";
  if (digits.length <= 2) return `+998 (${digits}`;
  if (digits.length <= 5) return `+998 (${digits.slice(0, 2)}) ${digits.slice(2)}`;
  if (digits.length <= 7)
    return `+998 (${digits.slice(0, 2)}) ${digits.slice(2, 5)}-${digits.slice(5)}`;
  return `+998 (${digits.slice(0, 2)}) ${digits.slice(2, 5)}-${digits.slice(5, 7)}-${digits.slice(7, 9)}`;
}

function getPhoneDigits(masked: string): string {
  return masked.replace(/\D/g, "");
}

function isSuppressed(): boolean {
  try {
    const raw = window.localStorage.getItem(LS_DISMISSED);
    if (!raw) return false;
    const ts = Number(raw);
    if (!Number.isFinite(ts)) return false;
    return Date.now() - ts < SUPPRESS_MS;
  } catch {
    return false;
  }
}

function markDismissed() {
  try {
    window.localStorage.setItem(LS_DISMISSED, String(Date.now()));
  } catch {
    // localStorage mavjud bo'lmasa, jim o'tamiz
  }
}

export default function LeadPopupModal() {
  const locale = usePublicLocale() as Locale;
  const pathname = usePathname();

  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("+998 ");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  const dialogRef = useRef<HTMLDivElement>(null);
  const nameInputRef = useRef<HTMLInputElement>(null);
  const firedRef = useRef(false);

  const copy =
    locale === "uz"
      ? {
          title: "Bepul konsultatsiya oling",
          subtitle:
            "Ism va telefon raqamingizni qoldiring — menejerimiz siz uchun mos tadbir joyini tanlab, qo‘ng‘iroq qiladi.",
          nameLabel: "Ism",
          namePlaceholder: "Ismingiz",
          phoneLabel: "Telefon raqami",
          cta: "Qo‘ng‘iroqni so‘rash",
          submitting: "Yuborilmoqda…",
          privacy: "Ma'lumotingiz faqat siz bilan bog‘lanish uchun ishlatiladi.",
          invalidName: "Iltimos, ismingizni kiriting.",
          invalidPhone: "Telefon raqami noto‘g‘ri. +998 dan keyin 9 raqam kiriting.",
          sendFailed: "Yuborib bo‘lmadi. Qaytadan urinib ko‘ring.",
          successTitle: "Rahmat!",
          successText: "So‘rovingiz qabul qilindi. Tez orada siz bilan bog‘lanamiz.",
          close: "Yopish",
        }
      : {
          title: "Получите бесплатную консультацию",
          subtitle:
            "Оставьте имя и номер — наш менеджер подберёт подходящую площадку и перезвонит вам.",
          nameLabel: "Имя",
          namePlaceholder: "Ваше имя",
          phoneLabel: "Номер телефона",
          cta: "Заказать звонок",
          submitting: "Отправка…",
          privacy: "Данные используются только для связи с вами.",
          invalidName: "Пожалуйста, укажите имя.",
          invalidPhone: "Неверный номер. Введите 9 цифр после +998.",
          sendFailed: "Не удалось отправить. Попробуйте снова.",
          successTitle: "Спасибо!",
          successText: "Заявка принята. Мы свяжемся с вами в ближайшее время.",
          close: "Закрыть",
        };

  const triggerOpen = useCallback(() => {
    if (firedRef.current) return;
    firedRef.current = true;
    setOpen(true);
    requestAnimationFrame(() => setMounted(true));
  }, []);

  // Gibrid trigger: 15s timer YOKI 50% scroll YOKI exit-intent (desktop)
  useEffect(() => {
    if (isSuppressed()) return;

    const onScroll = () => {
      const doc = document.documentElement;
      const scrollable = doc.scrollHeight - doc.clientHeight;
      if (scrollable <= 0) return;
      if (doc.scrollTop / scrollable >= SCROLL_TRIGGER) triggerOpen();
    };

    const onMouseOut = (e: MouseEvent) => {
      if (!e.relatedTarget && e.clientY <= 0) triggerOpen();
    };

    const timer = window.setTimeout(triggerOpen, TIMER_MS);
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("mouseout", onMouseOut);

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("mouseout", onMouseOut);
    };
  }, [triggerOpen]);

  const handleClose = useCallback(() => {
    setMounted(false);
    markDismissed();
    window.setTimeout(() => setOpen(false), 200);
  }, []);

  // Scroll-lock, focus va Esc
  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        handleClose();
        return;
      }
      if (e.key !== "Tab") return;
      const focusables = dialogRef.current?.querySelectorAll<HTMLElement>(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
      );
      if (!focusables || focusables.length === 0) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    const focusTimer = window.setTimeout(() => nameInputRef.current?.focus(), 80);

    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("keydown", onKeyDown);
      window.clearTimeout(focusTimer);
    };
  }, [open, handleClose]);

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      if (submitting) return;
      setError(null);

      const trimmedName = name.trim();
      if (trimmedName.length < 2) {
        setError(copy.invalidName);
        return;
      }

      const digits = getPhoneDigits(phone).replace(/^998/, "");
      if (digits.length !== 9) {
        setError(copy.invalidPhone);
        return;
      }

      setSubmitting(true);
      try {
        const res = await fetch("/api/leads", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: trimmedName,
            phone: `+998${digits}`,
            sourcePath: "lead-popup",
          }),
        });
        if (!res.ok) {
          const data = (await res.json().catch(() => null)) as
            | { error?: string }
            | null;
          throw new Error(data?.error ?? copy.sendFailed);
        }
        setDone(true);
        markDismissed();
        window.setTimeout(() => {
          setMounted(false);
          window.setTimeout(() => setOpen(false), 200);
        }, 2600);
      } catch (err) {
        setError(err instanceof Error ? err.message : copy.sendFailed);
      } finally {
        setSubmitting(false);
      }
    },
    [name, phone, submitting, copy]
  );

  // Admin sahifalarda ko'rsatmaymiz (faqat public locale ostida render bo'ladi, lekin xavfsizlik uchun)
  if (pathname?.startsWith("/admin")) return null;
  if (!open) return null;

  return (
    <div
      className={`fixed inset-0 z-[120] flex items-end justify-center p-4 transition-opacity duration-200 sm:items-center ${
        mounted ? "opacity-100" : "opacity-0"
      }`}
      style={{ backgroundColor: "rgba(13, 27, 42, 0.55)" }}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) handleClose();
      }}
      role="presentation"
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="lead-popup-title"
        className={`relative w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl transition-all duration-200 ${
          mounted ? "translate-y-0 scale-100 opacity-100" : "translate-y-4 scale-95 opacity-0"
        }`}
      >
        <div className="h-1.5 w-full bg-gold" />

        <button
          type="button"
          onClick={handleClose}
          aria-label={copy.close}
          className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full text-txt-light transition-colors hover:bg-surface-light hover:text-txt-primary"
        >
          <X size={20} strokeWidth={2} />
        </button>

        {done ? (
          <div className="flex flex-col items-center px-7 py-12 text-center">
            <CheckCircle2 size={56} className="text-success" strokeWidth={1.75} />
            <h2 className="mt-4 font-outfit text-2xl font-semibold text-txt-primary">
              {copy.successTitle}
            </h2>
            <p className="mt-2 text-txt-muted">{copy.successText}</p>
          </div>
        ) : (
          <div className="px-7 pb-7 pt-6">
            <h2
              id="lead-popup-title"
              className="font-outfit text-2xl font-semibold leading-tight text-txt-primary"
            >
              {copy.title}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-txt-muted">
              {copy.subtitle}
            </p>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
              <div>
                <label
                  htmlFor="lead-name"
                  className="mb-1.5 block text-sm font-medium text-txt-secondary"
                >
                  {copy.nameLabel}
                </label>
                <div className="relative">
                  <User
                    size={18}
                    className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-txt-placeholder"
                  />
                  <input
                    id="lead-name"
                    ref={nameInputRef}
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={copy.namePlaceholder}
                    autoComplete="name"
                    maxLength={120}
                    className="w-full rounded-xl border border-line bg-surface-input py-3 pl-10 pr-3 text-txt-primary outline-none transition-colors placeholder:text-txt-placeholder focus:border-navy-medium focus:ring-2 focus:ring-navy-medium/20"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="lead-phone"
                  className="mb-1.5 block text-sm font-medium text-txt-secondary"
                >
                  {copy.phoneLabel}
                </label>
                <div className="relative">
                  <Phone
                    size={18}
                    className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-txt-placeholder"
                  />
                  <input
                    id="lead-phone"
                    type="tel"
                    inputMode="tel"
                    value={phone}
                    onChange={(e) => setPhone(formatPhoneMask(e.target.value))}
                    onFocus={(e) => {
                      if (!phone.trim() || phone === "+998 ") setPhone("+998 ");
                      requestAnimationFrame(() => {
                        const len = e.target.value.length;
                        e.target.setSelectionRange(len, len);
                      });
                    }}
                    placeholder="+998 (90) 123-45-67"
                    autoComplete="tel"
                    className="w-full rounded-xl border border-line bg-surface-input py-3 pl-10 pr-3 text-txt-primary outline-none transition-colors placeholder:text-txt-placeholder focus:border-navy-medium focus:ring-2 focus:ring-navy-medium/20"
                  />
                </div>
              </div>

              {error && (
                <p className="text-sm text-danger" role="alert">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-xl bg-navy py-3.5 font-outfit text-base font-semibold text-white transition-all hover:bg-navy-light disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting ? copy.submitting : copy.cta}
              </button>

              <p className="text-center text-xs text-txt-light">{copy.privacy}</p>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
