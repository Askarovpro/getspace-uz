"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { X, PartyPopper, ArrowRight, Check, Clock, Shield, Star } from "lucide-react";
import { usePublicLocale } from "@/components/i18n/LocaleProvider";
import { ICON } from "@/lib/icons";

export default function WelcomePopup() {
  const locale = usePublicLocale();
  const [open, setOpen] = useState(false);
  const [closing, setClosing] = useState(false);
  const [step, setStep] = useState(0);
  const [eventType, setEventType] = useState("");
  const [guests, setGuests] = useState("");
  const [phone, setPhone] = useState("");
  const eventTypes =
    locale === "uz"
      ? [
          { value: "wedding", label: "To‘y", icon: "💍" },
          { value: "corporate", label: "Korporativ", icon: "💼" },
          { value: "birthday", label: "Tug‘ilgan kun", icon: "🎂" },
          { value: "conference", label: "Konferensiya", icon: "🎤" },
          { value: "photo", label: "Fotosessiya", icon: "📸" },
          { value: "other", label: "Boshqa", icon: "✨" },
        ]
      : [
          { value: "wedding", label: "Свадьба", icon: "💍" },
          { value: "corporate", label: "Корпоратив", icon: "💼" },
          { value: "birthday", label: "День рождения", icon: "🎂" },
          { value: "conference", label: "Конференция", icon: "🎤" },
          { value: "photo", label: "Фотосессия", icon: "📸" },
          { value: "other", label: "Другое", icon: "✨" },
        ];
  const guestOptions =
    locale === "uz"
      ? [
          { value: "small", label: "50 gacha" },
          { value: "medium", label: "50–150" },
          { value: "large", label: "150–300" },
          { value: "xlarge", label: "300+" },
        ]
      : [
          { value: "small", label: "до 50" },
          { value: "medium", label: "50–150" },
          { value: "large", label: "150–300" },
          { value: "xlarge", label: "300+" },
        ];
  const copy =
    locale === "uz"
      ? {
          close: "Yopish",
          heroTitleTop: "Tadbiringiz uchun",
          heroTitleBottom: "joy topib beramiz",
          heroText:
            "Rejangizni ayting — biz bepul eng yaxshi variantlarni topib, siz bilan bog‘lanamiz.",
          response: "30 daqiqada javob",
          free: "Bepul",
          venues: "200+ joy",
          chooseVenue: "Joy tanlash",
          noThanks: "Yo‘q, rahmat",
          eventTitle: "Qanday tadbir?",
          eventText: "Turini tanlang, biz mos joylarni topamiz",
          guests: "Mehmonlar",
          phone: "Bog‘lanish telefoni",
          phonePlaceholder: "+998 __ ___ __ __",
          submit: "So‘rov yuborish",
          agreement: "Tugmani bosish orqali siz ma’lumotlarni qayta ishlash shartlariga rozilik bildirasiz",
          successTitle: "So‘rov qabul qilindi!",
          successText: "Biz eng yaxshi joylarni tanlab, 30 daqiqa ichida siz bilan bog‘lanamiz",
          averageResponse: "O‘rtacha javob vaqti — 12 daqiqa",
          browse: "Joylarni ko‘rish",
        }
      : {
          close: "Закрыть",
          heroTitleTop: "Подберём площадку",
          heroTitleBottom: "под ваше мероприятие",
          heroText:
            "Расскажите, что планируете — мы бесплатно найдём лучшие варианты и свяжемся с вами.",
          response: "Ответ за 30 мин",
          free: "Бесплатно",
          venues: "200+ площадок",
          chooseVenue: "Подобрать площадку",
          noThanks: "Нет, спасибо",
          eventTitle: "Какое мероприятие?",
          eventText: "Выберите тип и мы подберём подходящие площадки",
          guests: "Гостей",
          phone: "Телефон для связи",
          phonePlaceholder: "+998 __ ___ __ __",
          submit: "Отправить заявку",
          agreement: "Нажимая кнопку, вы соглашаетесь с условиями обработки данных",
          successTitle: "Заявка принята!",
          successText: "Мы подберём лучшие площадки и свяжемся с вами в течение 30 минут",
          averageResponse: "Среднее время ответа — 12 мин",
          browse: "Смотреть площадки",
        };

  useEffect(() => {
    const seen = localStorage.getItem("getspace_welcome_seen");
    if (seen) return;
    const timer = setTimeout(() => setOpen(true), 3000);
    return () => clearTimeout(timer);
  }, []);

  const animateClose = () => {
    setClosing(true);
    setTimeout(() => {
      setOpen(false);
      setClosing(false);
      localStorage.setItem("getspace_welcome_seen", "1");
    }, 250);
  };

  const handleSubmit = () => {
    setStep(2);
    localStorage.setItem("getspace_welcome_seen", "1");
  };

  if (!open) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-[500] bg-navy-dark/60 backdrop-blur-[3px]"
        style={{
          opacity: closing ? 0 : 1,
          transition: "opacity 0.25s ease",
        }}
        onClick={animateClose}
      />

      {/* Popup */}
      <div className="fixed inset-0 z-[501] flex items-center justify-center p-4 pointer-events-none">
        <div
          className="relative bg-white rounded-[24px] shadow-[0_24px_64px_rgba(6,45,96,0.25),0_0_0_1px_rgba(6,45,96,0.04)] w-full max-w-[460px] overflow-hidden pointer-events-auto"
          style={{
            opacity: closing ? 0 : 1,
            transform: closing ? "translateY(16px) scale(0.97)" : "translateY(0) scale(1)",
            transition: "opacity 0.25s ease, transform 0.25s ease",
            animation: closing ? "none" : "popUp 0.45s cubic-bezier(0.34,1.56,0.64,1)",
          }}
          onClick={(e) => e.stopPropagation()}
        >

          {step === 0 && (
            <>
              {/* Photo hero with overlay */}
              <div className="relative h-[200px] overflow-hidden">
                <Image
                  src="https://images.unsplash.com/photo-1519167758481-83f550bb49b3?w=920&h=400&fit=crop&q=80"
                  alt="Tadbir joyi"
                  fill
                  className="object-cover"
                  sizes="460px"
                  priority
                />
                <div className="absolute inset-0 bg-gradient-to-t from-navy-dark/90 via-navy-dark/40 to-transparent" />

                {/* Close */}
                <button
                  onClick={animateClose}
                  aria-label={copy.close}
                  className="absolute top-3.5 right-3.5 z-10 w-8 h-8 rounded-full bg-white/15 backdrop-blur-md flex items-center justify-center text-white/80 hover:bg-white/25 hover:text-white transition-colors"
                >
                  <X size={16} strokeWidth={2.2} />
                </button>

                {/* Text on image */}
                <div className="absolute bottom-0 left-0 right-0 px-7 pb-6">
                  <h2 className="m-0 text-[26px] leading-[1.15] tracking-[-0.02em] text-white font-outfit font-extrabold">
                    {copy.heroTitleTop}
                    <br />
                    {copy.heroTitleBottom}
                  </h2>
                </div>
              </div>

              {/* Body */}
              <div className="px-7 pt-5 pb-6">
                <p className="m-0 text-body-sm text-txt-light font-jakarta leading-relaxed mb-5">
                  {copy.heroText}
                </p>

                {/* Trust signals */}
                <div className="flex items-center gap-4 mb-6">
                  <div className="flex items-center gap-1.5 text-caption text-txt-lighter font-jakarta">
                    <Clock size={13} className="text-success" />
                    <span>{copy.response}</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-caption text-txt-lighter font-jakarta">
                    <Shield size={13} className="text-success" />
                    <span>{copy.free}</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-caption text-txt-lighter font-jakarta">
                    <Star size={13} className="text-gold" fill="#C9A96E" />
                    <span>{copy.venues}</span>
                  </div>
                </div>

                <button
                  onClick={() => setStep(1)}
                  className="w-full py-[14px] rounded-xl bg-navy text-white text-body font-bold font-outfit flex items-center justify-center gap-2.5 hover:bg-navy-light active:scale-[0.98] transition-all"
                >
                  {copy.chooseVenue}
                  <ArrowRight size={18} strokeWidth={2.2} />
                </button>
                <button
                  onClick={animateClose}
                  className="w-full mt-1.5 py-2.5 text-caption text-txt-disabled font-jakarta hover:text-txt-placeholder transition-colors"
                >
                  {copy.noThanks}
                </button>
              </div>
            </>
          )}

          {step === 1 && (
            <>
              {/* Close */}
              <button
                onClick={animateClose}
                aria-label={copy.close}
                className="absolute top-4 right-4 z-10 w-8 h-8 rounded-full bg-surface-light flex items-center justify-center text-txt-placeholder hover:text-txt-primary hover:bg-surface-hover transition-colors"
              >
                <X size={16} strokeWidth={2.2} />
              </button>

              <div className="px-7 pt-7 pb-6">
                {/* Progress */}
                <div className="flex gap-1.5 mb-5">
                  <div className="flex-1 h-[3px] rounded-full bg-navy" />
                  <div className="flex-1 h-[3px] rounded-full bg-line" />
                </div>

                <h2 className="m-0 text-h3 text-txt-primary font-outfit mb-1">{copy.eventTitle}</h2>
                <p className="m-0 text-caption text-txt-placeholder font-jakarta mb-5">{copy.eventText}</p>

                {/* Event type grid */}
                <div className="grid grid-cols-3 gap-2 mb-5">
                  {eventTypes.map((e) => (
                    <button
                      key={e.value}
                      onClick={() => setEventType(e.value)}
                      className={`relative flex flex-col items-center gap-1.5 py-3.5 px-2 rounded-xl border-[1.5px] text-center transition-all duration-150 ${
                        eventType === e.value
                          ? "border-navy bg-navy/[0.04] shadow-[0_0_0_1px_rgba(6,45,96,0.08)]"
                          : "border-line bg-white hover:border-line-muted hover:bg-surface-card"
                      }`}
                    >
                      {eventType === e.value && (
                        <div className="absolute top-1.5 right-1.5 w-4 h-4 rounded-full bg-navy flex items-center justify-center">
                          <Check size={10} className="text-white" strokeWidth={3} />
                        </div>
                      )}
                      <span className="text-[22px] leading-none">{e.icon}</span>
                      <span className={`text-micro font-jakarta leading-tight ${eventType === e.value ? "text-navy font-bold" : "text-txt-lighter font-medium"}`}>
                        {e.label}
                      </span>
                    </button>
                  ))}
                </div>

                {/* Guest count */}
                <label className="text-caption font-semibold text-txt-muted font-jakarta mb-2 block">{copy.guests}</label>
                <div className="grid grid-cols-4 gap-2 mb-5">
                  {guestOptions.map((g) => (
                    <button
                      key={g.value}
                      onClick={() => setGuests(g.value)}
                      className={`py-2.5 rounded-lg border-[1.5px] text-body-sm font-jakarta text-center transition-all ${
                        guests === g.value
                          ? "border-navy bg-navy/[0.04] text-navy font-bold"
                          : "border-line text-txt-lighter hover:border-line-muted"
                      }`}
                    >
                      {g.label}
                    </button>
                  ))}
                </div>

                {/* Phone */}
                <label className="text-caption font-semibold text-txt-muted font-jakarta mb-2 block">{copy.phone}</label>
                <input
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  placeholder={copy.phonePlaceholder}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border-[1.5px] border-line text-body font-jakarta text-txt-primary bg-white outline-none focus:border-navy focus:shadow-focus-navy transition-all placeholder:text-txt-placeholder/50 mb-5"
                />

                <button
                  onClick={handleSubmit}
                  disabled={!eventType || !phone}
                  className="w-full py-[14px] rounded-xl bg-navy text-white text-body font-bold font-outfit flex items-center justify-center gap-2.5 hover:bg-navy-light active:scale-[0.98] transition-all disabled:opacity-30 disabled:pointer-events-none"
                >
                  {copy.submit}
                  <ArrowRight size={18} strokeWidth={2.2} />
                </button>

                <p className="m-0 mt-3 text-center text-micro text-txt-disabled font-jakarta">
                  {copy.agreement}
                </p>
              </div>
            </>
          )}

          {step === 2 && (
            <>
              {/* Close */}
              <button
                onClick={animateClose}
                aria-label={copy.close}
                className="absolute top-4 right-4 z-10 w-8 h-8 rounded-full bg-surface-light flex items-center justify-center text-txt-placeholder hover:text-txt-primary hover:bg-surface-hover transition-colors"
              >
                <X size={16} strokeWidth={2.2} />
              </button>

              <div className="px-7 pt-10 pb-8 text-center">
                {/* Progress */}
                <div className="flex gap-1.5 mb-8 px-8">
                  <div className="flex-1 h-[3px] rounded-full bg-navy" />
                  <div className="flex-1 h-[3px] rounded-full bg-navy" />
                </div>

                <div className="w-[72px] h-[72px] rounded-[20px] bg-success/10 mx-auto mb-5 flex items-center justify-center animate-[scaleIn_0.4s_ease]">
                  <div className="w-11 h-11 rounded-full bg-success flex items-center justify-center">
                    <Check size={22} className="text-white" strokeWidth={3} />
                  </div>
                </div>

                <h2 className="m-0 text-[22px] leading-tight tracking-[-0.02em] text-txt-primary font-outfit font-extrabold mb-2">{copy.successTitle}</h2>
                <p className="m-0 text-body-sm text-txt-lighter font-jakarta leading-relaxed mb-2">
                  {copy.successText}
                </p>

                <div className="inline-flex items-center gap-1.5 bg-surface-light rounded-full px-3.5 py-1.5 mb-7">
                  <Clock size={13} className="text-success" />
                  <span className="text-caption font-semibold text-txt-muted font-jakarta">{copy.averageResponse}</span>
                </div>

                <button
                  onClick={animateClose}
                  className="w-full py-[14px] rounded-xl bg-navy text-white text-body font-bold font-outfit hover:bg-navy-light active:scale-[0.98] transition-all"
                >
                  {copy.browse}
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </>
  );
}
