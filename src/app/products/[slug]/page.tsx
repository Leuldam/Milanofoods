"use client";

import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Minus,
  Plus,
  ShoppingBag,
  Star,
} from "lucide-react";

import { Product } from "@/lib/products";
import { comparePackageSizes, getPreferredProductVariant } from "@/lib/product-variants";
import { minimumPackageQuantity } from "@/lib/product-pricing";
import { PackagingOption, useStore } from "@/components/store-provider";
import { ProductCard } from "@/components/product-card";
import { getCategoryDisplayName, type CategorySummary } from "@/lib/category-helpers";

type StoreProduct = Product & {
  availableStock: number;
  inStock: boolean;
  galleryImageUrls: string[];
};

type ProductReviewSummary = {
  averageRating: number | null;
  reviewCount: number;
};

type ProductCategoryImage = CategorySummary & { imageUrl: string };

function getFlavorTheme(flavor?: string | null) {
  const normalized = flavor?.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-") || "";
  const knownFlavors = [
    "tropical-blue",
    "passion-fruit",
    "mango",
    "chocolate",
    "strawberry",
    "vanilla",
    "orange",
    "lemon",
    "peach",
    "pineapple",
    "coconut",
    "mint",
    "kiwi",
    "apple",
    "cinnamon",
    "watermelon",
    "special",
    "tropical",
  ];
  return knownFlavors.find((knownFlavor) => normalized.includes(knownFlavor)) || normalized || "default";
}

