import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Products",
  description:
    "Browse Milano Foods mojito syrups, ice cream powders, and milkshake powders in Ethiopia.",
  alternates: { canonical: "/products" },
  robots: { index: true, follow: true },
  openGraph: {
    title: "Products | Milano Foods",
    description:
      "Browse Milano Foods mojito syrups, ice cream powders, and milkshake powders in Ethiopia.",
    url: "/products",
  },
};

export default function ProductsLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
