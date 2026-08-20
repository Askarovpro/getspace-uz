import type { PublicLocale } from "@/lib/i18n/config";

export type LocaleText = Partial<Record<PublicLocale, string>>;

export function makeLocaleText(
  uz: string,
  ru?: string
): Record<PublicLocale, string> {
  return {
    uz,
    ru: ru ?? uz,
  };
}

export function normalizeLocaleText(
  value: Partial<Record<PublicLocale, string | null | undefined>> | null | undefined,
  fallback = ""
): Record<PublicLocale, string> {
  const normalizedFallback = fallback.trim();
  const uz = value?.uz?.trim() || normalizedFallback;
  const ru = value?.ru?.trim() || uz || normalizedFallback;

  return {
    uz,
    ru,
  };
}

export function localizeText(
  locale: PublicLocale,
  value: LocaleText | string | null | undefined,
  fallback = ""
) {
  if (!value) return fallback;
  if (typeof value === "string") return value;

  return value[locale] ?? value.uz ?? value.ru ?? fallback;
}
