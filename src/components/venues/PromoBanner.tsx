"use client";

import { ArrowRight, Sparkles, CalendarCheck, Users } from "lucide-react";
import { ICON } from "@/lib/icons";

interface PromoBannerProps {
  variant?: "hero" | "inline";
}

export default function PromoBanner({ variant = "hero" }: PromoBannerProps) {
  if (variant === "hero") {
    return (
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-navy-dark via-navy to-navy-medium group cursor-pointer">
        {/* Noise texture */}
        <div
          className="absolute inset-0 opacity-[0.04] pointer-events-none"
          style={{
            backgroundImage:
              'url("data:image/svg+xml,%3Csvg viewBox=\'0 0 256 256\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cfilter id=\'n\'%3E%3CfeTurbulence type=\'fractalNoise\' baseFrequency=\'0.85\' numOctaves=\'4\' stitchTiles=\'stitch\'/%3E%3C/filter%3E%3Crect width=\'256\' height=\'256\' filter=\'url(%23n)\' opacity=\'1\'/%3E%3C/svg%3E")',
          }}
        />

        {/* Decorative circles */}
        <div className="absolute -top-12 -right-12 w-48 h-48 rounded-full border border-white/[0.06]" />
        <div className="absolute -bottom-8 -left-8 w-32 h-32 rounded-full border border-white/[0.04]" />
        <div className="absolute top-1/2 right-1/4 w-2 h-2 rounded-full bg-gold/30" />

        <div className="relative flex flex-col sm:flex-row items-start sm:items-center gap-5 sm:gap-8 p-6 sm:p-8">
          {/* Left content */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-3">
              <div className="flex items-center gap-1.5 bg-gold/20 rounded-full px-3 py-1">
                <Sparkles size={12} className="text-gold" />
                <span className="text-micro text-gold font-outfit uppercase tracking-wider">Спецпредложение</span>
              </div>
            </div>
            <h3 className="m-0 text-h2 sm:text-h1 text-white font-outfit mb-2">
              Скидка 20% на летние площадки
            </h3>
            <p className="m-0 text-body-sm text-white/60 font-jakarta leading-relaxed max-w-md">
              Забронируйте площадку на июнь–август и получите скидку. Более 50 площадок участвуют в акции.
            </p>

            {/* Stats */}
            <div className="flex items-center gap-5 mt-4">
              <div className="flex items-center gap-2">
                <CalendarCheck size={14} className="text-gold/70" />
                <span className="text-caption text-white/50 font-jakarta">до 31 августа</span>
              </div>
              <div className="flex items-center gap-2">
                <Users size={14} className="text-gold/70" />
                <span className="text-caption text-white/50 font-jakarta">50+ площадок</span>
              </div>
            </div>
          </div>

          {/* CTA button */}
          <button className="shrink-0 flex items-center gap-2.5 px-6 py-3.5 rounded-xl bg-gold text-navy-dark text-body-sm font-bold font-outfit hover:bg-gold/90 transition-all duration-200 group-hover:shadow-[0_4px_20px_rgba(201,169,110,0.3)] active:scale-[0.97]">
            Смотреть площадки
            <ArrowRight size={ICON.sm} className="group-hover:translate-x-0.5 transition-transform" />
          </button>
        </div>
      </div>
    );
  }

  // Inline variant — horizontal card between listing rows
  return (
    <div className="col-span-full relative overflow-hidden rounded-2xl bg-gradient-to-r from-surface-light via-white to-surface-light border border-line group cursor-pointer hover:border-gold/40 transition-colors duration-300">
      {/* Subtle gold accent */}
      <div className="absolute top-0 left-0 w-1 h-full bg-gradient-to-b from-gold/60 via-gold to-gold/60 rounded-l-2xl" />

      <div className="relative flex flex-col sm:flex-row items-start sm:items-center gap-4 sm:gap-6 p-5 sm:p-6 pl-6 sm:pl-8">
        {/* Icon */}
        <div className="w-12 h-12 rounded-xl bg-gold/10 flex items-center justify-center shrink-0">
          <Sparkles size={ICON.lg} className="text-gold" strokeWidth={1.5} />
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <h4 className="m-0 text-h4 text-txt-primary font-outfit mb-0.5">
            Нужен организатор мероприятий?
          </h4>
          <p className="m-0 text-body-sm text-txt-lighter font-jakarta">
            Подберём проверенного организатора для вашего мероприятия — бесплатно
          </p>
        </div>

        {/* CTA */}
        <button className="shrink-0 flex items-center gap-2 px-5 py-2.5 rounded-xl border-[1.5px] border-gold/40 bg-white text-body-sm font-semibold text-gold font-jakarta hover:bg-gold hover:text-white hover:border-gold transition-all duration-200">
          Подробнее
          <ArrowRight size={14} />
        </button>
      </div>
    </div>
  );
}
