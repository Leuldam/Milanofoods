"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { ProductCard, type StoreProduct } from "./product-card";
import { groupProductVariants } from "@/lib/product-variants";
import {
  getCategoryDisplayName,
  type IceCreamCatalogFilter,
  matchesIceCreamCatalogFilter,
  sortFrontCategories,
} from "@/lib/category-helpers";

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
          {sortFrontCategories(items).map((category) => {
            const name = getCategoryDisplayName(category.slug, category.name);

            return (
              <a
                className="category-circle-item"
                href={`/categories/${category.slug}`}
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
  const [iceCreamFilter, setIceCreamFilter] = useState<IceCreamCatalogFilter>("ALL");
  const trackRef = useRef<HTMLDivElement>(null);
  const [navState, setNavState] = useState({
    canPrev: false,
    canNext: false,
    pageCount: 1,
    activePage: 0,
  });

  const isIceCream = category.slug === "ice-cream-powders";
  const displayName = getCategoryDisplayName(category.slug, category.name);

  const groupedProducts = useMemo(() => {
    const filtered =
      isIceCream
        ? products.filter((p) => matchesIceCreamCatalogFilter(p, iceCreamFilter))
        : products;
    return groupProductVariants(filtered);
  }, [products, isIceCream, iceCreamFilter]);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    const updateNav = () => {
      const { scrollLeft, clientWidth, scrollWidth } = track;
      const maxScroll = Math.max(0, scrollWidth - clientWidth);
      const total = groupedProducts.length;
      if (total === 0) {
        setNavState({ canPrev: false, canNext: false, pageCount: 1, activePage: 0 });
        return;
      }

      const pageCount = Math.min(
        3,
        Math.max(1, Math.ceil(scrollWidth / Math.max(1, clientWidth))),
      );
      setNavState({
        canPrev: scrollLeft > 4,
        canNext: scrollLeft < maxScroll - 4,
        pageCount,
        activePage:
          maxScroll > 4
            ? Math.min(
                pageCount - 1,
                Math.round((scrollLeft / maxScroll) * (pageCount - 1)),
              )
            : 0,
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

  const scrollToPage = (pageIndex: number) => {
    const track = trackRef.current;
    if (!track) return;
    const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);
    const targetLeft =
      navState.pageCount > 1
        ? (pageIndex / (navState.pageCount - 1)) * maxScroll
        : 0;
    track.scrollTo({ left: targetLeft, behavior: "smooth" });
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
              <div className="category-sub-tabs" role="tablist" aria-label="Ice cream product filter">
                {(
                  [
                    ["ALL", "All"],
                    ["FASTING", "Fasting"],
                    ["NON_FASTING", "Non-Fasting"],
                    ["HARD", "Hard"],
                    ["SOFT", "Soft"],
                  ] as const
                ).map(([value, label]) => (
                  <button
                    key={value}
                    type="button"
                    role="tab"
                    aria-selected={iceCreamFilter === value}
                    className={`category-sub-tab${iceCreamFilter === value ? " is-active" : ""}`}
                    onClick={() => {
                      setIceCreamFilter(value);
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
          <>
            <div ref={trackRef} className="category-showcase-track">
              {groupedProducts.map((group) => (
                <div className="category-showcase-slide" key={group.key}>
                  <ProductCard
                    product={group.product}
                    variants={group.variants}
                  />
                </div>
              ))}
            </div>
            {navState.pageCount > 1 && (
              <div className="category-showcase-pagination" aria-label={`${displayName} product pages`}>
                {Array.from({ length: navState.pageCount }).map((_, index) => (
                  <button
                    key={index}
                    type="button"
                    className={`category-showcase-dot${navState.activePage === index ? " is-active" : ""}`}
                    aria-label={`Show ${displayName} products page ${index + 1} of ${navState.pageCount}`}
                    aria-current={navState.activePage === index ? "true" : undefined}
                    onClick={() => scrollToPage(index)}
                  />
                ))}
              </div>
            )}
          </>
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
          <div className="category-showcase-skeleton mf-shimmer" />
        </div>
      </section>
    );
  }

  return (
    <>
      {sortFrontCategories(categories).flatMap((cat) => {
        const catProducts = products.filter(
          (p) => p.category === cat.name || p.categorySlug === cat.slug,
        );
        if (catProducts.length > 0) {
          return [<CategoryProductRow key={cat.id} category={cat} products={catProducts} />];
        }
        return [];
      })}
    </>
  );
}
const MARQUEE_ITEMS = [
  "Addis Ababa Food Processing",
  "Soft & Hard Ice Cream Powders",
  "750 ml Botanical Mojito Syrups",
  "Powder & Liquid Milkshake Bases",
  "Fasting & Dairy Formulations",
  "HoReCa, Café & Retail Supply",
];

export function MilanoMarqueeStrip() {
  return (
    <div className="mf-corp-marquee" aria-hidden="true" data-custom-animate="true">
      <div className="mf-corp-marquee-track">
        {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((label, idx) => (
          <span key={`${label}-${idx}`} className="mf-corp-marquee-item">
            <span className="mf-corp-marquee-dot" />
            {label}
          </span>
        ))}
      </div>
    </div>
  );
}

const CORPORATE_PILLARS = [
  {
    metric: "04",
    unit: "Core Product Lines",
    title: "Beverage & Dessert Ecosystem",
    detail: "Coffee syrups, mojito syrups, ice cream powders, and milkshake mixes built under one quality standard.",
  },
  {
    metric: "100%",
    unit: "Catalog Availability",
    title: "Dependable Batch Supply",
    detail: "Consistent formulation for repeat café menus, hotel lounges, and regional distributors.",
  },
  {
    metric: "2×",
    unit: "Service Formats",
    title: "Retail & Bulk Packaging",
    detail: "Order single 750 ml / 1 kg units or commercial 5 kg tubs and wholesale cartons.",
  },
  {
    metric: "ET",
    unit: "Addis Ababa HQ",
    title: "Nationwide Dispatch",
    detail: "Direct coordination for Addis Ababa, Dire Dawa, Bahir Dar, Hawassa, and Assosa.",
  },
];

export function MilanoCorporatePillars() {
  return (
    <section className="section mf-pillars-section" aria-label="Milano production standards">
      <div className="wrap">
        <div className="mf-corp-sec-head">
          <div>
            <h2>
              Built for hospitality scale &amp;{" "}
              <em className="mf-serif-accent">everyday excellence.</em>
            </h2>
          </div>
          <Link href="/about" className="mf-corp-link-pill">
            Company Profile <ArrowUpRight size={15} />
          </Link>
        </div>

        <div className="mf-pillars-grid">
          {CORPORATE_PILLARS.map((item) => (
            <article key={item.title} className="mf-pillar-card">
              <div className="mf-pillar-top">
                <span className="mf-pillar-metric">{item.metric}</span>
                <span className="mf-pillar-unit">{item.unit}</span>
              </div>
              <h3>{item.title}</h3>
              <p>{item.detail}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

const HOME_PARTNERS = [
  {
    name: "LU Burger",
    logo: "/partner/luburger.png",
    headline: "A taste for good company",
    highlight: "Good food brings people together. We're glad LU Burger is part of our partner community.",
  },
  {
    name: "Jony Juice",
    logo: "/partner/jonyjuice.png",
    headline: "Fresh ideas, shared moments",
    highlight: "Memorable food and drink make everyday moments special. Jony Juice is part of our story.",
  },
  {
    name: "Snow Bar",
    logo: "/partner/snowbar.png",
    headline: "A cool spark of creativity",
    highlight: "Every business brings its own character to the food scene. We're pleased Snow Bar is one of our partners.",
  },
  {
    name: "Yami Premium",
    logo: "/partner/yami.png",
    headline: "Growing good things together",
    highlight: "Our partner community is shaped by local businesses with their own ambitions. Yami Premium is part of it.",
  },
];

const PARTNER_COMPANY_COUNT = 200;

const HOME_PARTNER_LOGOS = [
  { name: "Bliss", logo: "/partner/bliss.png" },
  { name: "Jony Juice", logo: "/partner/jonyjuice.png" },
  { name: "Lanzhou Catering", logo: "/partner/lanzu.png" },
  { name: "Linda's Coffee", logo: "/partner/linda.png" },
  { name: "LU Burger", logo: "/partner/luburger.png" },
  { name: "Snow Bar", logo: "/partner/snowbar.png" },
  { name: "Umri", logo: "/partner/umri.png" },
  { name: "Yami Premium", logo: "/partner/yami.png" },
];

export function HomePartnerLogoMarquee() {
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const isInteractingRef = useRef(false);
  const isFocusedRef = useRef(false);

  useEffect(() => {
    const viewport = viewportRef.current;
    const track = trackRef.current;
    if (!viewport || !track || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    let animationFrame = 0;
    let previousTime = 0;
    const resumeAfterPointer = () => {
      isInteractingRef.current = false;
    };

    const animate = (time: number) => {
      if (
        previousTime &&
        !isInteractingRef.current &&
        !isFocusedRef.current
      ) {
        viewport.scrollLeft += Math.min(time - previousTime, 50) * 0.04;
        if (viewport.scrollLeft >= track.scrollWidth) {
          viewport.scrollLeft -= track.scrollWidth;
        }
      }

      previousTime = time;
      animationFrame = window.requestAnimationFrame(animate);
    };

    window.addEventListener("pointerup", resumeAfterPointer);
    window.addEventListener("pointercancel", resumeAfterPointer);
    animationFrame = window.requestAnimationFrame(animate);
    return () => {
      window.removeEventListener("pointerup", resumeAfterPointer);
      window.removeEventListener("pointercancel", resumeAfterPointer);
      window.cancelAnimationFrame(animationFrame);
    };
  }, []);

  function renderPartnerLogos(isDuplicate = false) {
    return HOME_PARTNER_LOGOS.map((partner) => (
      <div
        className="mf-partner-logo-tile"
        key={partner.name}
        role={isDuplicate ? undefined : "listitem"}
      >
        <Image
          src={partner.logo}
          alt={isDuplicate ? "" : partner.name}
          width={120}
          height={120}
          className="mf-partner-logo-tile-image"
          aria-hidden={isDuplicate}
        />
      </div>
    ));
  }

  return (
    <section className="mf-home-partner-strip" aria-label="Milano Foods partners">
      <div
        ref={viewportRef}
        className="mf-partner-logo-marquee"
        role="region"
        aria-label="Partner logos, horizontally scrollable"
        tabIndex={0}
        onPointerDown={() => {
          isInteractingRef.current = true;
        }}
        onFocus={() => {
          isFocusedRef.current = true;
        }}
        onBlur={() => {
          isFocusedRef.current = false;
        }}
      >
        <div className="mf-partner-logo-track" ref={trackRef} role="list">
          {renderPartnerLogos()}
        </div>
        <div className="mf-partner-logo-track" aria-hidden="true">
          {renderPartnerLogos(true)}
        </div>
      </div>
    </section>
  );
}

export function HomePartnersShowcase({
  headingLevel = "h2",
}: {
  headingLevel?: "h1" | "h2";
}) {
  const Heading = headingLevel;
  const [activePartnerIndex, setActivePartnerIndex] = useState(1);
  const [isHovered, setIsHovered] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [isTouching, setIsTouching] = useState(false);
  const touchStartX = useRef<number | null>(null);
  const isPaused = isHovered || isFocused || isTouching;

  useEffect(() => {
    if (isPaused || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const intervalId = window.setInterval(() => {
      setActivePartnerIndex((current) => (current + 1) % HOME_PARTNERS.length);
    }, 5000);

    return () => window.clearInterval(intervalId);
  }, [isPaused]);

  function movePartner(direction: -1 | 1) {
    setActivePartnerIndex((current) =>
      (current + direction + HOME_PARTNERS.length) % HOME_PARTNERS.length,
    );
  }

  return (
    <section
      id="home-partners"
      className="section mf-home-partners-section"
      aria-labelledby="home-partners-heading"
      aria-roledescription="carousel"
      data-custom-animate="true"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onFocusCapture={() => setIsFocused(true)}
      onBlurCapture={() => setIsFocused(false)}
    >
      <div className="wrap">
        <div className="mf-partners-heading">
          <span className="mf-partners-overline">Trusted</span>
          <Heading
            id="home-partners-heading"
            aria-label={`Trusted by ${PARTNER_COMPANY_COUNT}+ partners`}
          >
            <span className="mf-partners-count">
              by {PARTNER_COMPANY_COUNT}<span className="mf-partners-count-plus">+</span>
            </span>
            <span className="mf-partners-title">Partners</span>
          </Heading>
        </div>

        <div
          id="home-partners-list"
          className="mf-partner-cards"
          role="list"
          aria-label="Milano Foods partners"
          onTouchStart={(event) => {
            touchStartX.current = event.touches.item(0)?.clientX ?? null;
            setIsTouching(true);
          }}
          onTouchEnd={(event) => {
            const startX = touchStartX.current;
            const endX = event.changedTouches.item(0)?.clientX;
            touchStartX.current = null;
            setIsTouching(false);

            if (startX !== null && endX !== undefined && Math.abs(endX - startX) > 40) {
              movePartner(endX < startX ? 1 : -1);
            }
          }}
          onTouchCancel={() => {
            touchStartX.current = null;
            setIsTouching(false);
          }}
        >
          {[-1, 0, 1].map((offset) => {
            const index = (activePartnerIndex + offset + HOME_PARTNERS.length) % HOME_PARTNERS.length;
            const partner = HOME_PARTNERS[index];

            return (
              <article
                className={`mf-partner-card is-${offset === 0 ? "active" : offset < 0 ? "previous" : "next"}`}
                key={partner.name}
                role="listitem"
                aria-roledescription="slide"
                aria-label={`${partner.name}, partner ${index + 1} of ${HOME_PARTNERS.length}`}
                data-anim-item
              >
                <div className="mf-partner-card-kicker">
                  <span>Partner spotlight</span>
                  <span>
                    {String(index + 1).padStart(2, "0")} / {String(HOME_PARTNERS.length).padStart(2, "0")}
                  </span>
                </div>
                <h3>{partner.headline}</h3>
                <p className="mf-partner-highlight">{partner.highlight}</p>
                <div className="mf-partner-brand">
                  <Image
                    src={partner.logo}
                    alt=""
                    width={72}
                    height={72}
                    className="mf-partner-logo"
                    aria-hidden="true"
                  />
                  <span className="mf-partner-brand-copy">
                    <span>{partner.name}</span>
                    <span className="mf-partner-brand-caption">Milano Foods partner</span>
                  </span>
                </div>
              </article>
            );
          })}
        </div>

        <div className="mf-partner-controls" role="group" aria-label="Partner story navigation">
          <button
            type="button"
            className="mf-partner-arrow"
            aria-label="Previous partner story"
            onClick={() => movePartner(-1)}
          >
            <ChevronLeft size={18} aria-hidden="true" />
          </button>
          <div className="mf-partner-dots" role="group" aria-label="Choose a partner story">
            {HOME_PARTNERS.map((partner, index) => (
              <button
                key={partner.name}
                type="button"
                className={`mf-partner-dot${index === activePartnerIndex ? " is-active" : ""}`}
                aria-label={`Show partner ${index + 1} of ${HOME_PARTNERS.length}: ${partner.name}`}
                aria-controls="home-partners-list"
                aria-pressed={index === activePartnerIndex}
                onClick={() => setActivePartnerIndex(index)}
              />
            ))}
          </div>
          <button
            type="button"
            className="mf-partner-arrow"
            aria-label="Next partner story"
            onClick={() => movePartner(1)}
          >
            <ChevronRight size={18} aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  );
}
