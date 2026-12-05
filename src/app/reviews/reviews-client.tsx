"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowRight, Building2, CheckCircle2, Quote, ShieldCheck, Star } from "lucide-react";
import { ProductReviewForm, type SubmittedReview } from "@/components/product-review-form";

export type ReviewEntry = SubmittedReview & {
  role?: string;
  categoryTag?: "ice-cream" | "mojito" | "milkshake";
};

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

  const averageRating = liveReviews.length
    ? liveReviews.reduce((total, review) => total + review.rating, 0) / liveReviews.length
    : null;

  const publishedReviews = useMemo<ReviewEntry[]>(
    () => liveReviews.map((rev) => ({
      ...rev,
      role: "Verified Order Customer",
      categoryTag: inferCategoryTag(rev.productName),
    })),
    [liveReviews],
  );

  const filteredReviews = useMemo(() => {
    if (filter === "all") return publishedReviews;
    return publishedReviews.filter((r) => r.categoryTag === filter);
  }, [publishedReviews, filter]);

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

            <span className="mf-corp-eyebrow">Order-verified reviews</span>
            <h1>
              Real reviews from{" "}
              <em className="mf-serif-accent">verified customers.</em>
            </h1>
            <p>
              Browse feedback shared after verified purchases, or verify your order below to share your own experience.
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
              <span className="mf-reviews-score-num">{averageRating?.toFixed(1) ?? "—"}</span>
              <div>
                {averageRating !== null && (
                  <div className="mf-home-review-stars" aria-label={`${averageRating.toFixed(1)} out of 5 stars`}>
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} size={16} fill={i < Math.round(averageRating) ? "currentColor" : "none"} aria-hidden="true" />
                    ))}
                  </div>
                )}
                <span className="mf-reviews-score-caption">
                  {liveReviews.length} verified {liveReviews.length === 1 ? "review" : "reviews"}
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
                <span>Ratings from published customer reviews</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Filterable Reviews Grid */}
      <section className="section mf-reviews-grid-section">
        <div className="wrap">
          <div className="mf-reviews-toolbar">
            <h2>Verified Customer Feedback</h2>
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
          {loopReviews.length > 0 ? (
            loopReviews.map((rev, idx) => (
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
                    <span>{rev.role}</span>
                  </div>
                </div>
              </article>
            ))
          ) : (
            <div className="mf-reviews-empty-state" role="status">
              <h3>{liveReviews.length ? "No reviews in this range yet." : "No verified reviews yet."}</h3>
              <p>
                {liveReviews.length
                  ? "Choose another product range to see published feedback."
                  : "Once a customer reviews a verified order, their feedback will appear here."}
              </p>
            </div>
          )}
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
