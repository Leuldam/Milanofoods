import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CatalogView } from "@/components/catalog-view";
import {
  getCachedPublicCategories,
  getCachedPublicCategoryBySlug,
  getCachedPublicProducts,
} from "@/lib/catalog-data";
import { getCategoryDescription, getCategoryDisplayName } from "@/lib/category-helpers";
import { isHiddenCategorySlug } from "@/lib/category-visibility";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  if (isHiddenCategorySlug(slug)) notFound();

  const category = await getCachedPublicCategoryBySlug(slug);
  if (!category) notFound();

  const categoryName = getCategoryDisplayName(category.slug, category.name);
  const description = getCategoryDescription(
    category.slug,
    category.description,
    categoryName,
  );

  return {
    title: categoryName,
    description,
    alternates: { canonical: `/categories/${category.slug}` },
    robots: { index: true, follow: true },
    openGraph: {
      type: "website",
      title: `${categoryName} | Milano Foods`,
      description,
      url: `/categories/${category.slug}`,
      ...(category.imageUrl
        ? { images: [{ url: category.imageUrl, alt: categoryName }] }
        : {}),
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

  const [category, categories, products] = await Promise.all([
    getCachedPublicCategoryBySlug(slug),
    getCachedPublicCategories(),
    getCachedPublicProducts(slug),
  ]);

  if (!category) notFound();

  return (
    <CatalogView
      initialCategorySlug={category.slug}
      initialCategories={categories}
      initialProducts={products}
    />
  );
}
