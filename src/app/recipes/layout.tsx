import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Recipes",
  description:
    "Explore Milano drink and dessert recipes with ingredients and preparation steps.",
  alternates: { canonical: "/recipes" },
  openGraph: {
    title: "Recipes | Milano Foods",
    description:
      "Explore Milano drink and dessert recipes with simple ingredients and preparation steps.",
    url: "/recipes",
  },
};

export default function RecipesLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
