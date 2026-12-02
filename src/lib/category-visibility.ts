// Temporarily hide these categories until their products are ready to launch.
export const HIDDEN_CATEGORY_SLUGS = ["lemonade", "coffee-syrups"] as const;

export function isHiddenCategorySlug(slug: string): boolean {
  return HIDDEN_CATEGORY_SLUGS.some((hiddenSlug) => hiddenSlug === slug);
}
