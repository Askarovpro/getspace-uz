import {
  DEFAULT_PUBLIC_LOCALE,
  isPublicLocale,
  type PublicLocale,
} from "@/lib/i18n/config";

function withLeadingSlash(value: string) {
  if (!value) return "/";
  return value.startsWith("/") ? value : `/${value}`;
}

export function getPublicPath(locale: PublicLocale, href: string) {
  if (!href.startsWith("/")) {
    return href;
  }

  if (href === "/") {
    return `/${locale}`;
  }

  if (href.startsWith("/admin") || href.startsWith("/api")) {
    return href;
  }

  return `/${locale}${href}`;
}

export function getPublicVenuePath(locale: PublicLocale, slug: string) {
  return `/${locale}/joylar/${slug}`;
}

export function stripLocalePrefix(pathname: string) {
  const normalized = withLeadingSlash(pathname);
  const segments = normalized.split("/");
  const maybeLocale = segments[1];

  if (!maybeLocale || !isPublicLocale(maybeLocale)) {
    return normalized;
  }

  const rest = segments.slice(2).join("/");
  return rest ? `/${rest}` : "/";
}

export function swapPublicLocale(pathname: string, locale: PublicLocale) {
  return getPublicPath(locale, stripLocalePrefix(pathname));
}

export function getInitialPublicPath() {
  return `/${DEFAULT_PUBLIC_LOCALE}`;
}
