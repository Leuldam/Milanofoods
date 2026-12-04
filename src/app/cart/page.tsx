"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Info,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
} from "lucide-react";

import { useStore, getCartLineUnits } from "@/components/store-provider";
import { minimumPackageQuantity } from "@/lib/product-pricing";

export default function CartPage() {
  const {
    cart,
    setQty,
    setPackaging,
    remove,
    productsLoaded,
  } = useStore();

  const [removingId, setRemovingId] = useState<string | null>(null);
  const [pulsingId, setPulsingId] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const hasAnimatedRef = useRef(false);

  const requestedUnitsByProduct = new Map<string, number>();
  for (const item of cart) {
    requestedUnitsByProduct.set(
      item.slug,
      (requestedUnitsByProduct.get(item.slug) || 0) + getCartLineUnits(item),
    );
  }

  const totalUnitsAll = cart.reduce((sum, item) => sum + getCartLineUnits(item), 0);

  const hasUnavailableItems = cart.some(
    (item) =>
      productsLoaded &&
      (item.inStock !== true ||
        item.availableStock === undefined ||
        item.availableStock < (requestedUnitsByProduct.get(item.slug) || getCartLineUnits(item)) ||
        getCartLineUnits(item) < (item.minimumOrderQuantity || 1)),
  );

  const canCheckout = productsLoaded && cart.length > 0 && !hasUnavailableItems;

  useEffect(() => {
    const root = containerRef.current;
    if (!root || cart.length === 0 || hasAnimatedRef.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      hasAnimatedRef.current = true;
      return;
    }

    hasAnimatedRef.current = true;
    const rows = root.querySelectorAll(".mf-cart-row");
    const summary = root.querySelector(".mf-cart-summary");

    const ctx = gsap.context(() => {
      gsap.from(rows, {
        y: 18,
        opacity: 0,
        duration: 0.52,
        stagger: 0.06,
        ease: "power3.out",
        clearProps: "transform,opacity",
      });
      if (summary) {
        gsap.from(summary, {
          y: 20,
          opacity: 0,
          duration: 0.58,
          delay: 0.12,
          ease: "power3.out",
          clearProps: "transform,opacity",
        });
      }
    }, root);

    return () => ctx.revert();
  }, [cart.length]);

  const handleQtyChange = (id: string, nextQty: number) => {
    setQty(id, nextQty);
    setPulsingId(id);
    setTimeout(() => {
      setPulsingId((curr) => (curr === id ? null : curr));
    }, 260);
  };

  const handleRemove = (id: string) => {
    if (removingId) return;
    const row = containerRef.current?.querySelector<HTMLElement>(`[data-cart-id="${CSS.escape(id)}"]`);
    if (!row || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      remove(id);
      return;
    }

    setRemovingId(id);
    gsap.to(row, {
      opacity: 0,
      x: -18,
      height: 0,
      paddingTop: 0,
      paddingBottom: 0,
      marginBottom: 0,
      duration: 0.28,
      ease: "power2.inOut",
      onComplete: () => {
        setRemovingId(null);
        remove(id);
      },
    });
  };

  return (
    <main className="mf-cart-page">
      <div className="wrap" ref={containerRef}>
        <header className="mf-cart-header">
          <div>
            <h1>Shopping Cart</h1>
          </div>
          <Link href="/products" className="mf-cart-back-link">
            <ArrowLeft size={15} /> Continue shopping
          </Link>
        </header>

        {!cart.length ? (
          <div className="mf-cart-empty">
            <div className="mf-cart-empty-icon">
              <ShoppingBag size={28} strokeWidth={1.8} />
            </div>
            <h2>Your cart is empty</h2>
            <p>Explore our syrups, ice cream powders, and milkshakes to start an order.</p>
            <Link href="/products" className="mf-cart-checkout-btn" style={{ maxWidth: 240, marginInline: "auto" }}>
              Explore products <ArrowRight size={16} />
            </Link>
          </div>
        ) : (
          <div className="mf-cart-layout">
            {/* Left: Cart Items Table/List */}
            <div className="mf-cart-list-wrap">
              <div className="mf-cart-table-head">
                <span>Products ({cart.length})</span>
                <span className="mf-cart-col-center">Quantity</span>
                <span className="mf-cart-col-right">Units</span>
                <span />
              </div>

              <div className="mf-cart-rows">
                {cart.map((item) => {
                  const unitsPerPackage = item.unitsPerPackage || 1;
                  const minimumQty = minimumPackageQuantity(item.minimumOrderQuantity || 1, unitsPerPackage);
                  const totalUnits = getCartLineUnits(item);
                  const requestedProductUnits = requestedUnitsByProduct.get(item.slug) || totalUnits;
                  const availableForThisLine = (item.availableStock || 0) - (requestedProductUnits - totalUnits);
                  const maximumPackages = Math.floor(Math.max(0, availableForThisLine) / unitsPerPackage);
                  const unavailable =
                    productsLoaded &&
                    (item.inStock !== true ||
                      item.availableStock === undefined ||
                      item.availableStock < requestedProductUnits ||
                      totalUnits < (item.minimumOrderQuantity || 1));

                  return (
                    <article
                      className="mf-cart-row"
                      key={item.id}
                      data-cart-id={item.id}
                    >
                      <div className="mf-cart-product-cell">
                        <Link href={`/products/${item.slug}`} className="mf-cart-thumb">
                          <Image
                            src={item.image}
                            alt={item.name}
                            width={76}
                            height={76}
                            unoptimized={item.image.startsWith("http")}
                          />
                        </Link>

                        <div className="mf-cart-product-info">
                          <Link href={`/products/${item.slug}`} className="mf-cart-product-title">
                            {item.name}
                          </Link>
                          <div className="mf-cart-pack-row">
                            <label htmlFor={`packaging-${item.id}`} className="mf-cart-pack-label">
                              Pack:
                            </label>
                            <select
                              id={`packaging-${item.id}`}
                              className="mf-cart-pack-select"
                              aria-label={`Packaging for ${item.name}`}
                              value={item.packagingOptionId || ""}
                              onChange={(event) => setPackaging(item.id, event.target.value || null)}
                            >
                              <option value="">Single unit</option>
                              {(item.packagingOptions || []).map((option) => (
                                <option key={option.id} value={option.id}>
                                  {option.label} · {option.unitsPerPackage} units
                                </option>
                              ))}
                            </select>
                          </div>
                          {unavailable && (
                            <p className="mf-cart-warning" role="alert">
                              This item is unavailable in the requested quantity.
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="mf-cart-qty-cell">
                        <div className="mf-cart-stepper">
                          <button
                            type="button"
                            className="mf-stepper-btn is-minus"
                            onClick={() => handleQtyChange(item.id, item.qty - 1)}
                            aria-label="Decrease quantity"
                            disabled={item.qty <= minimumQty}
                          >
                            <Minus size={14} strokeWidth={2.3} />
                          </button>

                          <span className={`mf-stepper-val${pulsingId === item.id ? " is-pulsing" : ""}`}>
                            {item.qty}
                          </span>

                          <button
                            type="button"
                            className="mf-stepper-btn is-plus"
                            onClick={() => handleQtyChange(item.id, item.qty + 1)}
                            aria-label="Increase quantity"
                            disabled={
                              !productsLoaded ||
                              unavailable ||
                              item.availableStock === undefined ||
                              item.qty >= maximumPackages
                            }
                          >
                            <Plus size={14} strokeWidth={2.5} />
                          </button>
                        </div>
                      </div>

                      <div className="mf-cart-units-cell">
                        <strong>{totalUnits}</strong>
                        <span>{totalUnits === 1 ? "unit" : "units"}</span>
                      </div>

                      <div className="mf-cart-remove-cell">
                        <button
                          type="button"
                          className="mf-cart-trash-btn"
                          onClick={() => handleRemove(item.id)}
                          aria-label={`Remove ${item.name}`}
                          disabled={removingId === item.id}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>

            <div className="mf-cart-summary-column">
              <aside className="mf-cart-summary">
                <h2>Order summary</h2>

                <div className="mf-cart-summary-rows">
                  <div className="mf-cart-summary-row">
                    <span>Products</span>
                    <strong>{cart.length} {cart.length === 1 ? "item" : "items"}</strong>
                  </div>
                  <div className="mf-cart-summary-row">
                    <span>Total units</span>
                    <strong>{totalUnitsAll} {totalUnitsAll === 1 ? "unit" : "units"}</strong>
                  </div>
                  <div className="mf-cart-summary-row">
                    <span>Availability</span>
                    <span className="mf-cart-status-ok">
                      <CheckCircle2 size={14} /> Ready to order
                    </span>
                  </div>
                </div>

                <div className="mf-cart-summary-divider" />

                <div className="mf-cart-summary-note">
                  <Info size={17} aria-hidden="true" />
                  <p>
                    Our team will contact you shortly after checkout to confirm delivery and final arrangements.
                  </p>
                </div>

                {hasUnavailableItems && (
                  <p className="mf-cart-warning" role="alert" style={{ marginBottom: 14 }}>
                    Please remove unavailable products or adjust quantities before checkout.
                  </p>
                )}
              </aside>

              <Link
                href={canCheckout ? "/checkout" : "#"}
                aria-disabled={!canCheckout}
                onClick={(event) => {
                  if (!canCheckout) event.preventDefault();
                }}
                aria-busy={!productsLoaded}
                className={`mf-cart-checkout-btn${!productsLoaded ? " mf-shimmer-button is-loading" : ""}${!canCheckout ? " is-disabled" : ""}`}
              >
                {productsLoaded ? "Checkout" : "Loading..."}
                <ArrowRight size={16} />
              </Link>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
