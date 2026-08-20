import { notFound, redirect } from "next/navigation";
import { DEFAULT_PUBLIC_LOCALE } from "@/lib/i18n/config";
import { getPublicVenuePath } from "@/lib/i18n/paths";
import { getPublicVenueById, getPublicVenueBySlug } from "@/lib/server/venues";

export default async function VenueDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const numericId = Number(id);
  const venue = Number.isInteger(numericId)
    ? await getPublicVenueById(numericId, DEFAULT_PUBLIC_LOCALE)
    : await getPublicVenueBySlug(id, DEFAULT_PUBLIC_LOCALE);

  if (!venue) {
    notFound();
  }

  redirect(getPublicVenuePath(DEFAULT_PUBLIC_LOCALE, venue.slug));
}
