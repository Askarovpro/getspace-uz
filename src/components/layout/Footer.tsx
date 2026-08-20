"use client";

import Link from "next/link";
import { usePublicLocale } from "@/components/i18n/LocaleProvider";
import { getPublicPath } from "@/lib/i18n/paths";

function TelegramIcon({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.479.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z" />
    </svg>
  );
}

function InstagramIcon({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

const SOCIALS = [
  { label: "Telegram", href: "https://t.me/getspace_uz", icon: TelegramIcon, color: "hover:text-[#2AABEE] hover:border-[#2AABEE]/30" },
  { label: "Instagram", href: "https://instagram.com/getspace.uz", icon: InstagramIcon, color: "hover:text-[#E4405F] hover:border-[#E4405F]/30" },
];

export default function Footer() {
  const locale = usePublicLocale();
  const copy =
    locale === "uz"
      ? {
          description:
            "Toshkentda tadbir joylarini topish va bron qilish platformasi.",
          city: "Toshkent, O'zbekiston",
        }
      : {
          description:
            "Платформа для поиска и аренды площадок в Ташкенте.",
          city: "Ташкент, Узбекистан",
        };

  return (
    <footer className="border-t border-line bg-white">
      <div className="max-w-container mx-auto px-4 md:px-7 py-6 md:py-7">
        <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
          <div className="min-w-0">
            <Link href={getPublicPath(locale, "/")} className="inline-flex">
              <span className="text-h3 font-outfit tracking-tight font-bold text-navy">
                getspace
              </span>
            </Link>
            <p className="m-0 mt-1.5 max-w-[360px] text-caption font-jakarta leading-relaxed text-txt-placeholder">
              {copy.description}
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center md:justify-end">
            <div className="flex flex-wrap gap-2">
              <a
                href="mailto:hello@getspace.uz"
                className="inline-flex min-h-9 items-center rounded-full border border-line-dark px-3.5 text-caption font-jakarta text-txt-muted transition-colors hover:border-navy/30 hover:text-navy"
              >
                hello@getspace.uz
              </a>
              <a
                href="tel:+998770609090"
                className="inline-flex min-h-9 items-center rounded-full border border-line-dark px-3.5 text-caption font-jakarta text-txt-muted transition-colors hover:border-navy/30 hover:text-navy"
              >
                +998 77 060 90 90
              </a>
            </div>

            <div className="flex items-center gap-2">
              {SOCIALS.map(({ label, href, icon: Icon, color }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className={`flex h-9 w-9 items-center justify-center rounded-full border border-line-dark text-txt-placeholder transition-colors ${color}`}
                >
                  <Icon size={17} />
                </a>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-5 flex flex-col gap-1.5 border-t border-line pt-4 text-micro font-jakarta text-txt-disabled sm:flex-row sm:items-center sm:justify-between">
          <span>© {new Date().getFullYear()} getspace.uz</span>
          <span>{copy.city}</span>
        </div>
      </div>
    </footer>
  );
}
