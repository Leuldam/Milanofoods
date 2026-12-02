"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { Check, ShoppingBag, X } from "lucide-react";
import { Product } from "@/lib/products";
import { getPreferredProductVariant } from "@/lib/product-variants";
import { getIceCreamDietaryType } from "@/lib/category-helpers";
import { useStore } from "./store-provider";

export type StoreProduct = Product & {
  inStock?: boolean;
  availableStock?: number;
  categorySlug?: string;
};

export function ProductCard({
  product,
  variants,
}: {
  product: StoreProduct;
  variants?: StoreProduct[];
}) {
  const { add } = useStore();
  const [isAdded, setIsAdded] = useState(false);
  const [isChoiceOpen, setIsChoiceOpen] = useState(false);
  const choiceDialogRef = useRef<HTMLDialogElement>(null);

  const productVariants = useMemo(
    () => (variants?.length ? variants : [product]),
    [product, variants],
  );
  const types = useMemo(
    () =>
      Array.from(
        new Set(
          productVariants
            .map((item) => item.variantType)
            .filter((value): value is string => Boolean(value)),
        ),
      ),
    [productVariants],
  );
  const defaultProduct =
    getPreferredProductVariant(productVariants, product.variantType) ||
    productVariants[0] ||
    product;
  const getProductForType = (type: string) =>
    getPreferredProductVariant(productVariants, type) || productVariants[0];

  useEffect(() => {
    const dialog = choiceDialogRef.current;
    if (!dialog) return;
    if (isChoiceOpen && !dialog.open) dialog.showModal();
    else if (!isChoiceOpen && dialog.open) dialog.close();
  }, [isChoiceOpen]);

  const isDessertFamily =
    defaultProduct.category === "Ice Cream Powders" ||
    defaultProduct.category === "Milkshake Powders";
  const isIceCream = defaultProduct.category === "Ice Cream Powders";
  const requiresTypeChoice = isDessertFamily && types.length > 0;
  const displayName =
    isDessertFamily && product.flavor
      ? `${product.flavor} ${isIceCream ? "Ice Cream Powder" : "Milkshake"}`
      : defaultProduct.name;

  const isUnavailable = (candidate: StoreProduct) =>
    candidate.isPublished === false ||
    candidate.inStock === false ||
    (candidate.availableStock ?? 0) < (candidate.minimumOrderQuantity || 1);

  const typeProducts = types.map((type) => getProductForType(type));
  const unavailable = requiresTypeChoice
    ? typeProducts.every((candidate) => !candidate || isUnavailable(candidate))
    : isUnavailable(defaultProduct);
  const comingSoon = requiresTypeChoice
    ? typeProducts.every((candidate) => candidate?.isPublished === false)
    : defaultProduct.isPublished === false;

  const dietaryLabel = isIceCream
    ? getIceCreamDietaryType(defaultProduct) === "FASTING"
      ? "Fasting"
      : "Non-Fasting"
    : null;

  const variantTitle = [
    dietaryLabel,
    isDessertFamily && types.length > 0 ? types.join(" / ") : null,
  ].filter(Boolean);
  const visibleSize = defaultProduct.size && !/kg/i.test(defaultProduct.size)
    ? defaultProduct.size
    : null;

  function addProductToCart(candidate: StoreProduct) {
    if (isUnavailable(candidate)) return;
    const minimumOrderQuantity = candidate.minimumOrderQuantity || 1;
    add(
      {
        id: candidate.id,
        sku: candidate.sku,
        name: candidate.name,
        slug: candidate.slug,
        price: candidate.price || 0,
        image: candidate.image,
        size: candidate.size,
        flavor: candidate.flavor,
        variantType: candidate.variantType,
        minimumOrderQuantity,
        packagingOptions: candidate.packagingOptions,
        promotionEnabled: candidate.promotionEnabled,
        promotionDiscountPercent: candidate.promotionDiscountPercent,
        availableStock: candidate.availableStock,
        inStock: candidate.inStock,
      },
      minimumOrderQuantity,
    );
    setIsAdded(true);
    setTimeout(() => setIsAdded(false), 1400);
  }

  return (
    <article className="mf-pcard">
      <Link
        href={`/products/${defaultProduct.slug}`}
        className="mf-pcard-media"
      >
        <Image
          src={defaultProduct.image}
          alt={displayName}
          fill
          unoptimized={defaultProduct.image.startsWith("http")}
          sizes="(max-width: 640px) 46vw, (max-width: 1024px) 30vw, 24vw"
        />

        {defaultProduct.badge && (
          <span className="mf-pcard-badge">{defaultProduct.badge}</span>
        )}

        {unavailable && (
          <span className="mf-pcard-badge is-muted">
            {comingSoon ? "Coming soon" : "Out of stock"}
          </span>
        )}

        {defaultProduct.promotionEnabled && defaultProduct.promotionDiscountPercent && (
          <span className="mf-pcard-badge is-promo">
            -{defaultProduct.promotionDiscountPercent}%
          </span>
        )}
      </Link>

      <div className="mf-pcard-body">
        <Link href={`/products/${defaultProduct.slug}`} className="mf-pcard-title">
          {displayName}
        </Link>

        {variantTitle.length > 0 && (
          <p className="mf-pcard-variant-title">{variantTitle.join(" · ")}</p>
        )}

        {visibleSize && (
          <p className="mf-pcard-meta">{visibleSize}</p>
        )}

        <button
          type="button"
          className={`mf-pcard-cta${isAdded ? " is-added" : ""}`}
          disabled={unavailable}
          aria-label={
            unavailable
              ? comingSoon
                ? "Coming soon"
                : "Out of stock"
              : requiresTypeChoice
                ? `Choose an option for ${displayName}`
                : `Add ${displayName} to cart`
          }
          onClick={() => {
            if (requiresTypeChoice) setIsChoiceOpen(true);
            else addProductToCart(defaultProduct);
          }}
        >
          {isAdded ? (
            <>
              <Check size={15} strokeWidth={2.6} />
              <span>Added to cart</span>
            </>
          ) : comingSoon ? (
            <span>Coming soon</span>
          ) : unavailable ? (
            <span>Out of stock</span>
          ) : (
            <>
              <ShoppingBag size={14} strokeWidth={2.2} />
              <span>Add to cart</span>
            </>
          )}
        </button>
      </div>

      {requiresTypeChoice && (
        <dialog
          ref={choiceDialogRef}
          className="product-choice-dialog"
          aria-labelledby={`product-choice-title-${defaultProduct.slug}`}
          onClose={() => setIsChoiceOpen(false)}
          onCancel={() => setIsChoiceOpen(false)}
          onClick={(event) => {
            if (event.target === event.currentTarget) setIsChoiceOpen(false);
          }}
        >
          <header className="product-choice-dialog-header">
            <div>
              <span className="eyebrow">
                {isIceCream ? "Choose style" : "Choose format"}
              </span>
              <h2 id={`product-choice-title-${defaultProduct.slug}`}>{displayName}</h2>
            </div>
            <button type="button" aria-label="Close" onClick={() => setIsChoiceOpen(false)}>
              <X size={18} />
            </button>
          </header>
          <div className="product-choice-options">
            {types.map((type) => {
              const candidate = getProductForType(type);
              const optionUnavailable = !candidate || isUnavailable(candidate);
              return (
                <button
                  key={type}
                  type="button"
                  className="product-choice-option"
                  disabled={optionUnavailable}
                  onClick={() => {
                    if (!candidate) return;
                    setIsChoiceOpen(false);
                    addProductToCart(candidate);
                  }}
                >
                  {type}
                </button>
              );
            })}
          </div>
        </dialog>
      )}
    </article>
  );
}
