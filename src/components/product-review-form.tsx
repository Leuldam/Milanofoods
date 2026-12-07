"use client";

import { FormEvent, useCallback, useEffect, useRef, useState } from "react";
import { Check, Star, X } from "lucide-react";

type ReviewableProduct = { id: string; name: string };
export type SubmittedReview = {
  id: string;
  productName: string;
  displayName: string;
  rating: number;
  comment: string;
  businessName?: string | null;
  role?: string | null;
  createdAt: string;
};

export function ProductReviewForm({
  orderNumber: initialOrderNumber,
  phone: initialPhone,
}: {
  orderNumber?: string;
  phone?: string;
}) {
  const [products, setProducts] = useState<ReviewableProduct[]>([]);
  const [orderNumber, setOrderNumber] = useState(initialOrderNumber || "");
  const [phone, setPhone] = useState(initialPhone || "");
  const [verifiedOrderNumber, setVerifiedOrderNumber] = useState("");
  const [verifiedPhone, setVerifiedPhone] = useState("");
  const [eligibilityMessage, setEligibilityMessage] = useState("");
  const [eligible, setEligible] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [productId, setProductId] = useState("");
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [role, setRole] = useState("");
  const [formError, setFormError] = useState("");
  const [success, setSuccess] = useState("");
  const [notificationSent, setNotificationSent] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const successDialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = successDialogRef.current;
    if (success && dialog && !dialog.open) dialog.showModal();
  }, [success]);

  const checkEligibility = useCallback(async (order: string, customerPhone: string) => {
    setEligibilityMessage("Checking your order...");
    setEligible(false);
    setProducts([]);
    setVerifying(true);

    try {
      const response = await fetch("/api/reviews/eligibility", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderNumber: order, phone: customerPhone }),
        cache: "no-store",
      });
      const result: {
        canReview?: boolean;
        products?: ReviewableProduct[];
        message?: string;
        error?: string;
      } = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Unable to verify this order.");
      }
      if (!Array.isArray(result.products) || typeof result.canReview !== "boolean") {
        throw new Error("The order verification response was incomplete.");
      }

      setVerifiedOrderNumber(order.trim().toUpperCase());
      setVerifiedPhone(customerPhone);
      setEligible(result.canReview);
      setProducts(result.products);
      setEligibilityMessage(result.message || "");
    } catch (error) {
      console.error(error);
      setEligibilityMessage(
        error instanceof Error ? error.message : "Unable to verify this order.",
      );
    } finally {
      setVerifying(false);
    }
  }, []);

  useEffect(() => {
    if (initialOrderNumber && initialPhone) {
      void checkEligibility(initialOrderNumber, initialPhone);
    }
  }, [checkEligibility, initialOrderNumber, initialPhone]);

  async function submitReview(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError("");
    setSuccess("");
    setSubmitting(true);

    try {
      const response = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId,
          orderNumber: verifiedOrderNumber,
          phone: verifiedPhone,
          rating,
          comment,
          businessName,
          role,
        }),
      });
      const result: {
        message?: string;
        error?: string;
        notificationSent?: boolean;
      } = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Unable to submit your review.");
      }
      if (!result.message) throw new Error("The review response was incomplete.");

      setSuccess(result.message);
      setNotificationSent(result.notificationSent !== false);
      setProducts((current) => current.filter((product) => product.id !== productId));
      setProductId("");
      setRating(5);
      setComment("");
      setBusinessName("");
      setRole("");
    } catch (error) {
      console.error(error);
      setFormError(
        error instanceof Error ? error.message : "Unable to submit your review.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <div className="review-form mf-review-form" aria-labelledby="leave-review-title">
          <div className="review-form-heading">
            <span className="review-form-icon" aria-hidden="true">
              <Star size={19} fill="currentColor" />
            </span>
            <div>
              <span className="review-form-eyebrow">Customer feedback</span>
              <h2 id="leave-review-title">Share your experience</h2>
            </div>
          </div>
          {!eligible || products.length === 0 ? (
            <>
              {eligibilityMessage && (
                <p className="review-status" role="status">{eligibilityMessage}</p>
              )}
              {!initialOrderNumber && (
                <>
                  <p className="review-form-intro">
                    Tell us what you think. Reviews are checked by our team before they are published.
                  </p>
                  <label className="field">
                    <span>Order number</span>
                    <input
                      required
                      autoComplete="off"
                      value={orderNumber}
                      onChange={(event) => setOrderNumber(event.target.value)}
                    />
                  </label>
                  <label className="field">
                    <span>Phone number used for your order</span>
                    <input
                      required
                      autoComplete="tel"
                      inputMode="tel"
                      value={phone}
                      onChange={(event) => setPhone(event.target.value)}
                    />
                  </label>
                  <button
                    className="btn"
                    type="button"
                    disabled={verifying || !orderNumber.trim() || !phone.trim()}
                    onClick={() => void checkEligibility(orderNumber, phone)}
                  >
                    {verifying ? "Checking order..." : "Find my order"}
                  </button>
                </>
              )}
            </>
          ) : (
            <>
              <p className="review-form-intro">
                Your feedback helps other customers choose with confidence. Our team reviews every submission before it appears publicly.
              </p>
              <form onSubmit={submitReview}>
                <label className="field">
                  <span>Product from your order</span>
                  <select
                    required
                    value={productId}
                    onChange={(event) => setProductId(event.target.value)}
                  >
                    <option value="">Choose a product</option>
                    {products.map((product) => (
                      <option key={product.id} value={product.id}>
                        {product.name}
                      </option>
                    ))}
                  </select>
                </label>

                <fieldset className="review-rating">
                  <legend>Your rating</legend>
                  <div>
                    {Array.from({ length: 5 }, (_, index) => {
                      const value = index + 1;
                      return (
                        <button
                          key={value}
                          type="button"
                          aria-label={`${value} star${value === 1 ? "" : "s"}`}
                          aria-pressed={rating === value}
                          onClick={() => setRating(value)}
                        >
                          <Star
                            size={23}
                            fill={value <= rating ? "currentColor" : "none"}
                            aria-hidden="true"
                          />
                        </button>
                      );
                    })}
                  </div>
                </fieldset>

                <fieldset className="review-business-fields">
                  <legend>
                    About your business <span>Optional</span>
                  </legend>
                  <div className="review-business-grid">
                    <label className="field">
                      <span>Café or business name</span>
                      <input
                        autoComplete="organization"
                        maxLength={120}
                        value={businessName}
                        onChange={(event) => setBusinessName(event.target.value)}
                        placeholder="e.g. Buna Café"
                      />
                    </label>
                    <label className="field">
                      <span>Your role</span>
                      <input
                        autoComplete="organization-title"
                        maxLength={80}
                        value={role}
                        onChange={(event) => setRole(event.target.value)}
                        placeholder="e.g. Café owner"
                      />
                    </label>
                  </div>
                </fieldset>

                <label className="field">
                  <span>Your review</span>
                  <textarea
                    required
                    minLength={10}
                    maxLength={1000}
                    rows={5}
                    value={comment}
                    onChange={(event) => setComment(event.target.value)}
                  />
                </label>

                {formError && (
                  <p className="review-status review-error" role="alert">
                    {formError}
                  </p>
                )}
                <button
                  className={`btn${submitting ? " mf-shimmer-button is-loading" : ""}`}
                  type="submit"
                  disabled={submitting}
                  aria-busy={submitting}
                >
                  {submitting ? "Submitting..." : "Submit review"}
                </button>
              </form>
            </>
          )}
      </div>

      <dialog
        ref={successDialogRef}
        className={`review-confirmation-dialog${notificationSent ? "" : " is-warning"}`}
        aria-labelledby="review-confirmation-title"
        aria-describedby="review-confirmation-message"
        onClose={() => setSuccess("")}
        onClick={(event) => {
          if (event.target === event.currentTarget) successDialogRef.current?.close();
        }}
      >
        <div className="review-confirmation-card">
          <button
            type="button"
            className="review-confirmation-close"
            aria-label="Close review confirmation"
            onClick={() => successDialogRef.current?.close()}
          >
            <X size={19} aria-hidden="true" />
          </button>
          <span className="review-confirmation-icon">
            <Check size={30} strokeWidth={2.5} aria-hidden="true" />
          </span>
          <span className="review-confirmation-eyebrow">
            {notificationSent ? "Review received" : "Review saved"}
          </span>
          <h2 id="review-confirmation-title">
            {notificationSent ? "Thank you for your review" : "Your review was saved"}
          </h2>
          <p id="review-confirmation-message">{success}</p>
          <button
            type="button"
            className="review-confirmation-button"
            onClick={() => successDialogRef.current?.close()}
          >
            Done
          </button>
        </div>
      </dialog>
    </>
  );
}
