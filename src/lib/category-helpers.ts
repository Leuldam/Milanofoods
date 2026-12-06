import type { Product } from "./products";

export type CategorySummary = {
  id: string;
  name: string;
  slug: string;
  description: string;
  imageUrl: string | null;
};

export const FRONT_CATEGORY_ORDER = [
  "mojito-syrups",
  "ice-cream-powders",
  "coffee-syrups",
  "milkshake-powders",
] as const;

const frontCategoryRanks = new Map<string, number>(
  FRONT_CATEGORY_ORDER.map((slug, index) => [slug, index]),
);

export function getFrontCategoryRank(slug: string): number {
  return frontCategoryRanks.get(slug) ?? FRONT_CATEGORY_ORDER.length;
}

export function sortFrontCategories<T extends { slug: string }>(categories: T[]): T[] {
  return [...categories].sort(
    (first, second) =>
      getFrontCategoryRank(first.slug) - getFrontCategoryRank(second.slug),
  );
}

export const ALL_PRODUCTS_DESCRIPTION =
  "Browse Milano Foods mojito and coffee syrups, ice cream powders, and milkshake powders made in Addis Ababa for homes, cafés, and food businesses across Ethiopia.";

export function getCategoryDisplayName(slug: string, fallbackName: string): string {
  switch (slug) {
    case "mojito-syrups":
      return "Mojito Syrup";
    case "ice-cream-powders":
      return "Ice Cream Powder";
    case "milkshake-powders":
      return "Milkshake Powder";
    case "lemonade":
      return "Lemonade";
    case "coffee-syrups":
      return "Coffee Syrup";
    default:
      return fallbackName;
  }
}

export function getCategoryDescription(
  slug: string,
  dbDescription?: string | null,
  displayName?: string,
): string {
  if (dbDescription?.trim()) return dbDescription.trim();
  switch (slug) {
    case "mojito-syrups":
      return "Refreshing fruit-inspired mojito syrups in 750 ml bottles crafted in Addis Ababa for cafés, restaurants, and home mocktails across Ethiopia.";
    case "ice-cream-powders":
      return "Milano Ice Cream Powders in hard and soft styles, with fasting and non-fasting flavor options for ice cream shops, cafés, and home kitchens across Ethiopia.";
    case "milkshake-powders":
      return "Creamy Milano Milkshake mixes available in powder and liquid formats for cafés, dessert bars, and home kitchens across Ethiopia.";
    case "coffee-syrups":
      return "Milano Coffee Syrups for crafting café-style coffee drinks at home or on your menu, made in Addis Ababa for businesses across Ethiopia.";
    default:
      return `Explore Milano Foods ${displayName || "products"} crafted in Addis Ababa for homes, cafés, and food businesses across Ethiopia.`;
  }
}

/**
 * Classifies Ice Cream Powder items into "FASTING" or "NON_FASTING".
 * Checks explicit keywords first, then falls back to fruit-based vs dairy/cream flavors.
 */
export function getIceCreamDietaryType(product: Pick<Product, "name" | "flavor" | "variantType" | "description">): "FASTING" | "NON_FASTING" {
  const haystack = `${product.name} ${product.flavor ?? ""} ${product.variantType ?? ""} ${product.description ?? ""}`.toLowerCase();
  if (haystack.includes("non-fasting") || haystack.includes("non fasting")) {
    return "NON_FASTING";
  }
  if (haystack.includes("fasting")) {
    return "FASTING";
  }
  const flavor = (product.flavor || product.name).toLowerCase();
  if (flavor.includes("mango") || flavor.includes("strawberry") || flavor.includes("lemon") || flavor.includes("pineapple")) {
    return "FASTING";
  }
  return "NON_FASTING";
}

export type IceCreamCatalogFilter =
  | "ALL"
  | "FASTING"
  | "NON_FASTING"
  | "HARD"
  | "SOFT";

export function matchesIceCreamCatalogFilter(
  product: Pick<Product, "name" | "flavor" | "variantType" | "description">,
  filter: IceCreamCatalogFilter,
): boolean {
  if (filter === "ALL") return true;
  if (filter === "HARD" || filter === "SOFT") {
    const productDetails = `${product.name} ${product.variantType ?? ""}`.toLowerCase();
    return new RegExp(`\\b${filter.toLowerCase()}\\b`).test(productDetails);
  }
  return getIceCreamDietaryType(product) === filter;
}
