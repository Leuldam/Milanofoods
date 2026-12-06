"use client";

import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Check,
  Copy,
  Download,
  MessageCircle,
  PackageCheck,
  ShoppingBag,
} from "lucide-react";
import { gsap } from "gsap";
import { useEffect, useRef, useState } from "react";
import { type CartLine } from "@/components/store-provider";
import { ProductReviewForm } from "@/components/product-review-form";
import "./order-confirmation.css";

type SavedOrder = {
  orderNumber: string;
  createdAt?: string;
  cart: CartLine[];
  customer?: {
    name?: string;
    phone?: string;
    email?: string;
    company?: string;
  };
};

function isSavedOrder(value: unknown): value is SavedOrder {
  if (typeof value !== "object" || value === null) return false;
  const order = value as Record<string, unknown>;
  return (
    typeof order.orderNumber === "string" &&
    Array.isArray(order.cart)
  );
}

function formatReceiptDate(value?: string) {
  const date = value ? new Date(value) : new Date();
  if (!Number.isFinite(date.getTime())) return "Date unavailable";
  return new Intl.DateTimeFormat("en-ET", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "Africa/Addis_Ababa",
  }).format(date);
}

function getReceiptItemSubtitle(item: CartLine) {
  const productName = item.name.toLowerCase();
  const descriptors = [item.flavor, item.variantType, item.size].filter(
    (descriptor): descriptor is string =>
      typeof descriptor === "string" &&
      descriptor.trim().length > 0 &&
      !productName.includes(descriptor.toLowerCase()),
  );
  descriptors.push(`${item.qty} × ${item.packagingLabel || "Single unit"}`);
  return descriptors.join(" · ");
}

