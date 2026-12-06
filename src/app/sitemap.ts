import type { MetadataRoute } from "next";
import { recipes } from "@/lib/products";
import { HIDDEN_CATEGORY_SLUGS } from "@/lib/category-visibility";
import { prisma } from "@/lib/prisma";
import { siteUrl } from "@/lib/site-url";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const pages = [
    "",
    "/products",
    "/recipes",
    "/reviews",
    "/customer-stories",
    "/quality",
    "/faq",
    "/about",
    "/contact",
    "/delivery",
    "/pickup",
  ];
  const [categories, products] = await Promise.all([
    prisma.category.findMany({
      where: {
        isActive: true,
        slug: { notIn: [...HIDDEN_CATEGORY_SLUGS] },
        products: { some: { isActive: true, isPublished: true } },
      },
      select: { slug: true, updatedAt: true },
    }),
    prisma.product.findMany({
      where: {
        isActive: true,
        isPublished: true,
        category: {
          isActive: true,
          slug: { notIn: [...HIDDEN_CATEGORY_SLUGS] },
        },
      },
      select: { slug: true, updatedAt: true },
    }),
  ]);

  return [
    ...pages.map((path) => ({
      url: `${siteUrl}${path}`,
      changeFrequency: path === "" ? ("weekly" as const) : ("monthly" as const),
      priority: path === "" ? 1 : 0.7,
    })),
    ...categories.map((category) => ({
      url: `${siteUrl}/categories/${category.slug}`,
      lastModified: category.updatedAt,
      changeFrequency: "weekly" as const,
      priority: 0.85,
    })),
    ...products.map((product) => ({
      url: `${siteUrl}/products/${product.slug}`,
      lastModified: product.updatedAt,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
    ...recipes.map((recipe) => ({
      url: `${siteUrl}/recipes/${recipe.slug}`,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
  ];
}
