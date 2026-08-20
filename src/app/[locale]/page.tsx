import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import ListingContent from "@/components/venues/ListingContent";
import { isPublicLocale } from "@/lib/i18n/config";
import { getPublicAdBanner } from "@/lib/server/ads";
import { getPublicVenues } from "@/lib/server/venues";
import { notFound } from "next/navigation";

export const revalidate = 60;

export default async function LocalizedHomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isPublicLocale(locale)) {
    notFound();
  }

  const [venues, inlineAd] = await Promise.all([
    getPublicVenues(locale),
    getPublicAdBanner("listing_inline", locale),
  ]);

  return (
    <>
      <Header />
      <ListingContent venues={venues} inlineAd={inlineAd} />
      <Footer />
    </>
  );
}
