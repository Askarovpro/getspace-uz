import { redirect } from "next/navigation";
import { getInitialPublicPath } from "@/lib/i18n/paths";

export default function HomePage() {
  redirect(getInitialPublicPath());
}
