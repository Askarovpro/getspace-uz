export const PUBLIC_LOCALES = ["uz", "ru"] as const;

export type PublicLocale = (typeof PUBLIC_LOCALES)[number];

export const DEFAULT_PUBLIC_LOCALE: PublicLocale = "uz";

export function isPublicLocale(value: string): value is PublicLocale {
  return PUBLIC_LOCALES.includes(value as PublicLocale);
}

export function getLocaleLabel(locale: PublicLocale) {
  return locale === "uz" ? "O‘zbekcha" : "Русский";
}
