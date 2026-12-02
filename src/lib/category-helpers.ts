import type { Product } from "./products";

export type CategorySummary = {
  id: string;
  name: string;
  slug: string;
  description: string;
  imageUrl: string | null;
};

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
