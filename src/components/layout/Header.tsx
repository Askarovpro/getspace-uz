"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Heart, Menu, X, Globe, Phone } from "lucide-react";
import { usePublicLocale } from "@/components/i18n/LocaleProvider";
import { ICON } from "@/lib/icons";
import { useFavoriteVenueIds } from "@/lib/client/favorites";
import { PUBLIC_LOCALES, type PublicLocale } from "@/lib/i18n/config";
import {
  getPublicPath,
  stripLocalePrefix,
  swapPublicLocale,
} from "@/lib/i18n/paths";

export default function Header() {
  const locale = usePublicLocale();
  const pathname = usePathname();
  const router = useRouter();
  const favoriteIds = useFavoriteVenueIds();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const publicPathname = stripLocalePrefix(pathname);
  const nextLocale = PUBLIC_LOCALES.find(
    (entry) => entry !== locale
  ) as PublicLocale;
  const navItems =
    locale === "uz"
      ? [
          { label: "Tashkilotchilar", href: "#" },
          { label: "Xizmatlar", href: "/services" },
          { label: "Blog", href: "#" },
        ]
      : [
          { label: "Организаторы", href: "#" },
          { label: "Услуги", href: "/services" },
          { label: "Блог", href: "#" },
        ];
  const copy =
    locale === "uz"
      ? {
          switchLanguage: "Tilni almashtirish",
          favorites: "Sevimlilar",
          call: "Qo’ng’iroq qilish",
          menu: "Menyu",
          closeMenu: "Menyuni yopish",
          languageLabel: "Til: O’zbekcha",
          menuTitle: "Menyu",
        }
      : {
          switchLanguage: "Сменить язык",
          favorites: "Избранное",
          call: "Позвонить",
          menu: "Меню",
          closeMenu: "Закрыть меню",
          languageLabel: "Язык: Русский",
          menuTitle: "Меню",
        };

  const handleLocaleChange = () => {
    const search = window.location.search;
    const hash = window.location.hash;
    router.push(`${swapPublicLocale(pathname, nextLocale)}${search}${hash}`);
  };

  const closeMobileMenu = useCallback(() => setMobileMenuOpen(false), []);
  const favoritesHref = `${getPublicPath(locale, "/")}#favorites`;

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeMobileMenu();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [mobileMenuOpen, closeMobileMenu]);

  return (
    <>
      <header className="bg-white border-b border-line sticky top-0 z-50">
        <div className="max-w-container mx-auto px-3 md:px-4 flex items-center h-[50px] md:h-[52px]">
          {/* Logo */}
          <Link
            href={getPublicPath(locale, "/")}
            className="flex items-center shrink-0 mr-4 lg:mr-7"
          >
            <span className="text-h4 font-outfit tracking-tight text-navy font-bold leading-none">
              getspace
            </span>
          </Link>

          {/* Nav — desktop */}
          <nav className="hidden md:flex items-center gap-1 h-full">
            {navItems.map(({ label, href }) => {
              const isActive =
                href === "/"
                  ? publicPathname === "/"
                  : publicPathname.startsWith(href);
              return (
                <Link
                  key={label}
                  href={getPublicPath(locale, href)}
                  className={`relative flex items-center px-2.5 lg:px-3 h-full text-caption font-jakarta transition-colors ${
                    isActive
                      ? "font-semibold text-txt-primary"
                      : "font-medium text-txt-placeholder hover:text-txt-primary"
                  }`}
                >
                  {label}
                  {isActive && (
                    <span className="absolute bottom-0 inset-x-2.5 lg:inset-x-3 h-[2px] bg-navy rounded-full" />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Right side */}
          <div className="ml-auto flex items-center gap-1">
            {/* Language switcher — visible on all sizes */}
            <button
              onClick={handleLocaleChange}
              aria-label={copy.switchLanguage}
              className="flex h-8 rounded-full border-[1.5px] border-line-dark items-center gap-1 px-2.5 text-txt-placeholder hover:border-navy hover:text-navy transition-colors"
            >
              <Globe size={ICON.sm} strokeWidth={1.8} aria-hidden="true" />
              <span className="text-micro font-semibold font-jakarta uppercase">
                {locale}
              </span>
            </button>

            {/* Favorites — desktop only */}
            <Link
              href={favoritesHref}
              aria-label={copy.favorites}
              className="relative hidden sm:flex w-8 h-8 rounded-full border-[1.5px] border-line-dark items-center justify-center text-txt-placeholder hover:border-navy hover:text-navy transition-colors"
            >
              <Heart size={ICON.sm} strokeWidth={1.8} aria-hidden="true" />
              {favoriteIds.length > 0 && (
                <span className="absolute -top-1 -right-1 min-w-4 h-4 px-1 rounded-full bg-danger text-white text-[10px] leading-4 text-center font-bold font-jakarta tabular-nums">
                  {favoriteIds.length}
                </span>
              )}
            </Link>

            {/* Call button — outline on mobile, solid on desktop */}
            <a
              href="tel:+998770609090"
              className="h-8 rounded-full border-[1.5px] border-line-dark text-txt-placeholder hover:border-navy hover:text-navy sm:border-navy sm:bg-navy sm:text-white px-2.5 sm:px-3.5 text-caption font-semibold font-jakarta flex items-center sm:hover:bg-navy/90 active:scale-95 transition-[background-color,transform,box-shadow,border-color,color] duration-200 ml-0.5 sm:shadow-[0_0_10px_rgba(6,45,96,0.28)] sm:hover:shadow-[0_0_16px_rgba(6,45,96,0.42)]"
            >
              <Phone size={ICON.sm} strokeWidth={2} aria-hidden="true" className="shrink-0 sm:mr-1.5" />
              <span className="hidden sm:inline">+998 77 060 90 90</span>
            </a>

            {/* Mobile menu toggle */}
            <button
              onClick={() => setMobileMenuOpen(true)}
              aria-label={copy.menu}
              className="md:hidden w-8 h-8 rounded-full border-[1.5px] border-line-dark flex items-center justify-center text-txt-muted hover:border-navy hover:text-navy transition-colors ml-0.5"
            >
              <Menu size={ICON.md} strokeWidth={1.8} aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      {/* ══════ MOBILE MENU OVERLAY ══════ */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-[200] md:hidden">
          {/* Backdrop */}
          <button
            aria-label={copy.closeMenu}
            className="absolute inset-0 bg-navy-dark/50 backdrop-blur-[2px] animate-[fadeIn_0.2s_ease] border-none cursor-default"
            onClick={closeMobileMenu}
          />

          {/* Panel — slides in from right */}
          <div className="absolute top-0 right-0 bottom-0 w-[280px] bg-white shadow-[−16px_0_48px_rgba(6,45,96,0.15)] animate-[slideInRight_0.3s_ease] flex flex-col overscroll-contain">
            {/* Header */}
            <div className="flex items-center justify-between px-4 h-[50px] border-b border-line shrink-0">
              <span className="text-h4 font-outfit text-txt-primary font-bold">
                {copy.menuTitle}
              </span>
              <button
                onClick={() => setMobileMenuOpen(false)}
                aria-label={copy.closeMenu}
                className="w-8 h-8 rounded-full bg-surface-light flex items-center justify-center text-txt-placeholder hover:text-txt-primary transition-colors"
              >
                <X size={16} strokeWidth={2.2} />
              </button>
            </div>

            {/* Nav links */}
            <nav className="flex-1 px-3 py-3 overflow-y-auto">
              {navItems.map(({ label, href }) => {
                const isActive =
                  href === "/"
                    ? publicPathname === "/"
                    : publicPathname.startsWith(href);
                return (
                  <Link
                    key={label}
                    href={getPublicPath(locale, href)}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center px-4 py-3.5 rounded-xl text-body font-jakarta transition-colors mb-0.5 ${
                      isActive
                        ? "bg-navy/[0.05] text-navy font-semibold"
                        : "text-txt-muted hover:bg-surface-light"
                    }`}
                  >
                    {label}
                  </Link>
                );
              })}
            </nav>

            {/* Bottom actions */}
            <div className="px-5 py-4 border-t border-line space-y-2.5 shrink-0">
              <Link
                href={favoritesHref}
                onClick={() => setMobileMenuOpen(false)}
                className="w-full flex items-center gap-3 px-4 py-3 rounded-xl bg-surface-light text-body-sm font-jakarta text-txt-muted hover:bg-surface-hover transition-colors"
              >
                <Heart size={ICON.md} strokeWidth={1.8} aria-hidden="true" />
                <span className="flex-1">{copy.favorites}</span>
                {favoriteIds.length > 0 && (
                  <span className="min-w-5 h-5 px-1.5 rounded-full bg-danger text-white text-micro leading-5 text-center font-bold font-jakarta tabular-nums">
                    {favoriteIds.length}
                  </span>
                )}
              </Link>
              <button
                onClick={handleLocaleChange}
                className="w-full flex items-center gap-3 px-4 py-3 rounded-xl bg-surface-light text-body-sm font-jakarta text-txt-muted hover:bg-surface-hover transition-colors"
              >
                <Globe size={ICON.md} strokeWidth={1.8} aria-hidden="true" />
                {copy.languageLabel}
              </button>
              <a
                href="tel:+998770609090"
                className="w-full py-3.5 rounded-xl bg-navy text-white text-body-sm font-bold font-outfit flex items-center justify-center gap-2 hover:bg-navy-light active:scale-[0.97] transition-[background-color,transform,box-shadow] duration-200 shadow-[0_0_12px_rgba(6,45,96,0.35)] hover:shadow-[0_0_20px_rgba(6,45,96,0.5)]"
              >
                <Phone size={ICON.sm} strokeWidth={2} />
                {copy.call}
              </a>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
