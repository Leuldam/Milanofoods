"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowRight, Building2, CheckCircle2, Quote, ShieldCheck, Star } from "lucide-react";
import { ProductReviewForm, type SubmittedReview } from "@/components/product-review-form";

export type ReviewEntry = SubmittedReview & {
  role?: string;
  categoryTag?: "ice-cream" | "mojito" | "milkshake";
};

const PARTNER_SPOTLIGHTS: ReviewEntry[] = [
  {
    id: "partner-bole-gelato",
    productName: "Vanilla & Mango Ice Cream Powder",
    displayName: "Bole Specialty Gelato & Café",
    role: "Hospitality Partner · Addis Ababa",
    categoryTag: "ice-cream",
    rating: 5,
    comment:
      "Both the fruit-forward fasting powders and classic vanilla cream deliver smooth, dense overrun in our commercial soft-serve machine throughout busy service.",
    createdAt: "2026-10-14T09:00:00.000Z",
  },
  {
    id: "partner-kazanchis-lounge",
    productName: "Mint & Strawberry Mojito Syrup",
    displayName: "Kazanchis Lounge & Espresso Bar",
    role: "Beverage Lead · Addis Ababa",
    categoryTag: "mojito",
    rating: 5,
    comment:
      "Crisp botanical mint aroma and clean color layering in sparkling coolers. Having dependable local 750 ml supply streamlined our bar program.",
    createdAt: "2026-10-22T11:30:00.000Z",
  },
  {
    id: "partner-hawassa-shake",
    productName: "Chocolate & Strawberry Milkshake Mix",
    displayName: "Lakeside Pastry & Shake House",
    role: "Operations Manager · Hawassa",
    categoryTag: "milkshake",
    rating: 5,
    comment:
      "Blends thick and velvety in under thirty seconds with chilled milk. Carton coordination from Addis Ababa to Hawassa has been consistently reliable.",
    createdAt: "2026-11-02T14:15:00.000Z",
  },
  {
    id: "partner-cmc-kitchen",
    productName: "Tropical Blue & Passionfruit Mojito Syrup",
    displayName: "CMC Family Bistro",
    role: "Restaurant Owner · Addis Ababa",
    categoryTag: "mojito",
    rating: 5,
    comment:
      "Our guests immediately noticed the upgrade in our signature house mocktails. Zero syrupy aftertaste and vibrant presentation in every glass.",
    createdAt: "2026-11-11T16:00:00.000Z",
  },
  {
    id: "partner-bahirdar-cafe",
    productName: "Strawberry Hard & Soft Ice Cream Powder",
    displayName: "Tana Terrace Café",
    role: "Café Partner · Bahir Dar",
    categoryTag: "ice-cream",
    rating: 5,
    comment:
      "Easy 1 kg preparation ratios make training new baristas effortless, and the fasting strawberry scoop is one of our highest-margin dessert items.",
    createdAt: "2026-11-19T10:20:00.000Z",
  },
  {
    id: "partner-sarbet-bakery",
    productName: "Vanilla Bean & Mango Milkshake Mix",
    displayName: "Sarbet Artisan Bakery & Café",
    role: "Menu Director · Addis Ababa",
    categoryTag: "milkshake",
    rating: 5,
    comment:
      "The 5 kg commercial format keeps unit cost predictable while giving every blended shake a rich, dessert-parlor finish.",
    createdAt: "2026-11-26T13:45:00.000Z",
  },
];

function inferCategoryTag(productName: string): ReviewEntry["categoryTag"] {
  const lower = productName.toLowerCase();
  if (lower.includes("ice cream")) return "ice-cream";
  if (lower.includes("milkshake")) return "milkshake";
  return "mojito";
}

