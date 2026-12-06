import { cache } from "react";
import type { StoreProduct } from "@/components/product-card";
import { type CategorySummary, getCategoryDisplayName } from "@/lib/category-helpers";
import { HIDDEN_CATEGORY_SLUGS, isHiddenCategorySlug } from "@/lib/category-visibility";
import { prisma } from "@/lib/prisma";
import { getAdditionalPackagingOptions } from "@/lib/product-packaging";
import {
  getCategoryImageUrl,
  getProductGalleryImageUrls,
  getProductImageUrl,
} from "@/lib/product-images";
import { getMojitoSyrupImage } from "@/lib/products";

// Products are always available: there is no stock tracking on the storefront.
const ALWAYS_AVAILABLE_UNITS = 1_000_000;

export type PublicCatalogProduct = StoreProduct & {
  databaseId: string;
  imageUrl: string;
};

function mapCategory(category: {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  imageUrl: string | null;
  updatedAt: Date;
}): CategorySummary {
  return {
    id: category.id,
    name: category.name,
    slug: category.slug,
    description: category.description || "",
    imageUrl: getCategoryImageUrl(
      category.imageUrl,
      category.id,
      category.slug,
      category.updatedAt,
    ),
  };
}

export async function getPublicCategories(): Promise<CategorySummary[]> {
  const categories = await prisma.category.findMany({
    where: {
      isActive: true,
      slug: { notIn: [...HIDDEN_CATEGORY_SLUGS] },
    },
    orderBy: { name: "asc" },
  });

  return categories.map(mapCategory);
}

export async function getPublicCategoryBySlug(slug: string): Promise<CategorySummary | null> {
  if (!slug || isHiddenCategorySlug(slug)) return null;

  const category = await prisma.category.findFirst({
    where: {
      slug,
      isActive: true,
    },
  });

  return category ? mapCategory(category) : null;
}

export async function getPublicProducts(options?: {
  categorySlug?: string;
}): Promise<PublicCatalogProduct[]> {
  const categorySlug = options?.categorySlug;
  if (categorySlug && isHiddenCategorySlug(categorySlug)) {
    return [];
  }

  const databaseProducts = await prisma.product.findMany({
    where: {
      isActive: true,
      isPublished: true,
      category: {
        isActive: true,
        slug: categorySlug ? categorySlug : { notIn: [...HIDDEN_CATEGORY_SLUGS] },
      },
    },
    include: {
      category: true,
      packagingOptions: {
        where: { isEnabled: true },
        orderBy: { unitsPerPackage: "asc" },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return databaseProducts.map((product) => {
    const availableStock = ALWAYS_AVAILABLE_UNITS;
    const minimumOrderQuantity = product.minimumOrderQuantity;
    const packagingOptions = product.packagingOptions.map((option) => ({
      id: option.id,
      label: option.label,
      unitsPerPackage: option.unitsPerPackage,
    }));
    const configuredPackageSizes = packagingOptions.map((option) => option.unitsPerPackage);
    const mojitoImage =
      product.category.slug === "mojito-syrups"
        ? getMojitoSyrupImage(product.flavor, product.name, product.slug)
        : undefined;
    const storedImage = getProductImageUrl(
      product.imageUrl,
      product.id,
      product.updatedAt,
      product.category.imageUrl,
      product.category.id,
      product.category.slug,
      product.category.updatedAt,
      product.flavor,
    );
    const databaseGalleryImageUrls = getProductGalleryImageUrls(
      product.imageUrl,
      product.galleryImageUrls,
      product.id,
      product.updatedAt,
      product.category.imageUrl,
      product.category.id,
      product.category.slug,
      product.category.updatedAt,
      product.flavor,
    );
    const image = mojitoImage || storedImage || "/images/milano-mint-bottle-cutout.png";
    const galleryImageUrls = mojitoImage
      ? [
          mojitoImage,
          ...databaseGalleryImageUrls.filter((galleryImage) => galleryImage !== storedImage),
        ]
      : databaseGalleryImageUrls;

    return {
      id: product.slug,
      databaseId: product.id,
      sku: product.sku,
      slug: product.slug,
      name: product.name,
      category: product.category.name,
      categorySlug: product.category.slug,
      price: Number(product.price),
      minimumOrderQuantity,
      packagingOptions: [
        ...packagingOptions,
        ...getAdditionalPackagingOptions(configuredPackageSizes),
      ],
      galleryImageUrls,
      image,
      imageUrl: image,
      description: product.description || "",
      badge: product.badge || undefined,
      size: product.size || "",
      flavor: product.flavor,
      variantType: product.variantType,
      availableStock,
      isPublished: product.isPublished,
      inStock: true,
    };
  });
}

export const getCachedPublicCategories = cache(getPublicCategories);
export const getCachedPublicCategoryBySlug = cache(getPublicCategoryBySlug);
export const getCachedPublicProducts = cache(async (categorySlug?: string) =>
  getPublicProducts(categorySlug ? { categorySlug } : undefined),
);

export function resolveCategoryParam(
  categories: CategorySummary[],
  rawParam?: string | null,
): CategorySummary | null {
  const trimmed = rawParam?.trim();
  if (!trimmed) return null;

  const lower = trimmed.toLowerCase();
  if (isHiddenCategorySlug(lower)) return null;

  return (
    categories.find(
      (c) =>
        c.slug.toLowerCase() === lower ||
        c.name.toLowerCase() === lower ||
        getCategoryDisplayName(c.slug, c.name).toLowerCase() === lower,
    ) || null
  );
}