export function OrderConfirmationContent() {
  const params = useSearchParams();
  const [order, setOrder] = useState<SavedOrder | null>(null);
  const [copied, setCopied] = useState(false);
  const pageRef = useRef<HTMLElement>(null);

  useEffect(() => {
    try {
      const savedOrder = sessionStorage.getItem("milano-last-order");
      if (!savedOrder) return;
      const parsedOrder: unknown = JSON.parse(savedOrder);
      if (isSavedOrder(parsedOrder)) {
        setOrder(parsedOrder);
      }
    } catch (error) {
      console.error("Could not load the saved order confirmation.", error);
    }
  }, []);

  useEffect(() => {
    const root = pageRef.current;
    if (!root) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });

      tl.from(".mf-oc-check-ring", {
        strokeDashoffset: 160,
        duration: 0.7,
        ease: "power2.out",
      })
        .from(
          ".mf-oc-check-mark",
          {
            strokeDashoffset: 48,
            duration: 0.4,
            ease: "power2.out",
          },
          "-=0.32",
        )
        .from(
          ".mf-oc-hero-anim",
          {
            y: 16,
            opacity: 0,
            duration: 0.5,
            stagger: 0.06,
            clearProps: "transform,opacity",
          },
          "-=0.35",
        )
        .from(
          ".mf-receipt-card",
          {
            y: 26,
            opacity: 0,
            scale: 0.985,
            duration: 0.65,
            clearProps: "transform,opacity",
          },
          "-=0.25",
        )
        .from(
          ".mf-receipt-item-row",
          {
            y: 10,
            opacity: 0,
            duration: 0.36,
            stagger: 0.05,
            clearProps: "transform,opacity",
          },
          "-=0.3",
        )
        .from(
          ".mf-oc-actions",
          {
            y: 14,
            opacity: 0,
            duration: 0.45,
            clearProps: "transform,opacity",
          },
          "-=0.2",
        );
    }, root);

    return () => ctx.revert();
  }, [order]);

  const rawOrderNumber = params.get("order") || order?.orderNumber || "";
  const receiptOrder =
    order?.orderNumber === rawOrderNumber ||
    (order?.orderNumber && rawOrderNumber && order.orderNumber.startsWith(rawOrderNumber))
      ? order
      : null;

  const displayOrderNumber = rawOrderNumber
    .replace(/^ORDER\s*#?/i, "")
    .replace(/[^A-Za-z0-9]/g, "")
    .slice(0, 6)
    .toUpperCase();

  const totalUnits = receiptOrder
    ? receiptOrder.cart.reduce((sum, item) => sum + item.qty * (item.unitsPerPackage || 1), 0)
    : 0;
  const canDownloadReceipt = Boolean(receiptOrder);

  const copyOrderCode = () => {
    if (!displayOrderNumber) return;
    navigator.clipboard?.writeText(displayOrderNumber);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const downloadReceipt = () => {
    const previousTitle = document.title;
    document.title = `Milano-Order-Receipt-${displayOrderNumber || "Order"}`;
    window.addEventListener(
      "afterprint",
      () => {
        document.title = previousTitle;
      },
      { once: true },
    );
    window.print();
  };

  return (
    <main className="mf-oc-page" ref={pageRef}>
      <section className="wrap mf-oc-wrap">
        {/* Animated Success Hero */}
        <div className="mf-oc-hero">
          <div className="mf-oc-badge-ring" aria-hidden="true">
            <svg viewBox="0 0 60 60" className="mf-oc-check-svg">
              <circle
                className="mf-oc-check-track"
                cx="30"
                cy="30"
                r="25"
                fill="none"
                strokeWidth="2.5"
              />
              <circle
                className="mf-oc-check-ring"
                cx="30"
                cy="30"
                r="25"
                fill="none"
                strokeWidth="2.5"
                strokeDasharray="160"
                strokeDashoffset="0"
              />
              <path
                className="mf-oc-check-mark"
                d="M19 31.5 L26.5 39 L41.5 22.5"
                fill="none"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeDasharray="48"
                strokeDashoffset="0"
              />
            </svg>
          </div>

          <span className="mf-oc-kicker mf-oc-hero-anim">
            Order Received
          </span>
          <h1 className="mf-oc-hero-anim">Thank you. Your order is with Milano.</h1>

          {displayOrderNumber && (
            <button
              type="button"
              className="mf-oc-order-pill mf-oc-hero-anim"
              onClick={copyOrderCode}
              title="Copy order number"
            >
              <span>Order #{displayOrderNumber}</span>
              {copied ? <Check size={14} /> : <Copy size={14} />}
              <small>{copied ? "Copied" : "Copy"}</small>
            </button>
          )}
        </div>

        {/* High-End Animated Digital Receipt */}
        {receiptOrder ? (
          <article className="mf-receipt-card" aria-label="Milano Foods order receipt">
            <div className="mf-receipt-accent-bar" />

            <header className="mf-receipt-head">
              <div className="mf-invoice-brand">
                <Image
                  src="/images/milanologo.png"
                  alt="Milano Food Processing"
                  width={132}
                  height={42}
                  className="mf-invoice-logo"
                />
                <div className="mf-invoice-company-details">
                  <strong>Milano Food Processing</strong>
                  <span>Addis Ababa, Ethiopia</span>
                  <span>+251 980 637 293 · +251 933 330 065</span>
                  <span>milanofoodprocessing@gmail.com</span>
                </div>
              </div>
              <div className="mf-invoice-title-block">
                <span className="mf-receipt-eyebrow">MILANO FOODS · ETHIOPIA</span>
                <h2>Order Receipt</h2>
              </div>
            </header>

            <div className="mf-receipt-meta-grid">
              <div className="mf-receipt-meta-cell">
                <span>Order Reference</span>
                <strong>#{displayOrderNumber || receiptOrder.orderNumber.slice(0, 6).toUpperCase()}</strong>
              </div>
              <div className="mf-receipt-meta-cell">
                <span>Order Date</span>
                <strong>{formatReceiptDate(receiptOrder.createdAt)}</strong>
              </div>
              <div className="mf-receipt-meta-cell">
                <span>Total Units</span>
                <strong>{totalUnits} {totalUnits === 1 ? "unit" : "units"}</strong>
              </div>
            </div>

            <div className="mf-receipt-parties">
              <div className="mf-receipt-party">
                <h3>Customer</h3>
                {receiptOrder.customer?.name && <strong>{receiptOrder.customer.name}</strong>}
                {receiptOrder.customer?.company && <span>{receiptOrder.customer.company}</span>}
                {receiptOrder.customer?.phone && <span>{receiptOrder.customer.phone}</span>}
              </div>
            </div>

            <div className="mf-receipt-items-wrap">
              <div className="mf-receipt-items-head">
                <span>Item</span>
                <span>Qty</span>
              </div>
              <div className="mf-receipt-items-body">
                {receiptOrder.cart.map((item, index) => {
                  const lineUnits = item.qty * (item.unitsPerPackage || 1);

                  return (
                    <div className="mf-receipt-item-row" key={`${item.id}-${index}`}>
                      <div className="mf-receipt-item-info">
                        <strong>{item.name}</strong>
                        <small>{getReceiptItemSubtitle(item)}</small>
                      </div>
                      <div className="mf-receipt-item-qty">
                        <strong>{item.qty} × {item.unitsPerPackage || 1}</strong>
                        <small>{lineUnits} units</small>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <footer className="mf-receipt-foot">
              <div>
                <strong>MILANO FOODS</strong>
                <span>Thank you for choosing Milano Food Processing.</span>
              </div>
              <div className="mf-receipt-thanks">
                <PackageCheck size={17} />
                <span>Locally made in Ethiopia</span>
              </div>
            </footer>
          </article>
        ) : (
          <div className="mf-cart-empty" style={{ maxWidth: 520, margin: "0 auto" }}>
            <h2>Order summary unavailable</h2>
            <p>This browser session does not have the saved order details. Keep your order number if you need assistance.</p>
          </div>
        )}

        {/* Action Buttons */}
        <div className="mf-oc-actions confirmation-nonprint">
          {canDownloadReceipt && (
            <button
              type="button"
              className="mf-oc-btn-primary"
              onClick={downloadReceipt}
              aria-label="Download the order receipt as a PDF"
            >
              <Download size={16} />
              <span className="mf-oc-action-label-full">Download receipt PDF</span>
              <span className="mf-oc-action-label-short" aria-hidden="true">Download</span>
            </button>
          )}
          <Link href="/products" className="mf-oc-btn-outline" aria-label="Continue shopping">
            <ShoppingBag size={15} />
            <span className="mf-oc-action-label-full">Continue shopping</span>
            <span className="mf-oc-action-label-short" aria-hidden="true">Shop</span>
          </Link>
          <Link href="/contact" className="mf-oc-btn-outline" aria-label="Contact Milano">
            <MessageCircle size={15} />
            <span className="mf-oc-action-label-full">Contact Milano</span>
            <span className="mf-oc-action-label-short" aria-hidden="true">Contact</span>
          </Link>
        </div>

        {receiptOrder?.customer?.phone && (
          <div className="confirmation-nonprint" style={{ marginTop: 32 }}>
            <ProductReviewForm
              orderNumber={receiptOrder.orderNumber}
              phone={receiptOrder.customer.phone}
            />
          </div>
        )}
      </section>
    </main>
  );
}
