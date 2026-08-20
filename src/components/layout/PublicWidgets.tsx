import Script from "next/script";
import LeadPopupModal from "@/components/layout/LeadPopupModal";

export default function PublicWidgets() {
  return (
    <>
      <Script
        id="jivosite-widget"
        src="//code.jivosite.com/widget/GjJHK1nZ0Z"
        strategy="afterInteractive"
      />
      <LeadPopupModal />
    </>
  );
}
