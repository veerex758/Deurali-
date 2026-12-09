import type { Metadata } from "next";
import NepalChrome from "@/components/NepalChrome";
import NepalFooter from "@/components/NepalFooter";
import "./nepal.css";

export const metadata: Metadata = {
  title: { default: "Deurali Travel & Tours | Nepal", template: "%s | Deurali Travel & Tours" },
  description: "Explore Nepal through trekking, adventure, wildlife, culture, holidays and travel enquiries with Deurali Travel & Tours.",
  robots: { index: false, follow: false },
};

export default function NepalLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className="np-site">
      <NepalChrome />
      <div id="nepal-main">{children}</div>
      <NepalFooter />
    </div>
  );
}