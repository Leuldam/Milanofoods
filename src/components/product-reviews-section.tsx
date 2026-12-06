"use client";

import { useEffect, useState } from "react";
import { Star } from "lucide-react";
import type { SubmittedReview } from "@/components/product-review-form";

type Review = SubmittedReview;

export function ProductReviewsSection({
  productId,
  title = "Customer reviews",
}: {
  productId?: string;
  title?: string;
}) {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setError("");
    setLoading(true);

    async function loadReviews() {
      try {
        const query = productId ? `?productId=${encodeURIComponent(productId)}` : "";
        const response = await fetch(`/api/reviews${query}`, { cache: "no-store" });
        if (!response.ok) throw new Error("Unable to load customer reviews.");
        const result: Review[] = await response.json();
        if (active) setReviews(result);
      } catch (loadError) {
        console.error(loadError);
        if (active) setError("Customer reviews are temporarily unavailable.");
      } finally {
        if (active) setLoading(false);
      }
    }

    void loadReviews();
    return () => {
      active = false;
    };
  }, [productId]);

  return (
    <section id="customer-reviews" className="section product-reviews-section" aria-labelledby="product-reviews-title">
      <div className="wrap">
        <div className="section-head">
          <div>
            <span className="eyebrow">From our customers</span>
            <h2 id="product-reviews-title">{title}</h2>
            <p>
              {productId
                ? "Verified customer feedback for this product. Reviews are published after team approval."
                : "Honest feedback from verified Milano customers, shared after team approval."}
            </p>
          </div>
        </div>

        <div className="product-review-list" aria-live="polite">
          {error ? (
            <p className="review-status review-error">{error}</p>
          ) : loading ? (
            <p className="review-status" role="status">Loading approved reviews...</p>
          ) : reviews.length === 0 ? (
            <p className="review-status">
              {productId
                ? "There are no approved reviews for this product yet."
                : "There are no approved customer reviews to display yet."}
            </p>
          ) : (
            reviews.map((review) => (
              <article className="product-review-card" key={review.id}>
                <div className="review-stars" aria-label={`${review.rating} out of 5 stars`}>
                  {Array.from({ length: 5 }, (_, index) => (
                    <Star
                      key={index}
                      size={16}
                      fill={index < review.rating ? "currentColor" : "none"}
                      aria-hidden="true"
                    />
                  ))}
                </div>
                <h3>{review.productName}</h3>
                <p>{review.comment}</p>
                <div className="review-author-block">
                  <span className="review-author">{review.displayName}</span>
                  {(review.role || review.businessName) && (
                    <span className="review-author-detail">
                      {[review.role, review.businessName].filter(Boolean).join(" · ")}
                    </span>
                  )}
                </div>
              </article>
            ))
          )}
        </div>
      </div>
    </section>
  );
}
