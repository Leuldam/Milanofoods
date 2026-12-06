"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import { CheckCircle2, Search, X } from "lucide-react";
import { ProductCard, type StoreProduct } from "@/components/product-card";
import { groupProductVariants } from "@/lib/product-variants";
import {
  ALL_PRODUCTS_DESCRIPTION,
  type CategorySummary,
  getCategoryDescription,
  getCategoryDisplayName,
  type IceCreamCatalogFilter,
  matchesIceCreamCatalogFilter,
  sortFrontCategories,
} from "@/lib/category-helpers";
import { isHiddenCategorySlug } from "@/lib/category-visibility";

export function CatalogView({
  initialCategorySlug,
  initialCategories,
  initialProducts,
}: {
  initialCategorySlug?: string;
  initialCategories?: CategorySummary[];
  initialProducts?: StoreProduct[];
}) {
  const hasInitialData = initialCategories !== undefined && initialProducts !== undefined;
  const [categories, setCategories] = useState<CategorySummary[]>(() => initialCategories ?? []);
  const [products, setProducts] = useState<StoreProduct[]>(() => initialProducts ?? []);
  const [activeSlug, setActiveSlug] = useState<string>(() =>
    initialCategorySlug && !isHiddenCategorySlug(initialCategorySlug)
      ? initialCategorySlug
      : "all",
  );
  const [iceCreamFilter, setIceCreamFilter] = useState<IceCreamCatalogFilter>("ALL");
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(() => !hasInitialData);
  const [error, setError] = useState("");

  useEffect(() => {
    if (initialCategories !== undefined) {
      setCategories(initialCategories);
    }
  }, [initialCategories]);

  useEffect(() => {
    if (initialProducts !== undefined) {
      setProducts(initialProducts);
    }
  }, [initialProducts]);

  useEffect(() => {
    setIceCreamFilter("ALL");
    if (initialCategorySlug) {
      if (!isHiddenCategorySlug(initialCategorySlug)) {
        setActiveSlug(initialCategorySlug);
      }
    } else if (hasInitialData) {
      setActiveSlug("all");
    } else {
      const param = new URLSearchParams(window.location.search).get("category");
      if (param && !isHiddenCategorySlug(param)) {
        setActiveSlug(param);
      }
    }
  }, [initialCategorySlug, hasInitialData]);

  useEffect(() => {
    if (hasInitialData) {
      setLoading(false);
      return;
    }

    let active = true;
    async function load() {
      try {
        const [catRes, prodRes] = await Promise.all([
          fetch("/api/categories", { cache: "no-store" }),
          fetch("/api/products", { cache: "no-store" }),
        ]);
        if (!prodRes.ok) throw new Error("Unable to load products.");
        const cats = catRes.ok ? ((await catRes.json()) as CategorySummary[]) : [];
        const prods = (await prodRes.json()) as StoreProduct[];
        if (!active) return;
        setCategories(cats);
        setProducts(prods);

        // Normalize URL param if passed by category name instead of slug
        const param = !initialCategorySlug
          ? new URLSearchParams(window.location.search).get("category")
          : null;
        if (param && !isHiddenCategorySlug(param)) {
          const match = cats.find(
            (c) => c.slug === param || c.name.toLowerCase() === param.toLowerCase(),
          );
          if (match) setActiveSlug(match.slug);
        }
      } catch (err) {
        console.error(err);
        if (active) setError("Unable to load products. Please try again.");
      } finally {
        if (active) setLoading(false);
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, [initialCategorySlug, hasInitialData]);

  const activeCategory = useMemo(
    () =>
      categories.find(
        (c) => c.slug === activeSlug || c.name.toLowerCase() === activeSlug.toLowerCase(),
      ) || null,
    [categories, activeSlug],
  );

  const isIceCream = activeCategory?.slug === "ice-cream-powders";

  const categoryProducts = useMemo(() => {
    if (activeSlug === "all") return products;
    return products.filter(
      (p) =>
        p.categorySlug === activeSlug ||
        (activeCategory && p.category === activeCategory.name) ||
        p.category.toLowerCase() === activeSlug.toLowerCase(),
    );
  }, [products, activeSlug, activeCategory]);

  const filteredProducts = useMemo(() => {
    const search = q.trim().toLowerCase();
    return categoryProducts.filter((p) => {
      if (isIceCream && !matchesIceCreamCatalogFilter(p, iceCreamFilter)) {
        return false;
      }
      if (
        search &&
        !`${p.name} ${p.flavor ?? ""} ${p.category} ${p.size ?? ""}`
          .toLowerCase()
          .includes(search)
      ) {
        return false;
      }
      return true;
    });
  }, [categoryProducts, isIceCream, iceCreamFilter, q]);

  const productGroups = useMemo(
    () => groupProductVariants(filteredProducts),
    [filteredProducts],
  );
  const categoryLinks = useMemo(
    () =>
      sortFrontCategories(categories).map((category) => ({
        ...category,
        productCount: products.filter(
          (product) =>
            product.categorySlug === category.slug ||
            product.category === category.name,
        ).length,
      })),
    [categories, products],
  );

  const pageTitle = activeCategory
    ? getCategoryDisplayName(activeCategory.slug, activeCategory.name)
    : "All Products";
  const pageDescription = activeCategory
    ? getCategoryDescription(activeCategory.slug, activeCategory.description, pageTitle)
    : ALL_PRODUCTS_DESCRIPTION;

  return (
    <main className="mf-catalog-page">
      <div className="wrap">
        <header className="mf-catalog-header">
          <div className="mf-catalog-top-meta">
            <nav className="mf-catalog-breadcrumb" aria-label="Breadcrumb">
              <Link href="/">Home</Link>
              <span aria-hidden="true">/</span>
              {activeCategory ? (
                <>
                  <Link href="/products">Products</Link>
                  <span aria-hidden="true">/</span>
                  <span>{pageTitle}</span>
                </>
              ) : (
                <span>Products</span>
              )}
            </nav>

            <span className="mf-catalog-ready-badge">
              <CheckCircle2 size={13} strokeWidth={2.4} aria-hidden="true" />
              Made for Retail &amp; Café
            </span>
          </div>

          <div className="mf-catalog-intro">
            <div className="mf-catalog-intro-copy">
              <span className="mf-catalog-kicker">MILANO FOODS · PRODUCT CATALOG</span>
              <h1>{activeCategory ? pageTitle : "Our Product Range"}</h1>
              <p>{pageDescription}</p>
            </div>
            <div className="mf-catalog-summary" aria-label="Catalog summary">
              <div>
                <strong>{String(categories.length).padStart(2, "0")}</strong>
                <span>Product lines</span>
              </div>
              <div>
                <strong>{String(products.length).padStart(2, "0")}</strong>
                <span>Products</span>
              </div>
            </div>
          </div>
        </header>

        <nav className="mf-catalog-category-nav" aria-label="Product categories">
          <Link
            href="/products"
            className={`mf-catalog-category-link${activeSlug === "all" ? " is-active" : ""}`}
            aria-current={activeSlug === "all" ? "page" : undefined}
          >
            <span>All products</span>
            <small>{products.length}</small>
          </Link>
          {categoryLinks.map((category) => (
            <Link
              key={category.id}
              href={`/categories/${category.slug}`}
              className={`mf-catalog-category-link${activeSlug === category.slug ? " is-active" : ""}`}
              aria-current={activeSlug === category.slug ? "page" : undefined}
            >
              <span>{getCategoryDisplayName(category.slug, category.name)}</span>
              <small>{category.productCount}</small>
            </Link>
          ))}
        </nav>

        <div className="mf-catalog-toolbar">
          <div className="mf-catalog-search-box">
            <Search size={16} className="mf-catalog-search-icon" aria-hidden="true" />
            <input
              type="search"
              aria-label="Search products"
              placeholder={`Search in ${pageTitle}...`}
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
            {q && (
              <button
                type="button"
                className="mf-catalog-search-clear"
                aria-label="Clear search"
                onClick={() => setQ("")}
              >
                <X size={14} />
              </button>
            )}
          </div>
          <span className="mf-catalog-result-count" aria-live="polite">
            {productGroups.length} {productGroups.length === 1 ? "product" : "products"}
          </span>
        </div>

        {isIceCream && (
          <div className="mf-catalog-subfilters">
            <div className="category-sub-tabs" role="tablist" aria-label="Ice cream product filter">
              {(
                [
                  ["ALL", "All"],
                  ["FASTING", "Fasting"],
                  ["NON_FASTING", "Non-Fasting"],
                  ["HARD", "Hard"],
                  ["SOFT", "Soft"],
                ] as const
              ).map(([val, label]) => (
                <button
                  key={val}
                  type="button"
                  role="tab"
                  aria-selected={iceCreamFilter === val}
                  className={`category-sub-tab${iceCreamFilter === val ? " is-active" : ""}`}
                  onClick={() => setIceCreamFilter(val)}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        )}

        {loading ? (
          <div className="mf-catalog-grid">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="mf-pcard-skeleton mf-shimmer" />
            ))}
          </div>
        ) : error ? (
          <div className="mf-catalog-empty">
            <h2>Products unavailable</h2>
            <p>{error}</p>
            <button type="button" className="btn" onClick={() => window.location.reload()}>
              Try again
            </button>
          </div>
        ) : productGroups.length > 0 ? (
          <div className="mf-catalog-grid">
            {productGroups.map((group) => (
              <ProductCard
                key={group.key}
                product={group.product}
                variants={group.variants}
              />
            ))}
          </div>
        ) : categoryProducts.length === 0 && activeCategory ? (
          <div className="category-coming-soon-card" style={{ marginTop: 20 }}>
            <div className="category-coming-soon-media">
              <Image
                src={activeCategory.imageUrl || "/images/mojitol.png"}
                alt={pageTitle}
                width={96}
                height={96}
              />
            </div>
            <div className="category-coming-soon-copy">
              <h3>{pageTitle} — Launching Soon</h3>
              <p>{pageDescription}</p>
              <div className="category-coming-soon-actions">
                <Link href="/products" className="btn btn-outline btn-small">
                  Browse All Products
                </Link>
              </div>
            </div>
          </div>
        ) : (
          <div className="mf-catalog-empty">
            <h2>No matching products</h2>
            <p>Try clearing your search or switching filters.</p>
            <button
              type="button"
              className="btn"
              onClick={() => {
                setQ("");
                setIceCreamFilter("ALL");
              }}
            >
              Reset filters
            </button>
          </div>
        )}
      </div>
    </main>
  );
}
