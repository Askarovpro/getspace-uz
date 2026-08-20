import type { Metadata } from "next";
import { notFound } from "next/navigation";
import PublicWidgets from "@/components/layout/PublicWidgets";
import { LocaleProvider } from "@/components/i18n/LocaleProvider";
import {
  getLocaleLabel,
  isPublicLocale,
  type PublicLocale,
} from "@/lib/i18n/config";

const METADATA_BY_LOCALE: Record<PublicLocale, Metadata> = {
  uz: {
    title: "getspace — Toshkentda tadbir joylarini topish",
    description:
      "To‘y, korporativ yoki bayram uchun Toshkentdagi ideal tadbir joyini toping. Qulay filterlar va tezkor so‘rov yuborish.",
  },
  ru: {
    title: "getspace — Аренда площадок в Ташкенте",
    description:
      "Найдите идеальную площадку для свадьбы, корпоратива или праздника в Ташкенте. Удобные фильтры и быстрые заявки.",
  },
};

export function generateStaticParams() {
  return [{ locale: "uz" }, { locale: "ru" }];
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isPublicLocale(locale)) {
    return {};
  }

  return METADATA_BY_LOCALE[locale];
}

export default async function PublicLocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  if (!isPublicLocale(locale)) {
    notFound();
  }

  return (
    <LocaleProvider locale={locale}>
      {children}
      <PublicWidgets />
    </LocaleProvider>
  );
}
