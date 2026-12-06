import { getIceCreamImageUrl } from "@/lib/ice-cream-images";

export type CatalogProductVariant = {
  name: string;
  slug: string;
  price: number;
  size: string;
  badge?: string | null;
  flavor: string;
  variantType: string;
  category: string;
  imageUrl: string;
  description: string;
};

export type GroupableProduct = {
  id: string;
  category: string;
  flavor?: string | null;
  size?: string | null;
  variantType?: string | null;
};

export function comparePackageSizes(first: string, second: string) {
  return first.localeCompare(second, undefined, { numeric: true });
}

export function getPreferredProductVariant<T extends GroupableProduct>(
  variants: T[],
  variantType?: string | null,
): T | undefined {
  const matchingVariants = variantType
    ? variants.filter((variant) => variant.variantType === variantType)
    : variants;
  if (!matchingVariants.length) return undefined;

  const category = matchingVariants[0].category;
  const type = (variantType || matchingVariants[0].variantType || "").toLowerCase();
  const preferredSize = category === "Ice Cream Powders"
    ? "1kg"
    : category === "Milkshake Powders"
      ? type === "liquid" ? "5kg" : type === "powder" ? "1kg" : ""
      : "";
  if (!preferredSize) return matchingVariants[0];

  const normalizeSize = (size: string | null | undefined) =>
    (size || "").toLowerCase().replace(/\s/g, "");
  return matchingVariants.find((variant) => normalizeSize(variant.size) === preferredSize) ||
    matchingVariants[0];
}

export function groupProductVariants<T extends GroupableProduct>(products: T[]) {
  const grouped = new Map<string, T[]>();

  for (const product of products) {
    const isVariantFamily =
      (product.category === "Ice Cream Powders" ||
        product.category === "Milkshake Powders") &&
      Boolean(product.flavor?.trim());
    const key = isVariantFamily
      ? `${product.category}:${product.flavor!.trim().toLowerCase()}`
      : product.id;
    const variants = grouped.get(key);

    if (variants) variants.push(product);
    else grouped.set(key, [product]);
  }

  return Array.from(grouped, ([key, variants]) => {
    const category = variants[0].category;
    const typeOrder =
      category === "Ice Cream Powders"
        ? ["Hard - Fasting", "Hard - Non-Fasting", "Soft - Fasting", "Soft - Non-Fasting"]
        : category === "Milkshake Powders"
          ? ["Powder", "Liquid"]
          : [];
    variants.sort((first, second) => {
      const typeDifference =
        typeOrder.indexOf(first.variantType || "") - typeOrder.indexOf(second.variantType || "");
      if (typeDifference !== 0) return typeDifference;
      return comparePackageSizes(first.size || "", second.size || "");
    });

    return { key, product: variants[0], variants };
  });
}

const milkshakeImage = "/images/milanomilk.png";

const slugPart = (value: string) =>
  value.toLowerCase().replaceAll(" ", "-");

export const dessertProductVariants: CatalogProductVariant[] = [
  ...["Strawberry", "Chocolate", "Mango", "Vanilla"].flatMap((flavor) =>
    ["Hard", "Soft"].flatMap((style) =>
      ["Fasting", "Non-Fasting"].map((dietaryType) => {
        const variantType = `${style} - ${dietaryType}`;
        const size = "1 kg";
        return {
          name: `${flavor} ${variantType} Ice Cream Powder`,
          slug: `ice-cream-${slugPart(flavor)}-${slugPart(style)}-${slugPart(dietaryType)}-${slugPart(size)}`,
          price: 0,
          size,
          flavor,
          variantType,
          category: "ice-cream-powders",
          imageUrl: getIceCreamImageUrl(flavor),
          description: `${flavor} flavor ${style.toLowerCase()} ice cream powder, ${dietaryType.toLowerCase()}, ${size} pack.`,
        };
      }),
    ),
  ),
  ...["Strawberry", "Chocolate", "Vanilla", "Mango"].flatMap((flavor) =>
    [
      { variantType: "Powder", size: "1 kg" },
      { variantType: "Liquid", size: "5 kg" },
    ].map(({ variantType, size }) => ({
      name: `${flavor} Milkshake ${variantType}`,
      slug: `milkshake-${slugPart(flavor)}-${slugPart(variantType)}-${slugPart(size)}`,
      price: 0,
      size,
      flavor,
      variantType,
      category: "milkshake-powders",
      imageUrl: milkshakeImage,
      description: `${flavor} flavor milkshake ${variantType.toLowerCase()}, ${size} pack.`,
    })),
  ),
];
