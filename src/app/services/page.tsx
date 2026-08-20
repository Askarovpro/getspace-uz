import { redirect } from "next/navigation";
import { getPublicPath } from "@/lib/i18n/paths";
import { DEFAULT_PUBLIC_LOCALE } from "@/lib/i18n/config";

export default function ServicesPage() {
  redirect(getPublicPath(DEFAULT_PUBLIC_LOCALE, "/services"));
}
