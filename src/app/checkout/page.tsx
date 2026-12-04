"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { gsap } from "gsap";
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Phone,
  ShoppingBag,
  User,
} from "lucide-react";

import { useStore, getCartLineUnits } from "@/components/store-provider";
import { formatTotalMeasure } from "@/lib/product-pricing";

type CurrentProduct = {
  id: string;
  slug: string;
  minimumOrderQuantity: number;
  packagingOptions: { id: string; label: string; unitsPerPackage: number }[];
  availableStock: number;
  inStock: boolean;
};

export default function CheckoutPage() {
  const { cart, clear, productsLoaded } = useStore();
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = containerRef.current;
    if (!root || !cart.length) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      gsap.from(".mf-checkout-anim", {
        y: 18,
        opacity: 0,
        duration: 0.54,
        stagger: 0.08,
        ease: "power3.out",
        clearProps: "transform,opacity",
      });
    }, root);

    return () => ctx.revert();
  }, [cart.length]);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    setError("");

    if (!productsLoaded) {
      setError("Please wait while products load.");
      return;
    }

    if (!cart.length) {
      setError("Your cart is empty.");
      return;
    }

    setBusy(true);

    try {
      const productsResponse = await fetch("/api/products", { cache: "no-store" });
      if (!productsResponse.ok) {
        throw new Error("Unable to verify products.");
      }

      const currentProducts: CurrentProduct[] = await productsResponse.json();
      for (const item of cart) {
        const current = currentProducts.find((product) => product.slug === item.slug);
        if (!current) {
          throw new Error(`${item.name} is no longer available. Please remove it from your cart.`);
        }
        const selectedPackaging = item.packagingOptionId
          ? current.packagingOptions.find((option) => option.id === item.packagingOptionId)
          : null;
        if (item.packagingOptionId && !selectedPackaging) {
          throw new Error(`The selected pack size for ${item.name} is no longer available.`);
        }
      }

      const fd = new FormData(form);
      const customer = {
        name: String(fd.get("name") || "").trim(),
        phone: String(fd.get("phone") || "").trim(),
        company: String(fd.get("company") || "").trim(),
      };

      const data = {
        customer,
        fulfillment: { method: "delivery" },
        items: cart.map((item) => ({
          id: item.slug,
          qty: item.qty,
          packagingOptionId: item.packagingOptionId || null,
        })),
      };

      const orderForm = new FormData();
      orderForm.set("order", JSON.stringify(data));

      const response = await fetch("/api/orders", {
        method: "POST",
        body: orderForm,
      });

      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.error || "Unable to submit order.");
      }

      sessionStorage.setItem(
        "milano-last-order",
        JSON.stringify({
          orderNumber: result.orderNumber,
          createdAt: result.createdAt,
          cart: cart.map((item) => ({ ...item, price: 0 })),
          customer,
        }),
      );

      clear();
      router.push(`/order-confirmation?order=${encodeURIComponent(result.orderNumber)}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  const totalUnitsAll = cart.reduce((sum, item) => sum + getCartLineUnits(item), 0);

  if (!cart.length) {
    return (
      <main className="mf-checkout-page">
        <div className="wrap">
          <div className="mf-cart-empty">
            <div className="mf-cart-empty-icon">
              <ShoppingBag size={28} strokeWidth={1.8} />
            </div>
            <h2>Your cart is empty</h2>
            <p>Add products before checking out.</p>
            <Link href="/products" className="mf-cart-checkout-btn" style={{ maxWidth: 240, marginInline: "auto" }}>
              Explore products <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="mf-checkout-page">
      <div className="wrap" ref={containerRef}>
        <header className="mf-cart-header mf-checkout-anim">
          <div>
            <h1>Complete your order</h1>
            <p>Enter your contact details and our team will call you shortly to arrange delivery.</p>
          </div>
          <Link href="/cart" className="mf-cart-back-link">
            <ArrowLeft size={15} /> Back to cart
          </Link>
        </header>

        <div className="mf-checkout-layout">
          <form className="mf-checkout-card mf-checkout-anim" onSubmit={submit}>
            <div className="mf-checkout-card-head">
              <span className="mf-checkout-step">Quick Order</span>
              <h2>Contact information</h2>
              <p>Just three quick details so we can reach you.</p>
            </div>

            <div className="mf-checkout-fields">
              <div className="mf-checkout-field">
                <label htmlFor="name">
                  Full name <span className="req">*</span>
                </label>
                <div className="mf-checkout-input-wrap">
                  <User size={16} className="mf-checkout-input-icon" aria-hidden="true" />
                  <input
                    id="name"
                    name="name"
                    required
                    autoComplete="name"
                    placeholder="Enter your full name"
                  />
                </div>
              </div>

              <div className="mf-checkout-field">
                <label htmlFor="phone">
                  Phone number <span className="req">*</span>
                </label>
                <div className="mf-checkout-input-wrap">
                  <Phone size={16} className="mf-checkout-input-icon" aria-hidden="true" />
                  <input
                    id="phone"
                    name="phone"
                    required
                    type="tel"
                    autoComplete="tel"
                    placeholder="+251 9..."
                  />
                </div>
              </div>

              <div className="mf-checkout-field">
                <label htmlFor="company">
                  Café / restaurant / business name <span className="opt">(optional)</span>
                </label>
                <div className="mf-checkout-input-wrap">
                  <Building2 size={16} className="mf-checkout-input-icon" aria-hidden="true" />
                  <input
                    id="company"
                    name="company"
                    autoComplete="organization"
                    placeholder="Your café, restaurant, or business"
                  />
                </div>
              </div>
            </div>

            {error && (
              <div className="mf-checkout-error" role="alert">
                {error}
              </div>
            )}

            <button
              type="submit"
              className={`mf-cart-checkout-btn${busy || !productsLoaded ? " mf-shimmer-button is-loading" : ""}`}
              disabled={busy || !productsLoaded}
              aria-busy={busy || !productsLoaded}
              style={{ marginTop: 22, height: 48 }}
            >
              {busy ? "Submitting order..." : !productsLoaded ? "Loading products..." : "Submit Order"}
              {!busy && productsLoaded && <ArrowRight size={16} />}
            </button>
            {busy && (
              <div className="mf-checkout-submit-status" role="status" aria-live="polite">
                <span className="mf-checkout-submit-progress mf-shimmer" aria-hidden="true" />
                <span>Sending your order securely…</span>
              </div>
            )}
          </form>

          {/* Right: Order Summary */}
          <aside className="mf-cart-summary mf-checkout-anim">
            <h2>Order summary ({cart.length})</h2>

            <div className="mf-checkout-items">
              {cart.map((item) => {
                const totalUnits = getCartLineUnits(item);
                const measure = formatTotalMeasure(item.size, totalUnits);
                return (
                  <div className="mf-checkout-item" key={item.id}>
                    <div className="mf-checkout-item-thumb">
                      <Image
                        src={item.image}
                        alt={item.name}
                        width={48}
                        height={48}
                        unoptimized={item.image.startsWith("http")}
                      />
                    </div>
                    <div className="mf-checkout-item-info">
                      <strong>{item.name}</strong>
                      <span>
                        {item.qty} × {item.packagingLabel || "Single unit"} ({totalUnits} units{measure ? ` · ${measure}` : ""})
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mf-cart-summary-divider" />

            <div className="mf-cart-summary-rows">
              <div className="mf-cart-summary-row">
                <span>Total units</span>
                <strong>{totalUnitsAll} units</strong>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}
