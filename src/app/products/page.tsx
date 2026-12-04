import type { Metadata } from "next";
import { CatalogView } from "@/components/catalog-view";
import {
  getCachedPublicCategories,
  getCachedPublicProducts,
  resolveCategoryParam,
} from "@/lib/catalog-data";
import { getCategoryDescription, getCategoryDisplayName } from "@/lib/category-helpers";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type ProductsSearchParams = Promise<{ category?: string | string[] }>;

function extractCategoryParam(value?: string | string[]): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

export async function generateMetadata({
  searchParams,
}: {
  searchParams: ProductsSearchParams;
}): Promise<Metadata> {
  const params = await searchParams;
  const rawCategory = extractCategoryParam(params.category);
  const categories = await getCachedPublicCategories();
  const matchedCategory = resolveCategoryParam(categories, rawCategory);

  if (matchedCategory) {
    const displayName = getCategoryDisplayName(
      matchedCategory.slug,
      matchedCategory.name,
    );
    const description = getCategoryDescription(
      matchedCategory.slug,
      matchedCategory.description,
      displayName,
    );

    return {
      title: displayName,
      description,
      alternates: { canonical: `/categories/${matchedCategory.slug}` },
      robots: { index: true, follow: true },
      openGraph: {
        type: "website",
        title: `${displayName} | Milano Foods`,
        description,
        url: `/categories/${matchedCategory.slug}`,
        ...(matchedCategory.imageUrl
          ? { images: [{ url: matchedCategory.imageUrl, alt: displayName }] }
          : {}),
      },
    };
  }

  return {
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
}

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: ProductsSearchParams;
}) {
  const params = await searchParams;
  const rawCategory = extractCategoryParam(params.category);
  const [categories, products] = await Promise.all([
    getCachedPublicCategories(),
    getCachedPublicProducts(),
  ]);
  const matchedCategory = resolveCategoryParam(categories, rawCategory);

  return (
    <CatalogView
      initialCategorySlug={matchedCategory?.slug}
      initialCategories={categories}
      initialProducts={products}
    />
  );
}
