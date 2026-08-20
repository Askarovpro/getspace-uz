import { redirect } from "next/navigation";
import { DEFAULT_PUBLIC_LOCALE } from "@/lib/i18n/config";
import { getPublicVenuePath } from "@/lib/i18n/paths";

export default async function DefaultLocaleVenueDetailBySlugPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  redirect(getPublicVenuePath(DEFAULT_PUBLIC_LOCALE, slug));
}
