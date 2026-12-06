import type { Metadata } from "next";
import { HomePartnersShowcase } from "@/components/sections";

export const metadata: Metadata = {
  title: "Partner Testimonials",
  description:
    "Discover Milano Foods' business partners and the role our drink and dessert products play in their businesses.",
  alternates: { canonical: "/customer-stories" },
  openGraph: {
    title: "Partner Testimonials | Milano Foods",
    description:
      "Discover Milano Foods' business partners and the role our drink and dessert products play in their businesses.",
    url: "/customer-stories",
  },
};

export default function CustomerStoriesPage() {
  return (
    <main>
      <HomePartnersShowcase headingLevel="h1" />
    </main>
  );
}
