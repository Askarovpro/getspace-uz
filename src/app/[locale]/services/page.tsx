import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import ServicesContent from "@/components/services/ServicesContent";
import { isPublicLocale, type PublicLocale } from "@/lib/i18n/config";

const METADATA_BY_LOCALE: Record<PublicLocale, Metadata> = {
  uz: {
    title: "Xizmatlar — tadbirlarni turnkey tashkil qilish | getspace",
    description:
      "To‘y, korporativ va bayramlarni Toshkentda turnkey tashkil qilish. G‘oyadan amalga oshirishgacha to‘liq xizmatlar.",
  },
  ru: {
    title: "Услуги — организация мероприятий под ключ | getspace",
    description:
      "Организация свадеб, корпоративов и праздников в Ташкенте. От идеи до реализации — полный цикл услуг.",
  },
};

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

export default async function LocalizedServicesPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isPublicLocale(locale)) {
    notFound();
  }

  return (
    <>
      <Header />
      <ServicesContent />
      <Footer />
    </>
  );
}
