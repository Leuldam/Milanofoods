"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowRight, CheckCircle2, ChevronLeft, ChevronRight, Phone, ShieldCheck, Sparkles, Truck } from "lucide-react";
import { ProductCard, type StoreProduct } from "./product-card";
import { groupProductVariants } from "@/lib/product-variants";
import { getCategoryDisplayName, getIceCreamDietaryType } from "@/lib/category-helpers";

type StoreCategory = { id: string; name: string; slug: string; description: string; imageUrl: string | null };

export function CategorySection() {
  const [items, setItems] = useState<StoreCategory[]>([]);
  const trackRef = useRef<HTMLDivElement>(null);
  const [scrollState, setScrollState] = useState({
    canPrev: false,
    canNext: false,
    canScroll: false,
    pageCount: 1,
    activePage: 0,
  });

  useEffect(() => {
    let active = true;
    async function loadCategories() {
      try {
        const response = await fetch("/api/categories", { cache: "no-store" });
        if (!response.ok) throw new Error("Unable to load product categories.");
        const data = (await response.json()) as StoreCategory[];
        if (active) setItems(data);
      } catch (error) {
        console.error("Product categories could not be loaded:", error);
      }
    }
    void loadCategories();
    return () => { active = false; };
  }, []);

  useEffect(() => {
    const track = trackRef.current;
    if (!track || items.length === 0) return;

    const updateMetrics = () => {
      const { scrollLeft, clientWidth, scrollWidth } = track;
      const maxScroll = Math.max(0, scrollWidth - clientWidth);
      const canScroll = maxScroll > 4;

      const pageCount = canScroll ? Math.max(1, Math.ceil(scrollWidth / Math.max(1, clientWidth))) : 1;
      const activePage = canScroll
        ? Math.min(pageCount - 1, Math.round((scrollLeft / maxScroll) * (pageCount - 1)))
        : 0;

      setScrollState({
        canPrev: scrollLeft > 4,
        canNext: scrollLeft < maxScroll - 4,
        canScroll,
        pageCount,
        activePage,
      });
    };

    updateMetrics();
    track.addEventListener("scroll", updateMetrics, { passive: true });
    window.addEventListener("resize", updateMetrics);
    return () => {
      track.removeEventListener("scroll", updateMetrics);
      window.removeEventListener("resize", updateMetrics);
    };
  }, [items]);

  const scrollByPage = (direction: -1 | 1) => {
    const track = trackRef.current;
    if (!track) return;
    track.scrollBy({
      left: direction * Math.max(240, track.clientWidth * 0.8),
      behavior: "smooth",
    });
  };

  const scrollToPage = (pageIndex: number) => {
    const track = trackRef.current;
    if (!track) return;
    const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);
    const targetLeft =
      scrollState.pageCount > 1 ? (pageIndex / (scrollState.pageCount - 1)) * maxScroll : 0;
    track.scrollTo({ left: targetLeft, behavior: "smooth" });
  };

  return (
    <section className="section family-section" aria-label="Product categories">
      <div className="wrap">
        <div className="category-circle-head">
          <h2>All Categories</h2>
          {items.length > 0 && (
            <div className="category-circle-controls">
              <div className="category-circle-arrows">
                <button
                  type="button"
                  className="category-circle-arrow"
                  onClick={() => scrollByPage(-1)}
                  disabled={!scrollState.canPrev}
                  aria-label="Previous categories"
                >
                  <ChevronLeft size={16} strokeWidth={2.8} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  className="category-circle-arrow"
                  onClick={() => scrollByPage(1)}
                  disabled={!scrollState.canNext}
                  aria-label="Next categories"
                >
                  <ChevronRight size={16} strokeWidth={2.8} aria-hidden="true" />
                </button>
              </div>
            </div>
          )}
        </div>

        <div
          ref={trackRef}
          className={`category-circle-track${!scrollState.canScroll ? " is-centered" : ""}`}
        >
          {items.map((category) => {
            const name = getCategoryDisplayName(category.slug, category.name);

            return (
              <a
                className="category-circle-item"
                href={`#category-${category.slug}`}
                key={category.id}
                onClick={(event) => {
                  const target = document.getElementById(`category-${category.slug}`);
                  if (target) {
                    event.preventDefault();
                    target.scrollIntoView({ behavior: "smooth", block: "start" });
                  }
                }}
              >
                <span className="category-circle-avatar">
                  <Image
                    src={category.imageUrl || "/images/mojitol.png"}
                    alt=""
                    fill
                    sizes="(max-width: 720px) 108px, 140px"
                  />
                </span>
                <span className="category-circle-label">{name}</span>
              </a>
            );
          })}
        </div>

        {scrollState.pageCount > 1 && (
          <div className="category-circle-dots" role="tablist" aria-label="Category pages">
            {Array.from({ length: scrollState.pageCount }).map((_, idx) => (
              <button
                key={idx}
                type="button"
                role="tab"
                aria-selected={scrollState.activePage === idx}
                aria-label={`Category page ${idx + 1}`}
                className={`category-circle-dot${scrollState.activePage === idx ? " is-active" : ""}`}
                onClick={() => scrollToPage(idx)}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
function CategoryProductRow({
  category,
  products,
}: {
  category: StoreCategory;
  products: StoreProduct[];
}) {
  const [dietaryFilter, setDietaryFilter] = useState<"ALL" | "FASTING" | "NON_FASTING">("ALL");
  const trackRef = useRef<HTMLDivElement>(null);
  const [navState, setNavState] = useState({ canPrev: false, canNext: false });

  const isIceCream = category.slug === "ice-cream-powders";
  const displayName = getCategoryDisplayName(category.slug, category.name);

  const groupedProducts = useMemo(() => {
    const filtered =
      isIceCream && dietaryFilter !== "ALL"
        ? products.filter((p) => getIceCreamDietaryType(p) === dietaryFilter)
        : products;
    return groupProductVariants(filtered);
  }, [products, isIceCream, dietaryFilter]);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    const updateNav = () => {
      const { scrollLeft, clientWidth, scrollWidth } = track;
      const maxScroll = Math.max(0, scrollWidth - clientWidth);
      const total = groupedProducts.length;
      if (total === 0) {
        setNavState({ canPrev: false, canNext: false });
        return;
      }

      setNavState({
        canPrev: scrollLeft > 4,
        canNext: scrollLeft < maxScroll - 4,
      });
    };

    updateNav();
    track.addEventListener("scroll", updateNav, { passive: true });
    window.addEventListener("resize", updateNav);
    return () => {
      track.removeEventListener("scroll", updateNav);
      window.removeEventListener("resize", updateNav);
    };
  }, [groupedProducts]);

  const scrollRow = (dir: -1 | 1) => {
    const track = trackRef.current;
    if (!track) return;
    track.scrollBy({ left: dir * Math.max(260, track.clientWidth * 0.85), behavior: "smooth" });
  };

  return (
    <section
      id={`category-${category.slug}`}
      className="section category-showcase-section"
      aria-label={displayName}
    >
      <div className="wrap">
        <div className="category-showcase-head">
          <div className="category-showcase-title-group">
            <h2>{displayName}</h2>
            {isIceCream && (
              <div className="category-sub-tabs" role="tablist" aria-label="Ice cream dietary filter">
                {(
                  [
                    ["ALL", "All"],
                    ["FASTING", "Fasting"],
                    ["NON_FASTING", "Non-Fasting"],
                  ] as const
                ).map(([value, label]) => (
                  <button
                    key={value}
                    type="button"
                    role="tab"
                    aria-selected={dietaryFilter === value}
                    className={`category-sub-tab${dietaryFilter === value ? " is-active" : ""}`}
                    onClick={() => {
                      setDietaryFilter(value);
                      trackRef.current?.scrollTo({ left: 0, behavior: "smooth" });
                    }}
                  >
                    {label}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="category-showcase-controls">
            <Link href={`/categories/${category.slug}`} className="category-view-all">
              View all <ArrowRight size={14} strokeWidth={3} aria-hidden="true" />
            </Link>
            {groupedProducts.length > 0 && (
              <>
                <div className="category-circle-arrows">
                  <button
                    type="button"
                    className="category-circle-arrow"
                    onClick={() => scrollRow(-1)}
                    disabled={!navState.canPrev}
                    aria-label={`Previous ${displayName}`}
                  >
                    <ChevronLeft size={16} strokeWidth={2.8} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    className="category-circle-arrow"
                    onClick={() => scrollRow(1)}
                    disabled={!navState.canNext}
                    aria-label={`Next ${displayName}`}
                  >
                    <ChevronRight size={16} strokeWidth={2.8} aria-hidden="true" />
                  </button>
                </div>
              </>
            )}
          </div>
        </div>

        {groupedProducts.length > 0 ? (
          <div ref={trackRef} className="category-showcase-track">
            {groupedProducts.map((group) => (
              <div className="category-showcase-slide" key={group.key}>
                <ProductCard product={group.product} variants={group.variants} />
              </div>
            ))}
          </div>
        ) : (
          <div className="category-coming-soon-card">
            <div className="category-coming-soon-media">
              <Image
                src={category.imageUrl || "/images/mojitol.png"}
                alt={displayName}
                width={96}
                height={96}
              />
            </div>
            <div className="category-coming-soon-copy">
              <h3>{displayName} Collection</h3>
              <p>
                {category.description || `Explore our upcoming ${displayName} range or contact our team for wholesale orders.`}
              </p>
              <div className="category-coming-soon-actions">
                <Link href={`/categories/${category.slug}`} className="btn btn-small">
                  Explore {displayName}
                </Link>
                <Link href="/contact" className="btn btn-outline btn-small">
                  Inquire Now
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

export function CategoryShowcases() {
  const [categories, setCategories] = useState<StoreCategory[]>([]);
  const [products, setProducts] = useState<StoreProduct[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function loadData() {
      try {
        const [catRes, prodRes] = await Promise.all([
          fetch("/api/categories", { cache: "no-store" }),
          fetch("/api/products", { cache: "no-store" }),
        ]);
        const cats = catRes.ok ? ((await catRes.json()) as StoreCategory[]) : [];
        const prods = prodRes.ok ? ((await prodRes.json()) as StoreProduct[]) : [];
        if (active) {
          setCategories(cats);
          setProducts(prods);
        }
      } catch (err) {
        console.error("Failed to load category showcases:", err);
      } finally {
        if (active) setLoading(false);
      }
    }
    void loadData();
    return () => {
      active = false;
    };
  }, []);

  if (loading && categories.length === 0) {
    return (
      <section className="section category-showcase-section">
        <div className="wrap">
          <div className="category-showcase-skeleton" />
        </div>
      </section>
    );
  }

  return (
    <>
      {categories.map((cat) => {
        const catProducts = products.filter(
          (p) => p.category === cat.name || p.categorySlug === cat.slug,
        );
        return <CategoryProductRow key={cat.id} category={cat} products={catProducts} />;
      })}
    </>
  );
}
export function MilanoPromiseSection() {
  const highlights = [
    {
      icon: CheckCircle2,
      title: "Always Available",
      text: "Every published syrup, milkshake, and ice cream flavor is ready to order.",
    },
    {
      icon: Sparkles,
      title: "Fasting & Non-Fasting",
      text: "Tailored ice cream powder options for every café and household menu.",
    },
    {
      icon: Truck,
      title: "Fast Follow-Up",
      text: "Orders alert our team directly on Telegram for quick phone confirmation.",
    },
    {
      icon: ShieldCheck,
      title: "Café & Retail Ready",
      text: "Order single packs or cartons in just a few taps from mobile or desktop.",
    },
  ];

  return (
    <section className="section mf-promise-section" aria-label="Why choose Milano Foods">
      <div className="wrap">
        <div className="mf-promise-grid">
          {highlights.map((item) => {
            const Icon = item.icon;
            return (
              <div className="mf-promise-card" key={item.title}>
                <span className="mf-promise-icon">
                  <Icon size={18} strokeWidth={2.2} />
                </span>
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </div>
            );
          })}
        </div>

        <div className="mf-promise-cta">
          <div className="mf-promise-cta-copy">
            <h2>Ready to order for your home or café?</h2>
            <p>Browse our full collection or call our sales team directly for wholesale carton orders.</p>
          </div>
          <div className="mf-promise-cta-actions">
            <Link href="/products" className="mf-home-white-pill">
              Browse Products <ArrowRight size={15} />
            </Link>
            <a href="tel:+251980637293" className="mf-home-ghost-pill">
              <Phone size={14} /> +251 980 637 293
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
