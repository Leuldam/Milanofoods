import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Contact Us",
  description:
    "Contact Milano Foods in Addis Ababa by phone, WhatsApp, or email for product, retail, wholesale, and café supply inquiries.",
  alternates: { canonical: "/contact" },
  openGraph: {
    title: "Contact Us | Milano Foods",
    description: "Reach Milano Foods by phone, WhatsApp, or email for product and order inquiries.",
    url: "/contact",
  },
};

export default function ContactLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
