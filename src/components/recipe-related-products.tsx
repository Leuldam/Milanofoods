"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { groupProductVariants } from "@/lib/product-variants";
import { ProductCard, type StoreProduct } from "./product-card";

export function RecipeRelatedProducts({ category }: { category: string }) {
  const carouselRef = useRef<HTMLDivElement>(null);
  const [products, setProducts] = useState<StoreProduct[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [canScroll, setCanScroll] = useState({ previous: false, next: false });

  useEffect(() => {
    let active = true;

    async function loadProducts() {
      setIsLoading(true);
      setError("");

      try {
        const response = await fetch("/api/products", { cache: "no-store" });
        if (!response.ok) throw new Error("Unable to load products.");
        const data: StoreProduct[] = await response.json();
        if (!Array.isArray(data)) throw new Error("The products response was invalid.");
        if (active) setProducts(data);
      } catch (loadError) {
        console.error("Recipe-related products could not be loaded:", loadError);
        if (active) setError("We couldn’t load products right now.");
      } finally {
        if (active) setIsLoading(false);
      }
    }

    void loadProducts();
    return () => {
      active = false;
    };
  }, [reloadKey]);

  const relatedProducts = useMemo(
    () =>
      groupProductVariants(
        products.filter(
          (product) => product.category === category && product.isPublished !== false,
        ),
      ),
    [category, products],
  );

  const updateScrollState = useCallback(() => {
    const carousel = carouselRef.current;
    if (!carousel) return;

    const nextState = {
      previous: carousel.scrollLeft > 2,
      next: carousel.scrollLeft + carousel.clientWidth < carousel.scrollWidth - 2,
    };
    setCanScroll((current) =>
      current.previous === nextState.previous && current.next === nextState.next
        ? current
        : nextState,
    );
  }, []);

  useEffect(() => {
    const carousel = carouselRef.current;
    if (!carousel) return;

    updateScrollState();
    carousel.addEventListener("scroll", updateScrollState, { passive: true });
    window.addEventListener("resize", updateScrollState);
    return () => {
      carousel.removeEventListener("scroll", updateScrollState);
      window.removeEventListener("resize", updateScrollState);
    };
  }, [category, relatedProducts.length, updateScrollState]);

  function scrollCarousel(direction: -1 | 1) {
    const carousel = carouselRef.current;
    if (!carousel) return;
    carousel.scrollBy({
      left: direction * Math.max(carousel.clientWidth * 0.8, 240),
      behavior: "smooth",
    });
  }

  return (
    <section
      id="related-products"
      className="mf-recipe-related-section"
      aria-labelledby="mf-recipe-related-title"
    >
      <div className="mf-recipe-related-heading">
        <div>
          <span className="mf-recipe-eyebrow">Shop this recipe</span>
          <h2 id="mf-recipe-related-title">Products for your recipe</h2>
        </div>
        <div className="mf-recipe-related-tools">
          <p>Choose an item below to add it to your cart.</p>
          <div className="mf-recipe-related-controls" role="group" aria-label="Browse related products">
            <button
              type="button"
              aria-label="Scroll to previous products"
              disabled={!canScroll.previous}
              onClick={() => scrollCarousel(-1)}
            >
              <ChevronLeft size={18} />
            </button>
            <button
              type="button"
              aria-label="Scroll to more products"
              disabled={!canScroll.next}
              onClick={() => scrollCarousel(1)}
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
      </div>

      {isLoading ? (
        <div
          className="mf-recipe-related-carousel mf-recipe-related-loading"
          role="status"
          aria-label="Loading recipe products"
        >
          {Array.from({ length: 4 }, (_, index) => (
            <div className="mf-recipe-product-skeleton" aria-hidden="true" key={index}>
              <div className="mf-recipe-product-skeleton-media mf-shimmer" />
              <div className="mf-recipe-product-skeleton-body">
                <span className="mf-recipe-product-skeleton-title mf-shimmer" />
                <span className="mf-recipe-product-skeleton-category mf-shimmer" />
                <span className="mf-recipe-product-skeleton-action mf-shimmer" />
              </div>
            </div>
          ))}
        </div>
      ) : error ? (
        <div className="mf-recipe-related-error" role="alert">
          <p>{error}</p>
          <button type="button" onClick={() => setReloadKey((key) => key + 1)}>
            Try again
          </button>
        </div>
      ) : relatedProducts.length ? (
        <div
          ref={carouselRef}
          className="mf-recipe-related-carousel"
          role="region"
          aria-roledescription="carousel"
          aria-label="Products for this recipe"
          tabIndex={0}
        >
          {relatedProducts.map(({ key, product, variants }) => (
            <ProductCard key={key} product={product} variants={variants} />
          ))}
        </div>
      ) : (
        <p className="mf-recipe-related-status">
          No products are currently available in this recipe category.
        </p>
      )}
    </section>
  );
}
