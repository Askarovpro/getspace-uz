import { notFound } from "next/navigation";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import DetailContent from "@/components/venues/DetailContent";
import { isPublicLocale } from "@/lib/i18n/config";
import { getPublicVenueBySlug, getPublicVenues } from "@/lib/server/venues";

interface PageProps {
  params: Promise<{ locale: string; slug: string }>;
}

export const revalidate = 60;

export async function generateMetadata({ params }: PageProps) {
  const { locale, slug } = await params;
  if (!isPublicLocale(locale)) {
    return {};
  }

  const venue = await getPublicVenueBySlug(slug, locale);
  if (!venue) {
    return { title: locale === "uz" ? "Joy topilmadi" : "Площадка не найдена" };
  }

  return {
    title: `${venue.name} — ${venue.studio} | getspace`,
    description: venue.description,
  };
}

export default async function LocalizedVenueDetailBySlugPage({ params }: PageProps) {
  const { locale, slug } = await params;
  if (!isPublicLocale(locale)) {
    notFound();
  }

  const venue = await getPublicVenueBySlug(slug, locale);

  if (!venue) notFound();

  const similarVenues = (await getPublicVenues(locale))
    .filter((entry) => entry.id !== venue.id)
    .slice(0, 3);

  return (
    <>
      <Header />
      <DetailContent venue={venue} similarVenues={similarVenues} />
      <Footer />
    </>
  );
}
