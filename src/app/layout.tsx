import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { StoreProvider } from "@/components/store-provider";
import { LocalizationProvider } from "@/components/localization-provider";
import { SiteHeader, SiteFooter, SiteWhatsApp } from "@/components/site-chrome";
import { ScrollAnimations } from "@/components/scroll-animations";

// Fonts are self-hosted (variable latin subsets from Google Fonts) so the
// build never depends on fetching from fonts.googleapis.com.
const jakarta = localFont({
  src: [{ path: "./fonts/plus-jakarta-sans-latin.woff2", weight: "400 800", style: "normal" }],
  variable: "--font-jakarta",
  display: "swap",
  fallback: ["-apple-system", "BlinkMacSystemFont", "Segoe UI", "sans-serif"],
});

const cormorant = localFont({
  src: [
    { path: "./fonts/cormorant-garamond-latin.woff2", weight: "500 700", style: "normal" },
    { path: "./fonts/cormorant-garamond-latin-italic.woff2", weight: "500 700", style: "italic" },
  ],
  variable: "--font-cormorant",
  display: "swap",
  fallback: ["Georgia", "serif"],
});

const siteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://milanofoodprocessing.com"
).replace(/\/+$/, "");

export const metadata: Metadata = {
  title: {
    default: "Milano Food Processing | Mojito Syrups, Ice Cream & Milkshake Powders in Ethiopia",
    template: "%s | Milano Food Processing",
  },
  description:
    "Milano Food Processing (Milano Foods) in Addis Ababa, Ethiopia — premium mojito syrups, ice cream powders, and milkshake powders for homes, cafés, and food businesses.",
  metadataBase: new URL(siteUrl),
  alternates: { canonical: "/" },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "48x48" },
      { url: "/favicon-48.png", type: "image/png", sizes: "48x48" },
      { url: "/favicon-192.png", type: "image/png", sizes: "192x192" },
    ],
    shortcut: "/favicon.ico",
    apple: [{ url: "/apple-icon.png", sizes: "180x180", type: "image/png" }],
  },
  openGraph: {
    type: "website",
    locale: "en_ET",
    siteName: "Milano Food Processing",
    title: "Milano Food Processing | Mojito Syrups, Ice Cream & Milkshake Powders in Ethiopia",
    description:
      "Milano Food Processing (Milano Foods) in Addis Ababa, Ethiopia — premium mojito syrups, ice cream powders, and milkshake powders.",
    images: [{ url: "/images/banner.png", width: 1200, height: 630, alt: "Milano Food Processing drink and dessert product range" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Milano Food Processing | Drink & Dessert Products in Ethiopia",
    description:
      "Explore Milano Foods mojito syrups, ice cream powders, milkshake powders, and recipes.",
    images: ["/images/banner.png"],
  },
  robots: { index: true, follow: true },
};

const structuredData = [
  {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${siteUrl}/#organization`,
    name: "Milano Foods",
    alternateName: ["Milano Food Processing", "Milano Foods Ethiopia"],
    legalName: "Milano Food Processing",
    url: siteUrl,
    logo: {
      "@type": "ImageObject",
      url: `${siteUrl}/images/milano-brand-badge.png`,
      width: 512,
      height: 512,
    },
    image: `${siteUrl}/images/banner.png`,
    description: "Ethiopian food and beverage manufacturer offering mojito syrups, ice cream powders, and milkshake products.",
    email: "milanofoodprocessing@gmail.com",
    telephone: "+251980637293",
    sameAs: ["https://www.tiktok.com/@milanofoodprocessing"],
    address: {
      "@type": "PostalAddress",
      addressLocality: "Addis Ababa",
      addressCountry: "ET",
    },
    areaServed: {
      "@type": "Country",
      name: "Ethiopia",
    },
    contactPoint: [
      {
        "@type": "ContactPoint",
        telephone: "+251980637293",
        email: "milanofoodprocessing@gmail.com",
        contactType: "customer service",
        areaServed: "ET",
        availableLanguage: ["English", "Amharic", "Arabic", "French"],
      },
      {
        "@type": "ContactPoint",
        telephone: "+251933330065",
        contactType: "customer service",
        areaServed: "ET",
        availableLanguage: ["English", "Amharic", "Arabic", "French"],
      },
    ],
    knowsAbout: ["Mojito syrups", "Ice cream powders", "Milkshake products", "Food service products"],
  },
  {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${siteUrl}/#website`,
    name: "Milano Food Processing",
    alternateName: ["Milano Food Processing", "Milano Foods Ethiopia"],
    url: siteUrl,
    inLanguage: ["en", "am", "ar", "fr"],
    publisher: {
      "@id": `${siteUrl}/#organization`,
    },
  },
  {
    "@context": "https://schema.org",
    "@type": "SiteNavigationElement",
    "@id": `${siteUrl}/#nav-products`,
    name: "Products",
    description: "Browse Milano Foods mojito syrups, ice cream powders, and milkshake powders.",
    url: `${siteUrl}/products`,
  },
  {
    "@context": "https://schema.org",
    "@type": "SiteNavigationElement",
    "@id": `${siteUrl}/#nav-recipes`,
    name: "Recipes",
    description: "Explore Milano Foods drink and dessert recipes for cafés and home kitchens.",
    url: `${siteUrl}/recipes`,
  },
  {
    "@context": "https://schema.org",
    "@type": "SiteNavigationElement",
    "@id": `${siteUrl}/#nav-about`,
    name: "About Us",
    description: "Check out about Milano Food Processing in Addis Ababa, Ethiopia.",
    url: `${siteUrl}/about`,
  },
  {
    "@context": "https://schema.org",
    "@type": "SiteNavigationElement",
    "@id": `${siteUrl}/#nav-contact`,
    name: "Contact Us",
    description: "Contact Milano Foods in Addis Ababa by phone, WhatsApp, or email.",
    url: `${siteUrl}/contact`,
  },
];

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en" className={`${jakarta.variable} ${cormorant.variable}`} data-scroll-behavior="smooth" suppressHydrationWarning><body><LocalizationProvider><StoreProvider><ScrollAnimations /><SiteHeader />{children}<SiteFooter /><SiteWhatsApp /></StoreProvider></LocalizationProvider>{structuredData.map((schema) => <script key={schema["@id"]} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />)}</body></html>;
}