import { notFound, redirect } from "next/navigation";
import { isPublicLocale } from "@/lib/i18n/config";
import { getPublicVenuePath } from "@/lib/i18n/paths";
import { getPublicVenueById, getPublicVenueBySlug } from "@/lib/server/venues";

interface PageProps {
  params: Promise<{ locale: string; id: string }>;
}

export default async function LegacyLocalizedVenueDetailPage({ params }: PageProps) {
  const { locale, id } = await params;
  if (!isPublicLocale(locale)) {
    notFound();
  }

  const numericId = Number(id);
  const venue = Number.isInteger(numericId)
    ? await getPublicVenueById(numericId, locale)
    : await getPublicVenueBySlug(id, locale);

  if (!venue) {
    notFound();
  }

  redirect(getPublicVenuePath(locale, venue.slug));
}
