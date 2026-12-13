import type { Metadata } from "next";
import "./globals.css";
import SiteHeader from "@/components/site-header";
import SiteFooter from "@/components/site-footer";
import AssistantWidget from "@/components/assistant-widget";

export const metadata: Metadata = {
  title: {
    default: "Dazabeth Hotels | A considered stay in Kabba",
    template: "%s | Dazabeth Hotels"
  },
  description: "Discover Dazabeth Hotels in Kabba, Kogi State. Make an accommodation, dining or event enquiry directly with the hotel team.",
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://dazabeth-hotels.vercel.app"),
  openGraph: {
    title: "Dazabeth Hotels | A considered stay in Kabba",
    description: "Stay, dine and gather at Dazabeth Hotels in Kabba, Kogi State.",
    type: "website",
    locale: "en_NG"
  },
  robots: { index: false, follow: false }
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <SiteHeader />
        <main>{children}</main>
        <SiteFooter />
        <AssistantWidget />
      </body>
    </html>
  );
}