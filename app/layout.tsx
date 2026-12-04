import type { Metadata, Viewport } from "next";
import "./globals.css";
import "./phase-4-5.css";
import "./phase-8.css";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import ChatLauncher from "@/components/ChatLauncher";
import ConditionalPublicChrome from "@/components/ConditionalPublicChrome";

export const metadata: Metadata = {
  metadataBase: process.env.NEXT_PUBLIC_SITE_URL ? new URL(process.env.NEXT_PUBLIC_SITE_URL) : undefined,
  title: {
    default: "Deurali Travel | Wherever You Fly",
    template: "%s | Deurali Travel"
  },
  description: "Independent travel specialists established in 2005, with a focus on Nepal flights and personal support for international travel enquiries. Based in South Harrow, London.",
  robots: {
    index: false,
    follow: false,
    nocache: true
  },
  openGraph: {
    title: "Deurali Travel | Wherever You Fly",
    description: "Personal travel support for Nepal flights and international travel enquiries.",
    type: "website",
    locale: "en_GB",
    images: [
      {
        url: "https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=1200&q=85",
        width: 1200,
        height: 630,
        alt: "Himalayan mountain landscape in Nepal"
      }
    ]
  },
  twitter: {
    card: "summary_large_image",
    title: "Deurali Travel | Wherever You Fly",
    description: "Personal travel support for Nepal flights and international travel enquiries."
  }
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#073B2C"
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en-GB">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link rel="preconnect" href="https://images.unsplash.com" />
      </head>
      <body>
        <div className="site-shell">
          <ConditionalPublicChrome><SiteHeader /><ChatLauncher /></ConditionalPublicChrome>
          <main id="main-content" className="site-main" tabIndex={-1}>{children}</main>
          <ConditionalPublicChrome><SiteFooter /></ConditionalPublicChrome>
        </div>
      </body>
    </html>
  );
}
