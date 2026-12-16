import type { Metadata } from "next";

import { AiChatWidget } from "@/components/ai-chat-widget";
import { AnnouncementBar } from "@/components/announcement-bar";
import { CartDrawer } from "@/components/cart-drawer";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { JsonLd } from "@/components/json-ld";
import { QuickViewModal } from "@/components/quick-view-modal";
import { StoreProvider } from "@/context/store-context";

import "./globals.css";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  applicationName: "Kairali Sweets",
  title: {
    default: "Kairali Sweets | Artisanal Kozhikoden Halwa & Luxury Kerala Mithai",
    template: "%s | Kairali Sweets",
  },
  description:
    "Order authentic Kozhikoden halwa, 24-variety assorted gift boxes, tender coconut halwa, Pistachio Kunafa mithai, and Kerala coconut-oil banana chips. Zero maida, zero palm oil, zero preservatives with pan-India express delivery.",
  keywords: [
    "Kairali Sweets",
    "Kozhikoden Halwa",
    "Calicut Halwa Online",
    "Kerala Mithai Gift Box",
    "Assorted Halwa Box",
    "Pistachio Kunafa Halwa",
    "Tender Coconut Halwa",
    "Kerala Banana Chips",
    "Corporate Diwali Gifting Kerala",
  ],
  authors: [{ name: "Kairali Sweets Heritage Foods" }],
  creator: "Kairali Sweets",
  publisher: "Kairali Sweets Heritage Foods Pvt. Ltd.",
  category: "Food & Artisanal Sweets",
  icons: {
    icon: [
      { url: "/favicon.ico?v=4", sizes: "any" },
      { url: "/favicon-32x32.png?v=4", type: "image/png", sizes: "32x32" },
      { url: "/icon.png?v=4", type: "image/png", sizes: "512x512" },
    ],
    shortcut: "/favicon.ico?v=4",
    apple: [{ url: "/apple-touch-icon.png?v=4", sizes: "180x180", type: "image/png" }],
  },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: SITE_URL,
    siteName: "Kairali Sweets",
    title: "Kairali Sweets | Artisanal Kozhikoden Halwa & Luxury Gifting",
    description:
      "Handcrafted Kerala sweets & 24-variety Kozhikoden halwa gift boxes. Pure coconut oil, unrefined palm jaggery, zero maida & zero preservatives.",
    images: [
      {
        url: "/images/kairali/brand/hero_banner.jpeg",
        width: 1200,
        height: 630,
        alt: "Kairali Sweets Artisanal Kozhikoden Halwa Gift Box",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Kairali Sweets | Artisanal Kozhikoden Halwa & Luxury Gifting",
    description:
      "Authentic Kerala halwa slow-cooked in brass urulis with pure coconut oil & palm jaggery.",
    images: ["/images/kairali/brand/hero_banner.jpeg"],
  },
  alternates: {
    canonical: SITE_URL,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const organizationSchema = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "Kairali Sweets",
    url: SITE_URL,
    logo: `${SITE_URL}/images/kairali/brand/logo.png`,
    description:
      "Artisanal Kozhikoden Halwa & luxury Kerala mithai handcrafted in pure coconut oil and cow ghee.",
    address: {
      "@type": "PostalAddress",
      streetAddress: "Sweet Meat Street (SM Street)",
      addressLocality: "Kozhikode",
      addressRegion: "Kerala",
      postalCode: "673001",
      addressCountry: "IN",
    },
    contactPoint: {
      "@type": "ContactPoint",
      telephone: "+91-495-272-4800",
      contactType: "customer service",
    },
  };

  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,600;0,700;1,600&family=Poppins:wght@400;500;600;700&display=swap"
        />
      </head>
      <body className="min-h-screen flex flex-col font-sans antialiased bg-background text-foreground">
        <JsonLd data={organizationSchema} />
        <StoreProvider>
          <AnnouncementBar />
          <Header />
          <main className="flex-1">{children}</main>
          <Footer />
          <CartDrawer />
          <QuickViewModal />
          <AiChatWidget />
        </StoreProvider>
      </body>
    </html>
  );
}
