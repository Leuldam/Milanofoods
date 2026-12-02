import type { Metadata } from "next";
import { CatalogView } from "@/components/catalog-view";
import { getCategoryDisplayName } from "@/lib/category-helpers";
import { isHiddenCategorySlug } from "@/lib/category-visibility";
import { notFound } from "next/navigation";

function formatFallbackCategoryName(slug: string): string {
  return slug
    .split("-")
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  if (isHiddenCategorySlug(slug)) notFound();
  const categoryName = getCategoryDisplayName(slug, formatFallbackCategoryName(slug));
  const title = categoryName;
  const description = `Browse Milano Foods ${categoryName.toLowerCase()} for cafés, restaurants, and home kitchens across Ethiopia.`;

  return {
    title,
    description,
    alternates: { canonical: `/categories/${slug}` },
    openGraph: {
      title: `${categoryName} | Milano Foods`,
      description,
      url: `/categories/${slug}`,
    },
  };
}

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  if (isHiddenCategorySlug(slug)) notFound();
  return <CatalogView initialCategorySlug={slug} />;
}