export default function ProductPage() {
  const params = useParams<{ slug: string }>();
  const slug = params.slug;
  const [products, setProducts] = useState<StoreProduct[]>([]);
  const [categories, setCategories] = useState<ProductCategoryImage[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedSku, setSelectedSku] = useState("");
  const [selectedPackagingId, setSelectedPackagingId] = useState<string | null>(null);
  const [qty, setQty] = useState(1);
  const [galleryIndex, setGalleryIndex] = useState(0);
  const [reviewSummary, setReviewSummary] = useState<ProductReviewSummary | null>(null);
  const [reviewSummaryError, setReviewSummaryError] = useState(false);
  const flavorRailRef = useRef<HTMLDivElement>(null);
  const { add } = useStore();

  useEffect(() => {
    let active = true;
    async function loadProducts() {
      try {
        const response = await fetch("/api/products", { cache: "no-store" });
        if (!response.ok) throw new Error("Unable to load products.");
        const data: StoreProduct[] = await response.json();
        if (active) setProducts(data);
      } catch (error) {
        console.error("Product loading failed:", error);
      } finally {
        if (active) setLoading(false);
      }
    }
    void loadProducts();
    return () => { active = false; };
  }, []);

  useEffect(() => {
    let active = true;
    async function loadCategories() {
      try {
        const response = await fetch("/api/categories", { cache: "no-store" });
        if (!response.ok) throw new Error("Unable to load product categories.");
        const data: CategorySummary[] = await response.json();
        if (active) {
          setCategories(
            data.filter(
              (category): category is ProductCategoryImage => Boolean(category.imageUrl),
            ),
          );
        }
      } catch (error) {
        console.error("Product category images could not be loaded:", error);
      }
    }
    void loadCategories();
    return () => { active = false; };
  }, []);

  const routeProduct = products.find((product) => product.slug === slug);
  const categoryProducts = useMemo(
    () => routeProduct ? products.filter((product) => product.category === routeProduct.category) : [],
    [products, routeProduct],
  );
  const currentProduct = categoryProducts.find((product) => product.slug === selectedSku) || routeProduct;

  useEffect(() => {
    setSelectedSku(routeProduct?.slug || "");
    setSelectedPackagingId(null);
    setQty(1);
    setGalleryIndex(0);
  }, [routeProduct?.slug]);

  const flavors = Array.from(new Set(categoryProducts.map((product) => product.flavor).filter((value): value is string => Boolean(value))));
  const activeFlavorProducts = currentProduct?.flavor
    ? categoryProducts.filter((product) => product.flavor === currentProduct.flavor)
    : categoryProducts;
  const typeOrder = currentProduct?.category === "Ice Cream Powders" ? ["Hard", "Soft"] : ["Powder", "Liquid"];
  const variantTypes = Array.from(new Set(activeFlavorProducts.map((product) => product.variantType).filter((value): value is string => Boolean(value))))
    .sort((first, second) => {
      const firstIndex = typeOrder.indexOf(first);
      const secondIndex = typeOrder.indexOf(second);
      if (firstIndex < 0 && secondIndex < 0) return first.localeCompare(second);
      if (firstIndex < 0) return 1;
      if (secondIndex < 0) return -1;
      return firstIndex - secondIndex;
    });
  const sizes = Array.from(new Set(activeFlavorProducts.map((product) => product.size).filter((value): value is string => Boolean(value)))).sort(comparePackageSizes);
  const isDessertFamily = currentProduct?.category === "Ice Cream Powders" || currentProduct?.category === "Milkshake Powders";
  const isIceCream = currentProduct?.category === "Ice Cream Powders";
  const flavorProducts = flavors
    .map((flavor) => {
      const variants = categoryProducts.filter((product) => product.flavor === flavor);
      return getPreferredProductVariant(variants, currentProduct?.variantType) || variants[0];
    })
    .filter((product): product is StoreProduct => Boolean(product));
  const currentProductSlug = currentProduct?.slug;
  const currentMinimumOrderQuantity = currentProduct?.minimumOrderQuantity || 1;
  const displayedRating =
    reviewSummary && reviewSummary.reviewCount > 0
      ? reviewSummary.averageRating
      : reviewSummary
        ? 5
        : null;

  useEffect(() => {
    if (!currentProductSlug) {
      setReviewSummary(null);
      setReviewSummaryError(false);
      return;
    }

    const productSlug = currentProductSlug;
    let active = true;
    setReviewSummary(null);
    setReviewSummaryError(false);
    async function loadReviewSummary() {
      try {
        const response = await fetch(
          `/api/products/${encodeURIComponent(productSlug)}/review-summary`,
          { cache: "no-store" },
        );
        if (!response.ok) throw new Error("Unable to load product reviews.");
        const summary: ProductReviewSummary = await response.json();
        if (active) setReviewSummary(summary);
      } catch (error) {
        console.error("Product review summary loading failed:", error);
        if (active) setReviewSummaryError(true);
      }
    }

    void loadReviewSummary();
    return () => {
      active = false;
    };
  }, [currentProductSlug]);

  function chooseVariation(field: "flavor" | "variantType" | "size", value: string) {
    if (!currentProduct) return;
    const targetFlavor = field === "flavor" ? value : currentProduct.flavor;
    const targetType = field === "variantType" ? value : currentProduct.variantType;
    const matchingVariants = categoryProducts.filter((product) =>
      product.flavor === targetFlavor &&
      product.variantType === targetType &&
      (field !== "size" || product.size === value),
    );
    const next = field === "size"
      ? matchingVariants[0]
      : getPreferredProductVariant(matchingVariants, targetType) ||
        categoryProducts.find((product) => product.flavor === targetFlavor);
    if (next) setSelectedSku(next.slug);
  }

  function scrollFlavorRail(direction: -1 | 1) {
    const rail = flavorRailRef.current;
    if (!rail) return;
    rail.scrollBy({ left: direction * Math.max(180, rail.clientWidth * 0.75), behavior: "smooth" });
  }

  useEffect(() => {
    if (!currentProductSlug) return;
    setSelectedPackagingId(null);
    const initialUnits = minimumPackageQuantity(currentMinimumOrderQuantity, 1);
    setQty(initialUnits);
    setGalleryIndex(0);
  }, [currentProductSlug, currentMinimumOrderQuantity]);

  if (loading) {
    return (
      <main className="section product-detail-section">
        <div className="wrap">
          <div className="mf-product-loading" role="status" aria-busy="true" aria-label="Loading product details">
            <div className="mf-product-loading-image mf-shimmer" aria-hidden="true" />
            <div className="mf-product-loading-info" aria-hidden="true">
              <span className="mf-shimmer mf-product-loading-eyebrow" />
              <span className="mf-shimmer mf-product-loading-title" />
              <span className="mf-shimmer mf-product-loading-line" />
              <span className="mf-shimmer mf-product-loading-line is-short" />
              <span className="mf-shimmer mf-product-loading-action" />
            </div>
          </div>
        </div>
      </main>
    );
  }
  if (!routeProduct || !currentProduct) {
    return (
      <main className="wrap section">
        <h1>Product not found</h1>
        <p>This product may be unavailable or unpublished.</p>
        <Link className="btn" href="/products">Browse products</Link>
      </main>
    );
  }

  const packageOptions = currentProduct.packagingOptions || [];
  const selectedPackaging: PackagingOption | null = packageOptions.find((option) => option.id === selectedPackagingId) || null;
  const unitsPerPackage = selectedPackaging?.unitsPerPackage || 1;
  const minimumQty = minimumPackageQuantity(currentProduct.minimumOrderQuantity || 1, unitsPerPackage);
  const maxQty = Math.min(99, Math.floor(currentProduct.availableStock / unitsPerPackage));
  const gallery = currentProduct.galleryImageUrls?.length ? currentProduct.galleryImageUrls : [currentProduct.image];
  const unavailable = maxQty < minimumQty;
  const packChoices = [
    { id: null, unitsPerPackage: 1, label: "1 Pack" },
    ...packageOptions.map((option) => ({
      id: option.id,
      unitsPerPackage: option.unitsPerPackage,
      label: `${option.unitsPerPackage} Pack`,
    })),
  ].sort((first, second) => first.unitsPerPackage - second.unitsPerPackage);
  const displayTitle =
    currentProduct.category === "Ice Cream Powders"
      ? "Milano Ice Cream Powder"
      : currentProduct.category === "Milkshake Powders"
        ? "Milano Milkshake Powder"
        : currentProduct.category === "Mojito Syrups"
          ? "Milano Mojito Syrup"
          : currentProduct.name;
  const visibleDescription =
    currentProduct.category === "Ice Cream Powders"
      ? "Rich and creamy Milano flavored ice cream powder for delicious homemade ice cream."
      : currentProduct.category === "Milkshake Powders"
        ? "A smooth, creamy Milano milkshake base made for rich café-style shakes."
        : currentProduct.description?.trim() ||
          "A Milano syrup for refreshing drinks and mocktails. Follow the directions on the product label for serving.";
  function choosePackaging(optionId: string | null) {
    if (!currentProduct) return;
    const option = packageOptions.find((candidate) => candidate.id === optionId);
    const nextUnits = option?.unitsPerPackage || 1;
    setSelectedPackagingId(optionId);
    setQty(minimumPackageQuantity(currentProduct.minimumOrderQuantity || 1, nextUnits));
  }

  return (
    <main>
      <section className="section product-detail-section">
        <div className="wrap">
          <div className="breadcrumb"><Link href="/">Home</Link> / <Link href="/products">Products</Link> / {currentProduct.name}</div>
          <div className="product-detail">
            <div className={`detail-gallery${currentProduct.category === "Mojito Syrups" ? " is-bottle" : ""}`}>
              <div className="detail-image">
                <Image
                  src={gallery[galleryIndex] || currentProduct.image}
                  alt={currentProduct.name}
                  width={1000}
                  height={1100}
                  priority
                  unoptimized={Boolean((gallery[galleryIndex] || currentProduct.image).startsWith("http"))}
                  style={{ width: "100%", height: "100%", objectFit: currentProduct.category === "Mojito Syrups" || currentProduct.category.includes("Powder") ? "contain" : "cover" }}
                />
              </div>
              {categories.length > 0 && (
                <nav className="product-category-links" aria-label="Product categories">
                  {categories.map((category) => (
                    <Link
                      className="product-category-link"
                      href={`/categories/${category.slug}`}
                      key={category.id}
                    >
                      <span className="product-category-link-image">
                        <Image
                          src={category.imageUrl}
                          alt=""
                          fill
                          sizes="100px"
                        />
                      </span>
                      <span className="product-category-link-label">
                        {getCategoryDisplayName(category.slug, category.name)}
                      </span>
                    </Link>
                  ))}
                </nav>
              )}
              {flavorProducts.length <= 1 && gallery.length > 1 && (
                <div className="product-gallery-rail">
                  <button
                    type="button"
                    className="product-gallery-arrow"
                    aria-label="Previous product images"
                    onClick={() => scrollFlavorRail(-1)}
                  >
                    <ChevronLeft size={20} />
                  </button>
                  <div ref={flavorRailRef} className="detail-gallery-thumbnails" aria-label="Product images">
                    {flavorProducts.length > 1
                      ? flavorProducts.map((flavorProduct) => (
                          <button
                            type="button"
                            className={currentProduct.flavor === flavorProduct.flavor ? "is-selected" : ""}
                            key={flavorProduct.slug}
                            onClick={() => flavorProduct.flavor && chooseVariation("flavor", flavorProduct.flavor)}
                            aria-label={`View ${flavorProduct.flavor} flavor`}
                          >
                            <Image src={flavorProduct.image} alt="" width={92} height={92} unoptimized={flavorProduct.image.startsWith("http")} />
                          </button>
                        ))
                      : gallery.map((image, index) => (
                          <button
                            type="button"
                            className={index === galleryIndex ? "is-selected" : ""}
                            key={`${image}-${index}`}
                            onClick={() => setGalleryIndex(index)}
                            aria-label={`View product image ${index + 1}`}
                          >
                            <Image src={image} alt="" width={92} height={92} unoptimized={image.startsWith("http")} />
                          </button>
                        ))}
                  </div>
                  <button
                    type="button"
                    className="product-gallery-arrow"
                    aria-label="Next product images"
                    onClick={() => scrollFlavorRail(1)}
                  >
                    <ChevronRight size={20} />
                  </button>
                </div>
              )}
            </div>

            <div className="detail-copy">
              <h1>{displayTitle}</h1>
              <div
                className="product-rating"
                aria-label={
                  reviewSummary?.reviewCount
                    ? `${reviewSummary.averageRating?.toFixed(1)} out of 5 from ${reviewSummary.reviewCount} reviews`
                    : "No customer reviews yet"
                }
              >
                <span className="product-rating-stars" aria-hidden="true">
                  {Array.from({ length: 5 }, (_, index) => (
                    <Star
                      key={index}
                      size={22}
                      fill={
                        displayedRating !== null &&
                        index < Math.round(displayedRating)
                          ? "currentColor"
                          : "none"
                      }
                      strokeWidth={2}
                    />
                  ))}
                </span>
                {reviewSummary?.reviewCount ? (
                  <>
                    <span className="product-rating-score">
                      ({reviewSummary.averageRating?.toFixed(1)})
                    </span>
                    <Link href="/reviews">
                      {reviewSummary.reviewCount} {reviewSummary.reviewCount === 1 ? "Review" : "Reviews"}
                    </Link>
                  </>
                ) : (
                  reviewSummaryError || reviewSummary ? (
                    <span className="product-rating-empty">
                      {reviewSummaryError ? "Reviews unavailable" : "No reviews yet"}
                    </span>
                  ) : (
                    <span className="product-rating-loading mf-shimmer" role="status" aria-label="Loading reviews" />
                  )
                )}
              </div>
              {flavorProducts.length > 1 && (
                <div className="product-category-flavors">
                  <div className="product-category-flavors-heading">
                    <h2>Flavor</h2>
                    <span>{currentProduct.category}</span>
                  </div>
                  <div className="product-flavor-carousel">
                    <button
                      type="button"
                      className="product-gallery-arrow"
                      aria-label={`Scroll ${currentProduct.category} flavors left`}
                      onClick={() => scrollFlavorRail(-1)}
                    >
                      <ChevronLeft size={18} />
                    </button>
                    <div
                      ref={flavorRailRef}
                      className="product-flavor-options"
                      aria-label={`${currentProduct.category} flavors`}
                    >
                      {flavorProducts.map((flavorProduct) => (
                        <button
                          type="button"
                          key={flavorProduct.slug}
                          className={`product-flavor-option product-flavor-theme-${getFlavorTheme(flavorProduct.flavor)}${currentProduct.flavor === flavorProduct.flavor ? " is-selected" : ""}`}
                          aria-pressed={currentProduct.flavor === flavorProduct.flavor}
                          onClick={() => flavorProduct.flavor && chooseVariation("flavor", flavorProduct.flavor)}
                        >
                          <span className="product-flavor-image">
                            <Image
                              src={flavorProduct.image}
                              alt=""
                              fill
                              sizes="(max-width: 720px) 62px, 78px"
                              unoptimized={flavorProduct.image.startsWith("http")}
                            />
                          </span>
                          <span className="product-flavor-name">{flavorProduct.flavor}</span>
                          {currentProduct.flavor === flavorProduct.flavor && (
                            <span className="product-flavor-check" aria-hidden="true">
                              <Check size={13} strokeWidth={3} />
                            </span>
                          )}
                        </button>
                      ))}
                    </div>
                    <button
                      type="button"
                      className="product-gallery-arrow"
                      aria-label={`Scroll ${currentProduct.category} flavors right`}
                      onClick={() => scrollFlavorRail(1)}
                    >
                      <ChevronRight size={18} />
                    </button>
                  </div>
                </div>
              )}
              {!isIceCream && variantTypes.length > 1 && (
                <div className="product-choice-section">
                  <h2>Format</h2>
                  <div className="product-option-buttons">
                    {variantTypes.map((type) => (
                      <button
                        type="button"
                        key={type}
                        className={`product-option-button${currentProduct.variantType === type ? " is-selected" : ""}`}
                        aria-pressed={currentProduct.variantType === type}
                        onClick={() => chooseVariation("variantType", type)}
                      >
                        {type}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {!isDessertFamily && sizes.length > 1 && (
                <div className="product-choice-section">
                  <h2>Size</h2>
                  <div className="product-option-buttons">
                    {sizes.map((size) => (
                      <button
                        type="button"
                        key={size}
                        className={`product-option-button${currentProduct.size === size ? " is-selected" : ""}`}
                        aria-pressed={currentProduct.size === size}
                        onClick={() => chooseVariation("size", size)}
                      >
                        {size}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="product-choice-section">
                <h2>Packs</h2>
                <div className="product-pack-options">
                  {packChoices.map((choice) => {
                    const minimumPackages = minimumPackageQuantity(
                      currentProduct.minimumOrderQuantity || 1,
                      choice.unitsPerPackage,
                    );
                    const disabled =
                      currentProduct.availableStock < minimumPackages * choice.unitsPerPackage;
                    const selected = choice.id === selectedPackagingId;
                    return (
                      <button
                        type="button"
                        key={choice.id || "single"}
                        className={`product-option-button${selected ? " is-selected" : ""}`}
                        aria-pressed={selected}
                        disabled={disabled}
                        onClick={() => choosePackaging(choice.id)}
                      >
                        {choice.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="product-order-row">
                <div className="qty-control" role="group" aria-label={`Quantity in ${selectedPackaging?.label || "1 Pack"}`}>
                  <button type="button" onClick={() => setQty(Math.max(minimumQty, qty - 1))} aria-label="Decrease quantity" disabled={unavailable || qty <= minimumQty}><Minus size={16}/></button>
                  <span aria-live="polite">{qty}</span>
                  <button type="button" onClick={() => setQty(Math.min(maxQty, qty + 1))} aria-label="Increase quantity" disabled={unavailable || qty >= maxQty}><Plus size={16}/></button>
                </div>
                <button
                  type="button"
                  className="product-add-to-cart"
                  disabled={unavailable}
                  onClick={() => add({
                    id: currentProduct.id,
                    sku: currentProduct.sku,
                    slug: currentProduct.slug,
                    name: currentProduct.name,
                    price: 0,
                    image: currentProduct.image,
                    size: currentProduct.size,
                    flavor: currentProduct.flavor,
                    variantType: currentProduct.variantType,
                    packagingOptionId: selectedPackaging?.id || null,
                    packagingLabel: selectedPackaging?.label || "1 Pack",
                    unitsPerPackage,
                    packagingOptions: packageOptions,
                    minimumOrderQuantity: currentProduct.minimumOrderQuantity,
                    promotionEnabled: false,
                    promotionDiscountPercent: null,
                    availableStock: currentProduct.availableStock,
                    inStock: currentProduct.inStock,
                  }, qty)}
                >
                  <ShoppingBag size={22}/>
                  {unavailable ? "Out of stock" : "Add to Cart"}
                </button>
              </div>
              <div className="product-information">
                <h2>Product details</h2>
                <p>{visibleDescription}</p>
                <dl className="product-detail-facts">
                  <div>
                    <dt>Category</dt>
                    <dd>{currentProduct.category}</dd>
                  </div>
                  {currentProduct.flavor && (
                    <div>
                      <dt>Flavor</dt>
                      <dd>{currentProduct.flavor}</dd>
                    </div>
                  )}
                  {currentProduct.size && (
                    <div>
                      <dt>Net contents</dt>
                      <dd>{currentProduct.size}</dd>
                    </div>
                  )}
                  {currentProduct.variantType && (
                    <div>
                      <dt>Format</dt>
                      <dd>{currentProduct.variantType}</dd>
                    </div>
                  )}
                  <div>
                    <dt>Selected pack</dt>
                    <dd>
                      {selectedPackaging?.label || "1 Pack"} ({unitsPerPackage} {unitsPerPackage === 1 ? "unit" : "units"})
                    </dd>
                  </div>
                </dl>
                <p className="product-detail-note">
                  Refer to the product packaging for ingredients, preparation instructions, and storage guidance.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
      <section className="section" style={{ background: "#fffdf9" }}>
        <div className="wrap">
          <div className="section-head"><div><span className="eyebrow">Keep exploring</span><h2>You may also like</h2></div></div>
          <div className="product-grid product-recommendations-grid">
            {categoryProducts.filter((product) => product.slug !== currentProduct.slug).slice(0, 4).map((product) => (
              <ProductCard key={product.slug} product={product}/>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