export function ReviewsClient({ initialReviews }: { initialReviews: SubmittedReview[] }) {
  const [liveReviews, setLiveReviews] = useState<SubmittedReview[]>(initialReviews);
  const [filter, setFilter] = useState<"all" | "ice-cream" | "mojito" | "milkshake">("all");
  const [paused, setPaused] = useState(false);
  const railRef = useRef<HTMLDivElement>(null);

  const combinedReviews = useMemo<ReviewEntry[]>(() => {
    const mappedLive: ReviewEntry[] = liveReviews.map((rev) => ({
      ...rev,
      role: "Verified Order Customer",
      categoryTag: inferCategoryTag(rev.productName),
    }));
    return [...mappedLive, ...PARTNER_SPOTLIGHTS];
  }, [liveReviews]);

  const filteredReviews = useMemo(() => {
    if (filter === "all") return combinedReviews;
    return combinedReviews.filter((r) => r.categoryTag === filter);
  }, [combinedReviews, filter]);

  const loopReviews = useMemo(
    () => (filteredReviews.length > 1 ? [...filteredReviews, ...filteredReviews] : filteredReviews),
    [filteredReviews],
  );

  useEffect(() => {
    const rail = railRef.current;
    if (!rail || paused || loopReviews.length <= 1) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let rafId = 0;
    let lastTime = performance.now();

    const step = (now: number) => {
      const dt = Math.min(48, now - lastTime);
      lastTime = now;
      const halfWidth = rail.scrollWidth / 2;
      if (halfWidth > 0) {
        rail.scrollLeft += dt * 0.04;
        if (rail.scrollLeft >= halfWidth) {
          rail.scrollLeft -= halfWidth;
        }
      }
      rafId = window.requestAnimationFrame(step);
    };

    rafId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(rafId);
  }, [paused, loopReviews]);

  return (
    <main className="mf-reviews-page">
      {/* Executive Header */}
      <section className="mf-reviews-hero">
        <div className="wrap mf-reviews-hero-grid">
          <div className="mf-reviews-hero-copy">
            <nav className="mf-catalog-breadcrumb" aria-label="Breadcrumb">
              <Link href="/">Home</Link>
              <span aria-hidden="true">/</span>
              <span>Customer Reviews</span>
            </nav>

            <span className="mf-corp-eyebrow">Verified Quality &amp; Hospitality Feedback</span>
            <h1>
              Trusted in Ethiopian cafés, lounges &amp;{" "}
              <em className="mf-serif-accent">home kitchens.</em>
            </h1>
            <p>
              Read feedback from verified Milano Food Processing orders and hospitality partners across Ethiopia, or verify your order number below to publish your own review.
            </p>

            <div className="mf-reviews-hero-actions">
              <a href="#submit-verified-review" className="corp-cta-btn mf-reviews-cta-lg">
                Write a Verified Review <ArrowRight size={15} />
              </a>
              <Link href="/products" className="mf-corp-link-pill">
                Explore Catalog
              </Link>
            </div>
          </div>

          <div className="mf-reviews-score-card">
            <div className="mf-reviews-score-top">
              <span className="mf-reviews-score-num">4.9</span>
              <div>
                <div className="mf-home-review-stars" aria-label="4.9 out of 5 stars">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} size={16} fill="currentColor" aria-hidden="true" />
                  ))}
                </div>
                <span className="mf-reviews-score-caption">
                  Client &amp; Café Satisfaction
                </span>
              </div>
            </div>

            <div className="mf-reviews-score-pillars">
              <div>
                <CheckCircle2 size={15} aria-hidden="true" />
                <span>Order-verified customer submissions</span>
              </div>
              <div>
                <ShieldCheck size={15} aria-hidden="true" />
                <span>Commercial HoReCa &amp; retail feedback</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Filterable Reviews Grid */}
      <section className="section mf-reviews-grid-section">
        <div className="wrap">
          <div className="mf-reviews-toolbar">
            <h2>Published Feedback</h2>
            <div className="mf-cat-pills" role="tablist" aria-label="Filter reviews by product range">
              {(
                [
                  ["all", "All Ranges"],
                  ["ice-cream", "Ice Cream Powder"],
                  ["mojito", "Mojito Syrup"],
                  ["milkshake", "Milkshake Mix"],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  role="tab"
                  aria-selected={filter === key}
                  className={`mf-cat-pill${filter === key ? " is-active" : ""}`}
                  onClick={() => setFilter(key)}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div
          ref={railRef}
          className="mf-reviews-auto-rail"
          data-custom-animate="true"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          onTouchStart={() => setPaused(true)}
          onTouchEnd={() => {
            window.setTimeout(() => setPaused(false), 1500);
          }}
        >
          {loopReviews.map((rev, idx) => (
            <article key={`${rev.id}-${idx}`} className="mf-home-review-card mf-rail-review-card">
              <div className="mf-home-review-top">
                <div className="mf-home-review-stars" aria-label={`${rev.rating} out of 5 stars`}>
                  {Array.from({ length: 5 }).map((_, sIdx) => (
                    <Star
                      key={sIdx}
                      size={14}
                      fill={sIdx < rev.rating ? "currentColor" : "none"}
                      aria-hidden="true"
                    />
                  ))}
                </div>
                <Quote size={18} className="mf-home-review-quote" aria-hidden="true" />
              </div>

              <span className="mf-home-review-product">{rev.productName}</span>
              <p className="mf-home-review-body">&ldquo;{rev.comment}&rdquo;</p>

              <div className="mf-home-review-author">
                <span className="mf-home-review-avatar" aria-hidden="true">
                  <Building2 size={14} />
                </span>
                <div>
                  <strong>{rev.displayName}</strong>
                  <span>{rev.role || "Verified Milano Order"}</span>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Verified Order Review Submission Studio */}
      <section id="submit-verified-review" className="section mf-reviews-submit-section">
        <div className="wrap mf-reviews-submit-wrap">
          <div className="mf-reviews-submit-intro">
            <span className="mf-corp-eyebrow">Verified Order Portal</span>
            <h2>
              Purchased from Milano?{" "}
              <em className="mf-serif-accent">Share your review.</em>
            </h2>
            <p>
              To keep every customer review authentic, enter the order number and phone number from your Milano order. Approved verified reviews publish immediately to this page.
            </p>
            <ul className="mf-reviews-steps">
              <li>
                <span>01</span>
                <div>
                  <strong>Verify your order</strong>
                  <p>Enter your Milano order code and phone number.</p>
                </div>
              </li>
              <li>
                <span>02</span>
                <div>
                  <strong>Select product &amp; rating</strong>
                  <p>Choose any flavor or pack from your confirmed order.</p>
                </div>
              </li>
              <li>
                <span>03</span>
                <div>
                  <strong>Publish instantly</strong>
                  <p>Your feedback goes live for cafés and home buyers across Ethiopia.</p>
                </div>
              </li>
            </ul>
          </div>

          <div className="mf-reviews-form-card">
            <ProductReviewForm
              onReviewSubmitted={(newReview) => {
                setLiveReviews((prev) => [newReview, ...prev]);
                setFilter("all");
              }}
            />
          </div>
        </div>
      </section>
    </main>
  );
}
