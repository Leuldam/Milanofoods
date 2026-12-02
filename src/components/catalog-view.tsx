"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { ProductCard, type StoreProduct } from "@/components/product-card";
import { groupProductVariants } from "@/lib/product-variants";
import {
  type CategorySummary,
  getCategoryDisplayName,
  getIceCreamDietaryType,
} from "@/lib/category-helpers";
import { isHiddenCategorySlug } from "@/lib/category-visibility";

export function CatalogView({ initialCategorySlug }: { initialCategorySlug?: string }) {
  const [categories, setCategories] = useState<CategorySummary[]>([]);
  const [products, setProducts] = useState<StoreProduct[]>([]);
  const [activeSlug, setActiveSlug] = useState<string>(initialCategorySlug || "all");
  const [dietaryFilter, setDietaryFilter] = useState<"ALL" | "FASTING" | "NON_FASTING">("ALL");
  const [variantType, setVariantType] = useState<string>("");
  const [q, setQ] = useState("");
  const [sort, setSort] = useState<"featured" | "name-asc" | "name-desc">("featured");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (initialCategorySlug) {
      if (!isHiddenCategorySlug(initialCategorySlug)) {
        setActiveSlug(initialCategorySlug);
      }
    } else {
      const param = new URLSearchParams(window.location.search).get("category");
      if (param && !isHiddenCategorySlug(param)) {
        setActiveSlug(param);
      }
    }
  }, [initialCategorySlug]);

  useEffect(() => {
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
  }, [initialCategorySlug]);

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

  const variantTypes = useMemo(() => {
    const types = Array.from(
      new Set(categoryProducts.map((p) => p.variantType).filter((v): v is string => Boolean(v))),
    );
    const preferredOrder = isIceCream ? ["Hard", "Soft"] : ["Powder", "Liquid"];
    return types.sort((a, b) => {
      const ia = preferredOrder.indexOf(a);
      const ib = preferredOrder.indexOf(b);
      if (ia < 0 && ib < 0) return a.localeCompare(b);
      if (ia < 0) return 1;
      if (ib < 0) return -1;
      return ia - ib;
    });
  }, [categoryProducts, isIceCream]);

  const filteredProducts = useMemo(() => {
    const search = q.trim().toLowerCase();
    return categoryProducts.filter((p) => {
      if (isIceCream && dietaryFilter !== "ALL" && getIceCreamDietaryType(p) !== dietaryFilter) {
        return false;
      }
      if (variantType && p.variantType !== variantType) {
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
  }, [categoryProducts, isIceCream, dietaryFilter, variantType, q]);

  const productGroups = useMemo(() => {
    const groups = groupProductVariants(filteredProducts);
    if (sort === "name-asc") {
      return [...groups].sort((a, b) => a.product.name.localeCompare(b.product.name));
    }
    if (sort === "name-desc") {
      return [...groups].sort((a, b) => b.product.name.localeCompare(a.product.name));
    }
    return groups;
  }, [filteredProducts, sort]);

  const pageTitle = activeCategory
    ? getCategoryDisplayName(activeCategory.slug, activeCategory.name)
    : "All Products";

  return (
    <main className="mf-catalog-page">
      <div className="wrap">
        {/* Clean Enterprise Catalog Header */}
        <header className="mf-catalog-header">
          <div className="mf-catalog-heading-row">
            <div>
              <h1>{pageTitle}</h1>
              {activeCategory?.description && (
                <p className="mf-catalog-subtitle">{activeCategory.description}</p>
              )}
            </div>
            {!loading && (
              <span className="mf-catalog-count-pill">
                {productGroups.length} {productGroups.length === 1 ? "product" : "products"}
              </span>
            )}
          </div>

          {/* Horizontal Category Switcher Pills */}
          <nav className="mf-cat-pills" aria-label="Product categories">
            <Link
              href="/products"
              className={`mf-cat-pill${activeSlug === "all" ? " is-active" : ""}`}
              onClick={() => {
                setActiveSlug("all");
                setDietaryFilter("ALL");
                setVariantType("");
              }}
            >
              All Products
            </Link>
            {categories.map((cat) => {
              const isSelected = activeCategory?.slug === cat.slug || activeSlug === cat.slug;
              return (
                <Link
                  key={cat.id}
                  href={`/categories/${cat.slug}`}
                  className={`mf-cat-pill${isSelected ? " is-active" : ""}`}
                >
                  {getCategoryDisplayName(cat.slug, cat.name)}
                </Link>
              );
            })}
          </nav>
        </header>

        {/* Search, Dietary & Style Filters */}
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

          <div className="mf-catalog-sort-wrap">
            <SlidersHorizontal size={14} aria-hidden="true" />
            <select
              aria-label="Sort products"
              value={sort}
              onChange={(e) => setSort(e.target.value as "featured" | "name-asc" | "name-desc")}
            >
              <option value="featured">Featured</option>
              <option value="name-asc">Name: A to Z</option>
              <option value="name-desc">Name: Z to A</option>
            </select>
          </div>
        </div>

        {/* Sub-category Pills (Fasting / Non-Fasting for Ice Cream + Style Pills) */}
        {(isIceCream || variantTypes.length > 1) && (
          <div className="mf-catalog-subfilters">
            {isIceCream && (
              <div className="category-sub-tabs" role="tablist" aria-label="Dietary category">
                {(
                  [
                    ["ALL", "All Ice Cream"],
                    ["FASTING", "Fasting"],
                    ["NON_FASTING", "Non-Fasting"],
                  ] as const
                ).map(([val, label]) => (
                  <button
                    key={val}
                    type="button"
                    role="tab"
                    aria-selected={dietaryFilter === val}
                    className={`category-sub-tab${dietaryFilter === val ? " is-active" : ""}`}
                    onClick={() => setDietaryFilter(val)}
                  >
                    {label}
                  </button>
                ))}
              </div>
            )}

            {variantTypes.length > 1 && (
              <div className="category-sub-tabs" role="tablist" aria-label="Product style or format">
                <button
                  type="button"
                  role="tab"
                  aria-selected={variantType === ""}
                  className={`category-sub-tab${variantType === "" ? " is-active" : ""}`}
                  onClick={() => setVariantType("")}
                >
                  All {isIceCream ? "Styles" : "Formats"}
                </button>
                {variantTypes.map((type) => (
                  <button
                    key={type}
                    type="button"
                    role="tab"
                    aria-selected={variantType === type}
                    className={`category-sub-tab${variantType === type ? " is-active" : ""}`}
                    onClick={() => setVariantType(type)}
                  >
                    {type}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Product Grid */}
        {loading ? (
          <div className="mf-catalog-grid">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="mf-pcard-skeleton" />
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
              <ProductCard key={group.key} product={group.product} variants={group.variants} />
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
              <p>
                {activeCategory.description ||
                  `We are preparing our ${pageTitle} lineup. Contact Milano Foods for wholesale inquiries or pre-orders.`}
              </p>
              <div className="category-coming-soon-actions">
                <Link href="/contact" className="btn btn-small">
                  Contact Sales
                </Link>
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
                setDietaryFilter("ALL");
                setVariantType("");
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
