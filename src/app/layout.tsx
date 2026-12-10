import type { Metadata, Viewport } from "next";
import { Outfit, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { WhatsAppFloat } from "@/components/layout/WhatsAppFloat";
import { Preloader } from "@/components/layout/Preloader";
import { SmoothScroll } from "@/components/layout/SmoothScroll";
import { site } from "@/lib/site";

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin", "latin-ext"],
});

const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin", "latin-ext"],
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: "Niğde Tyana Turizm | Niğde Çıkışlı Günübirlik ve Konaklamalı Turlar",
    template: "%s | Niğde Tyana Turizm",
  },
  description:
    "Niğde çıkışlı Kapadokya, Erciyes, Mardin, GAP, Karadeniz, Ege ve İstanbul turları. TÜRSAB 17040 belgeli Niğde Tyana Turizm ile keşfet, hayal et, yaşa!",
  openGraph: {
    type: "website",
    locale: "tr_TR",
    siteName: site.name,
    images: ["/images/bg-taryn.webp"],
  },
};

export const viewport: Viewport = {
  themeColor: "#e10600",
};

const orgJsonLd = {
  "@context": "https://schema.org",
  "@type": "TravelAgency",
  name: site.name,
  legalName: site.legalName,
  url: site.url,
  logo: `${site.url}/images/logo.webp`,
  telephone: site.phones[0],
  email: site.email,
  address: {
    "@type": "PostalAddress",
    streetAddress: "Kale Mah. Emin Erişirgil Bulv. Nahita Center İş Merkezi No:16/94",
    addressLocality: "Niğde",
    addressRegion: "Niğde",
    addressCountry: "TR",
  },
  sameAs: [site.instagram, site.facebook],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="tr" className={`${jakarta.variable} ${outfit.variable} antialiased`}>
      <body className="flex min-h-screen flex-col font-sans">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }}
        />
        <Preloader />
        <SmoothScroll />
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
        <WhatsAppFloat />
      </body>
    </html>
  );
}
