"use client";

import { useState } from "react";
import { LoaderCircle, Star } from "lucide-react";
import { usePublicLocale } from "@/components/i18n/LocaleProvider";
import { getPublicVenuePath } from "@/lib/i18n/paths";
import { ICON } from "@/lib/icons";

interface VenueReviewFormProps {
  venueId: number;
  venueSlug: string;
}

async function readJsonResponse(response: Response) {
  const text = await response.text();
  if (!text) {
    return null;
  }

  try {
    return JSON.parse(text) as { error?: string };
  } catch {
    return null;
  }
}

export default function VenueReviewForm({
  venueId,
  venueSlug,
}: VenueReviewFormProps) {
  const locale = usePublicLocale();
  const [isOpen, setIsOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [rating, setRating] = useState(0);
  const [text, setText] = useState("");
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const copy =
    locale === "uz"
      ? {
          title: "Sharh qoldirish",
          subtitle:
            "Ism, telefon va taassurotingizni yozing. Admin tasdiqlagach saytda chiqadi.",
          name: "Ismingiz",
          phone: "Telefon raqam",
          text: "Sharhingiz",
          placeholder: "Bu joy haqida qisqacha yozing...",
          action: "Sharh yuborish",
          opening: "Sharh qoldirish",
          close: "Bekor qilish",
          success:
            "Rahmat. Sharhingiz qabul qilindi va tekshiruvdan keyin saytda chiqadi.",
          rating: "Baholash",
        }
      : {
          title: "Оставить отзыв",
          subtitle:
            "Укажите имя, телефон и впечатление. После проверки отзыв появится на сайте.",
          name: "Ваше имя",
          phone: "Номер телефона",
          text: "Ваш отзыв",
          placeholder: "Коротко напишите, как прошло мероприятие...",
          action: "Отправить отзыв",
          opening: "Оставить отзыв",
          close: "Отмена",
          success:
            "Спасибо. Отзыв получен и появится на сайте после проверки.",
          rating: "Оценка",
        };

  const canSubmit =
    name.trim().length >= 2 &&
    phone.trim().length >= 7 &&
    rating >= 1 &&
    text.trim().length >= 10;

  const resetForm = () => {
    setName("");
    setPhone("");
    setRating(0);
    setText("");
  };

  const handleSubmit = async () => {
    if (!canSubmit || isSubmitting) {
      return;
    }

    try {
      setIsSubmitting(true);
      setError(null);
      setNotice(null);

      const response = await fetch("/api/reviews", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          venueId,
          name,
          phone,
          rating,
          text,
          sourcePath: getPublicVenuePath(locale, venueSlug),
        }),
      });
      const data = await readJsonResponse(response);

      if (!response.ok) {
        throw new Error(data?.error ?? "Sharhni yuborib bo‘lmadi.");
      }

      resetForm();
      setIsOpen(false);
      setNotice(copy.success);
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : "Sharhni yuborib bo‘lmadi."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="mt-6 rounded-2xl border border-[#E8ECF0] bg-surface-light/40 p-4 sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="text-body font-semibold text-txt-primary font-outfit">
            {copy.title}
          </div>
          <div className="mt-1 text-caption text-txt-placeholder font-jakarta">
            {copy.subtitle}
          </div>
        </div>
        {!isOpen && (
          <button
            onClick={() => setIsOpen(true)}
            className="shrink-0 px-4 py-2 rounded-xl bg-navy text-white text-body-sm font-jakarta border-none cursor-pointer hover:bg-navy-light transition-colors"
            type="button"
          >
            {copy.opening}
          </button>
        )}
      </div>

      {notice && (
        <div className="mt-4 rounded-xl border border-success/20 bg-success-bg px-4 py-3 text-body-sm text-success font-jakarta">
          {notice}
        </div>
      )}

      {error && (
        <div className="mt-4 rounded-xl border border-danger/20 bg-danger/5 px-4 py-3 text-body-sm text-danger font-jakarta">
          {error}
        </div>
      )}

      {isOpen && (
        <div className="mt-4 space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder={copy.name}
              className="w-full px-4 py-3 rounded-xl border-[1.5px] border-[#E8ECF0] bg-white text-body font-jakarta text-txt-primary outline-none focus:border-navy transition-colors"
            />
            <input
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
              placeholder={copy.phone}
              className="w-full px-4 py-3 rounded-xl border-[1.5px] border-[#E8ECF0] bg-white text-body font-jakarta text-txt-primary outline-none focus:border-navy transition-colors"
            />
          </div>

          <div>
            <div className="text-caption font-semibold text-txt-muted font-jakarta mb-2">
              {copy.rating}
            </div>
            <div className="flex items-center gap-1.5">
              {[1, 2, 3, 4, 5].map((value) => {
                const active = value <= rating;
                return (
                  <button
                    key={value}
                    onClick={() => setRating(value)}
                    className="w-9 h-9 rounded-full border-none bg-white cursor-pointer flex items-center justify-center"
                    type="button"
                    aria-label={`${value}`}
                  >
                    <Star
                      size={ICON.md}
                      fill={active ? "#C9A96E" : "none"}
                      color={active ? "#C9A96E" : "#D5DAE3"}
                      strokeWidth={1.8}
                    />
                  </button>
                );
              })}
            </div>
          </div>

          <textarea
            value={text}
            onChange={(event) => setText(event.target.value)}
            rows={4}
            placeholder={copy.placeholder}
            className="w-full px-4 py-3 rounded-xl border-[1.5px] border-[#E8ECF0] bg-white text-body font-jakarta text-txt-primary outline-none focus:border-navy transition-colors resize-y"
          />

          <div className="flex items-center gap-2">
            <button
              onClick={() => void handleSubmit()}
              disabled={!canSubmit || isSubmitting}
              className="px-4 py-3 rounded-xl bg-navy text-white text-body-sm font-jakarta border-none cursor-pointer disabled:opacity-60 hover:bg-navy-light transition-colors"
              type="button"
            >
              {isSubmitting ? (
                <span className="inline-flex items-center gap-2">
                  <LoaderCircle size={14} className="animate-spin" />
                  {copy.action}
                </span>
              ) : (
                copy.action
              )}
            </button>
            <button
              onClick={() => setIsOpen(false)}
              className="px-4 py-3 rounded-xl bg-white text-txt-muted text-body-sm font-jakarta border border-[#E8ECF0] cursor-pointer hover:border-navy hover:text-navy transition-colors"
              type="button"
            >
              {copy.close}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
