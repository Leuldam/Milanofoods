"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Award,
  Check,
  Coffee,
  CupSoda,
  Droplets,
  IceCreamCone,
  Leaf,
  Milk,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
} from "lucide-react";
import {
  CategorySection,
  CategoryShowcases,
  HomePartnerLogoMarquee,
  HomePartnersShowcase,
  MilanoCorporatePillars,
} from "@/components/sections";
import type { StoreProduct } from "@/components/product-card";
import { useStore } from "@/components/store-provider";
import { getPreferredProductVariant } from "@/lib/product-variants";
import { getFrontCategoryRank } from "@/lib/category-helpers";

type HeroFeature = {
  tone: "dark" | "mid" | "soft";
  kind: "scoop" | "leaf" | "award" | "droplet" | "soda" | "shield" | "milk" | "coffee";
  title: string;
  description: string;
};

type HeroShowcaseItem = {
  id: string;
  categorySlug: string;
  mobileLabel: string;
  cardTitle: string;
  sizeTag: string;
  headlineTop: string;
  headlineAccent: string;
  description: string;
  badgeTop: string;
  badgeBottom: string;
  href: string;
  image: string;
  alt: string;
  tiltDeg: number;
  features: [HeroFeature, HeroFeature, HeroFeature];
};

const AUTO_ROTATE_MS = 4800;

const HERO_ITEMS = ([
  {
    id: "ice-cream-powders",
    categorySlug: "ice-cream-powders",
    mobileLabel: "Ice Cream",
    cardTitle: "ICE CREAM POWDER",
    sizeTag: "1 KG",
    headlineTop: "COMMERCIAL & HOME",
    headlineAccent: "Ice Cream Powder",
    description:
      "Precision-milled soft-serve and hard-scoop ice cream formulations crafted in Addis Ababa for consistent overrun, clean melt, and rich flavor.",
    badgeTop: "HARD & SOFT SERVE",
    badgeBottom: "Fasting & Dairy",
    href: "/categories/ice-cream-powders",
    image: "/icecream/icecreamain.png",
    alt: "Milano Ice Cream Powder 1 kg pack",
    tiltDeg: -6,
    features: [
      {
        tone: "dark",
        kind: "scoop",
        title: "DUAL MACHINE FORMAT",
        description: "Engineered for commercial soft-serve dispensers and artisan batch freezers.",
      },
      {
        tone: "mid",
        kind: "leaf",
        title: "FASTING & DAIRY OPTIONS",
        description: "Fruit-based fasting recipes alongside classic vanilla and chocolate cream.",
      },
      {
        tone: "soft",
        kind: "award",
        title: "HIGH-YIELD 1 KG PACK",
        description: "Dissolves cleanly in chilled water or milk for dependable daily service.",
      },
    ],
  },
  {
    id: "mojito-syrups",
    categorySlug: "mojito-syrups",
    mobileLabel: "Mojito Syrup",
    cardTitle: "MOJITO SYRUP",
    sizeTag: "750 ML",
    headlineTop: "CRISP BOTANICAL",
    headlineAccent: "Mojito Syrups",
    description:
      "Concentrated fruit and mint beverage syrups bottled for specialty coffee bars, hotel lounges, restaurants, and refreshing home mocktails.",
    badgeTop: "750 ML BAR SERIES",
    badgeBottom: "10+ Signature Flavors",
    href: "/categories/mojito-syrups",
    image: "/mojitosyrup/apple.png",
    alt: "Milano Apple Mojito Syrup bottle and apple drink",
    tiltDeg: -4.5,
    features: [
      {
        tone: "dark",
        kind: "droplet",
        title: "VIBRANT AROMA PROFILE",
        description: "Mint, strawberry, mango, tropical blue, passionfruit, and citrus varieties.",
      },
      {
        tone: "mid",
        kind: "soda",
        title: "BARISTA & BAR READY",
        description: "Balanced density for layered iced sodas, lemonades, and signature coolers.",
      },
      {
        tone: "soft",
        kind: "shield",
        title: "CONSISTENT POUR",
        description: "Uniform sweetness and clarity from the first glass to the final serving.",
      },
    ],
  },
  {
    id: "milkshake-powders",
    categorySlug: "milkshake-powders",
    mobileLabel: "Milkshake",
    cardTitle: "MILKSHAKE MIX",
    sizeTag: "1 & 5 KG",
    headlineTop: "VELVETY CAFÉ",
    headlineAccent: "Milkshake Mixes",
    description:
      "Full-bodied powder and liquid milkshake bases formulated to blend thick, creamy café shakes in under thirty seconds.",
    badgeTop: "POWDER & LIQUID",
    badgeBottom: "Café Grade Texture",
    href: "/categories/milkshake-powders",
    image: "/images/milanomilk.png",
    alt: "Milano Milkshake Powder 5 kg tub",
    tiltDeg: -5.5,
    features: [
      {
        tone: "dark",
        kind: "milk",
        title: "TWO SERVICE FORMATS",
        description: "Available in 1 kg retail pouches and 5 kg commercial food-service tubs.",
      },
      {
        tone: "mid",
        kind: "leaf",
        title: "FOUR CLASSIC FLAVORS",
        description: "Strawberry, chocolate, vanilla bean, and ripe tropical mango.",
      },
      {
        tone: "soft",
        kind: "award",
        title: "RAPID 30-SECOND BLEND",
        description: "Holds stable foam and smooth body with cold milk and crushed ice.",
      },
    ],
  },
  {
    id: "coffee-syrups",
    categorySlug: "coffee-syrups",
    mobileLabel: "Coffee Syrup",
    cardTitle: "COFFEE SYRUP",
    sizeTag: "COFFEE",
    headlineTop: "CAFÉ-STYLE",
    headlineAccent: "Coffee Syrup",
    description:
      "Milano Coffee Syrups bring a flavor-forward touch to coffee creations, café menus, and at-home drinks.",
    badgeTop: "COFFEE SYRUP LINE",
    badgeBottom: "Café & Home",
    href: "/categories/coffee-syrups",
    image: "/coffeesyrup/caramel.png",
    alt: "Milano Caramel Coffee Syrup",
    tiltDeg: -4,
    features: [
      {
        tone: "dark",
        kind: "coffee",
        title: "COFFEE SYRUP RANGE",
        description: "Explore Milano Coffee Syrups for coffee drinks and café menus.",
      },
      {
        tone: "mid",
        kind: "soda",
        title: "CAFÉ & HOME READY",
        description: "Add a coffee syrup twist to your drink creations.",
      },
      {
        tone: "soft",
        kind: "award",
        title: "DISCOVER THE RANGE",
        description: "Browse the Coffee Syrups category for current product availability.",
      },
    ],
  },
 ] satisfies HeroShowcaseItem[]).sort(
  (first, second) =>
    getFrontCategoryRank(first.categorySlug) -
    getFrontCategoryRank(second.categorySlug),
);

function FeatureGlyph({ kind }: { kind: HeroFeature["kind"] }) {
  switch (kind) {
    case "scoop":
      return <IceCreamCone size={19} strokeWidth={2} />;
    case "coffee":
      return <Coffee size={19} strokeWidth={2} />;
    case "droplet":
      return <Droplets size={19} strokeWidth={2} />;
    case "soda":
      return <CupSoda size={19} strokeWidth={2} />;
    case "shield":
      return <ShieldCheck size={19} strokeWidth={2} />;
    case "milk":
      return <Milk size={19} strokeWidth={2} />;
    case "award":
      return <Award size={19} strokeWidth={2} />;
    default:
      return <Leaf size={19} strokeWidth={2} />;
  }
}

const heroCss = `
.mf-lux-hero {
  --lux-green: #0e4429;
  --lux-green-deep: #072817;
  --lux-emerald: #18683f;
  --lux-leaf: #3ca365;
  --lux-sage-bg: #f4f9f6;
  --lux-sage-tint: #e8f2ec;
  --lux-ink: #091c11;
  --lux-muted: #4e6357;
  position: relative;
  min-height: 100svh;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  background:
    radial-gradient(circle at 52% 36%, #ffffff 0%, #f9fcfa 42%, var(--lux-sage-bg) 78%, var(--lux-sage-tint) 100%);
  color: var(--lux-ink);
  padding-top: clamp(82px, 9vh, 104px);
  padding-bottom: 0;
  isolation: isolate;
}

.mf-lux-hero::before {
  content: "";
  position: absolute;
  inset: 0;
  background-image:
    linear-gradient(to right, rgba(14, 68, 41, 0.03) 1px, transparent 1px),
    linear-gradient(to bottom, rgba(14, 68, 41, 0.03) 1px, transparent 1px);
  background-size: 64px 64px;
  mask-image: radial-gradient(circle at 50% 42%, black 15%, transparent 78%);
  pointer-events: none;
  z-index: 0;
}

.mf-lux-hero *,
.mf-lux-hero *::before,
.mf-lux-hero *::after {
  box-sizing: border-box;
}

.mf-lux-wrap {
  position: relative;
  z-index: 2;
  flex: 1;
  width: min(1700px, calc(100% - var(--page-inline-gutter)));
  margin-inline: auto;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: clamp(16px, 2.2vh, 30px);
}

/* 3-Column Stage */
.mf-lux-stage {
  flex: 1;
  display: grid;
  grid-template-columns: minmax(300px, 1.12fr) minmax(300px, 1.12fr) minmax(255px, 0.88fr);
  align-items: center;
  align-content: center;
  gap: clamp(20px, 2.8vw, 48px);
  padding-block: clamp(6px, 1.5vh, 20px);
}

/* Left Column */
.mf-lux-copy {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 16px;
  z-index: 3;
}


.mf-lux-headline {
  margin: 0;
  font-family: var(--font-display);
  font-weight: 800;
  font-size: clamp(2.25rem, 3.5vw, 3.55rem);
  line-height: 1.02;
  letter-spacing: -0.035em;
  color: var(--lux-ink);
  animation: mf-lux-fade-up 480ms cubic-bezier(0.22, 1, 0.36, 1) 35ms both;
}

.mf-lux-headline-top {
  display: block;
  text-transform: uppercase;
}

.mf-lux-headline-accent {
  display: block;
  font-family: var(--font-display);
  font-style: normal;
  font-weight: 800;
  font-size: clamp(2.65rem, 4.15vw, 4.15rem);
  letter-spacing: -0.015em;
  color: var(--lux-green);
  line-height: 0.98;
  margin-top: 2px;
}

.mf-lux-desc {
  margin: 0;
  max-width: 40ch;
  font-size: clamp(0.92rem, 1vw, 0.99rem);
  line-height: 1.66;
  color: var(--lux-muted);
  animation: mf-lux-fade-up 540ms cubic-bezier(0.22, 1, 0.36, 1) 70ms both;
}

/* CTA + Stepper */
.mf-lux-cta-row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 16px;
  margin-top: 6px;
  animation: mf-lux-fade-up 600ms cubic-bezier(0.22, 1, 0.36, 1) 105ms both;
}

.mf-lux-cart-btn {
  display: inline-flex;
  align-items: center;
  gap: 13px;
  height: 54px;
  padding: 6px 26px 6px 7px;
  border: 0;
  border-radius: 999px;
  background: var(--lux-green);
  color: #ffffff;
  font-family: var(--font-display);
  font-size: 0.83rem;
  font-weight: 800;
  letter-spacing: 0.07em;
  text-transform: uppercase;
  box-shadow: 0 16px 32px rgba(14, 68, 41, 0.22);
  transition: transform 0.22s ease, background-color 0.22s ease, box-shadow 0.22s ease;
}

.mf-lux-cart-btn:hover {
  background: var(--lux-green-deep);
  transform: translateY(-2px);
  box-shadow: 0 20px 36px rgba(7, 40, 23, 0.28);
}

.mf-lux-cart-btn.is-added {
  background: var(--lux-emerald);
}

.mf-lux-cart-icon {
  display: grid;
  place-items: center;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: #ffffff;
  color: var(--lux-green);
  flex-shrink: 0;
}

.mf-lux-stepper {
  display: inline-flex;
  align-items: center;
  gap: 9px;
}

.mf-lux-step-btn {
  display: grid;
  place-items: center;
  width: 36px;
  height: 36px;
  border-radius: 50%;
  border: 1px solid rgba(14, 68, 41, 0.14);
  background: #ffffff;
  color: var(--lux-ink);
  box-shadow: 0 6px 14px rgba(14, 68, 41, 0.06);
  transition: transform 0.18s ease, border-color 0.18s ease, background-color 0.18s ease;
}

.mf-lux-step-btn:hover:not(:disabled) {
  border-color: var(--lux-green);
  background: var(--lux-sage-bg);
  transform: scale(1.06);
}

.mf-lux-step-btn:disabled {
  opacity: 0.4;
  cursor: default;
}

.mf-lux-qty-pill {
  display: grid;
  place-items: center;
  min-width: 42px;
  height: 42px;
  padding-inline: 8px;
  border-radius: 50%;
  background: #ffffff;
  border: 2px solid var(--lux-green);
  box-shadow:
    0 0 0 4px rgba(14, 68, 41, 0.1),
    0 8px 18px rgba(14, 68, 41, 0.08);
  font-family: var(--font-display);
  font-weight: 800;
  font-size: 0.92rem;
  color: var(--lux-green);
}

/* Center Stage Product + Luxury Architectural Badges */
.mf-lux-visual {
  position: relative;
  display: grid;
  place-items: center;
  min-height: clamp(320px, 44vh, 460px);
  z-index: 2;
  user-select: none;
}

.mf-lux-halo {
  position: absolute;
  width: min(82%, 350px);
  aspect-ratio: 1;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(60, 163, 101, 0.16) 0%, rgba(14, 68, 41, 0.05) 55%, transparent 74%);
  border: 1px solid rgba(14, 68, 41, 0.08);
  pointer-events: none;
}

.mf-lux-halo::after {
  content: "";
  position: absolute;
  inset: -18px;
  border-radius: 50%;
  border: 1px dashed rgba(14, 68, 41, 0.12);
}

.mf-lux-pack-stage {
  position: relative;
  width: min(100%, 415px);
  height: clamp(320px, 45vh, 460px);
  transform: rotate(var(--pack-tilt, -6deg));
  transition: transform 560ms cubic-bezier(0.22, 1, 0.36, 1);
  animation: mf-lux-pack-in 580ms cubic-bezier(0.22, 1, 0.36, 1) both;
}

.mf-lux-visual:hover .mf-lux-pack-stage {
  transform: rotate(calc(var(--pack-tilt, -6deg) + 2deg)) translateY(-6px) scale(1.025);
}

.mf-lux-pack-float {
  position: absolute;
  inset: 0;
  animation: mf-lux-idle 5.4s ease-in-out infinite;
}

.mf-lux-pack-img {
  object-fit: contain;
  filter:
    drop-shadow(0 28px 36px rgba(7, 40, 23, 0.22))
    drop-shadow(0 8px 14px rgba(7, 40, 23, 0.1));
}

/* Luxury White & Green Overlapping Badges */
.mf-lux-badges {
  position: absolute;
  left: -2%;
  bottom: 13%;
  z-index: 4;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  pointer-events: none;
  animation: mf-lux-badge-in 580ms cubic-bezier(0.22, 1, 0.36, 1) 85ms both;
}

.mf-lux-badge-white {
  padding: 8px 18px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.96);
  border: 1.5px solid var(--lux-green);
  box-shadow: 0 12px 24px rgba(7, 40, 23, 0.14);
  transform: rotate(-3deg);
  font-size: 0.72rem;
  font-weight: 800;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--lux-green);
  white-space: nowrap;
}

.mf-lux-badge-green {
  margin-top: -6px;
  margin-left: 28px;
  padding: 8px 20px;
  border-radius: 999px;
  background: var(--lux-green);
  border: 1.5px solid #ffffff;
  box-shadow: 0 14px 26px rgba(7, 40, 23, 0.22);
  transform: rotate(-1.5deg);
  font-family: var(--font-display);
  font-style: normal;
  font-weight: 700;
  font-size: 1.08rem;
  line-height: 1;
  color: #ffffff;
  white-space: nowrap;
}

/* Right Column: 3 Tonal Green Specification Callouts */
.mf-lux-features {
  display: flex;
  flex-direction: column;
  gap: 20px;
  z-index: 3;
  animation: mf-lux-fade-up 540ms cubic-bezier(0.22, 1, 0.36, 1) 75ms both;
}

.mf-lux-feature {
  display: grid;
  grid-template-columns: 46px minmax(0, 1fr);
  align-items: center;
  gap: 14px;
}

.mf-lux-ficon {
  display: grid;
  place-items: center;
  width: 46px;
  height: 46px;
  border-radius: 50%;
  position: relative;
  box-shadow: 0 10px 20px rgba(7, 40, 23, 0.1);
}

.mf-lux-ficon[data-tone="dark"] {
  background: var(--lux-green);
  color: #ffffff;
}

.mf-lux-ficon[data-tone="mid"] {
  background: var(--lux-emerald);
  color: #ffffff;
}

.mf-lux-ficon[data-tone="soft"] {
  background: #ffffff;
  color: var(--lux-green);
  border: 1.5px solid rgba(14, 68, 41, 0.2);
}

.mf-lux-ftitle {
  margin: 0 0 3px;
  font-size: 0.8rem;
  font-weight: 800;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--lux-ink);
}

.mf-lux-fdesc {
  margin: 0;
  font-size: 0.8rem;
  line-height: 1.48;
  color: var(--lux-muted);
}

/* Bottom Milano Emerald Dock */
.mf-lux-dock-outer {
  position: relative;
}

.mf-lux-dock {
  position: relative;
  overflow: hidden;
  border-radius: 30px 30px 0 0;
  background: linear-gradient(135deg, #0e4429 0%, #072918 100%);
  background-image:
    radial-gradient(circle at 50% 130%, rgba(116, 211, 152, 0.14) 0%, transparent 60%),
    linear-gradient(135deg, #0f482b 0%, #072918 100%);
  padding: 24px 32px 24px;
  box-shadow: 0 -12px 36px rgba(7, 40, 23, 0.14);
}

.mf-lux-dock-grid {
  position: relative;
  z-index: 2;
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: clamp(10px, 1.4vw, 18px);
  align-items: center;
}

.mf-lux-mini {
  position: relative;
  display: flex;
  align-items: center;
  min-height: 114px;
  padding-left: 74px;
  cursor: pointer;
  outline: none;
}

.mf-lux-mini:focus-visible .mf-lux-mini-card {
  box-shadow: 0 0 0 3px #74d398, 0 14px 26px rgba(5, 30, 18, 0.3);
}

.mf-lux-mini-thumb {
  position: absolute;
  left: 0;
  top: 50%;
  width: 88px;
  height: 118px;
  transform: translateY(-50%) rotate(-4deg);
  z-index: 3;
  transition: transform 0.28s cubic-bezier(0.22, 1, 0.36, 1);
  pointer-events: none;
}

.mf-lux-mini-thumb img {
  object-fit: contain;
  filter: drop-shadow(0 12px 16px rgba(4, 24, 14, 0.38));
}

.mf-lux-mini:hover .mf-lux-mini-thumb,
.mf-lux-mini[data-active="true"] .mf-lux-mini-thumb {
  transform: translateY(-54%) rotate(-6deg) scale(1.07);
}

.mf-lux-mini-card {
  position: relative;
  overflow: hidden;
  width: 100%;
  background: rgba(255, 255, 255, 0.95);
  border-radius: 16px;
  padding: 14px 16px 14px 24px;
  border: 1.5px solid rgba(255, 255, 255, 0.3);
  box-shadow: 0 12px 24px rgba(4, 24, 14, 0.22);
  transition: transform 0.24s ease, border-color 0.24s ease, background-color 0.24s ease;
}

.mf-lux-mini:hover .mf-lux-mini-card {
  transform: translateY(-2px);
  background: #ffffff;
}

.mf-lux-mini[data-active="true"] .mf-lux-mini-card {
  background: #ffffff;
  border-color: #74d398;
  box-shadow: 0 14px 28px rgba(4, 24, 14, 0.3);
}

.mf-lux-mini-title {
  margin: 0 0 5px;
  font-size: 0.8rem;
  font-weight: 800;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: var(--lux-ink);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.mf-lux-mini-meta {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 8px;
  margin-bottom: 10px;
}

.mf-lux-size-badge {
  font-size: 0.72rem;
  font-weight: 800;
  letter-spacing: 0.04em;
  color: var(--lux-muted);
  white-space: nowrap;
}

.mf-lux-mini-actions {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.mf-lux-order-pill {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 28px;
  padding-inline: 13px;
  border-radius: 999px;
  background: var(--lux-green);
  color: #ffffff;
  font-size: 0.65rem;
  font-weight: 800;
  line-height: 1;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  text-decoration: none;
  white-space: nowrap;
  flex-shrink: 0;
  transition: background-color 0.2s ease, transform 0.2s ease;
}

.mf-lux-order-pill:hover {
  background: var(--lux-green-deep);
  transform: scale(1.03);
}

.mf-lux-active-dot {
  font-size: 0.67rem;
  font-weight: 700;
  color: var(--lux-emerald);
  opacity: 0;
  transition: opacity 0.2s ease;
}

.mf-lux-mini[data-active="true"] .mf-lux-active-dot {
  opacity: 1;
}

.mf-lux-mini-progress {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: 3px;
  background: linear-gradient(90deg, var(--lux-green), var(--lux-leaf));
  transform-origin: left center;
  transform: scaleX(0);
  pointer-events: none;
}

.mf-lux-mini[data-active="true"][data-paused="false"] .mf-lux-mini-progress {
  animation: mf-lux-auto-bar ${AUTO_ROTATE_MS}ms linear forwards;
}

.mf-lux-mobile-pills {
  display: none;
}

@keyframes mf-lux-fade-up {
  from {
    opacity: 0;
    transform: translate3d(0, 14px, 0);
  }
  to {
    opacity: 1;
    transform: translate3d(0, 0, 0);
  }
}

@keyframes mf-lux-pack-in {
  from {
    opacity: 0;
    transform: rotate(calc(var(--pack-tilt, -6deg) - 4deg)) scale(0.93) translateY(14px);
  }
  to {
    opacity: 1;
    transform: rotate(var(--pack-tilt, -6deg)) scale(1) translateY(0);
  }
}

@keyframes mf-lux-badge-in {
  from {
    opacity: 0;
    transform: scale(0.9) translate3d(-10px, 8px, 0);
  }
  to {
    opacity: 1;
    transform: scale(1) translate3d(0, 0, 0);
  }
}

@keyframes mf-lux-idle {
  0%, 100% { transform: translateY(0px); }
  50% { transform: translateY(-8px); }
}

@keyframes mf-lux-auto-bar {
  from { transform: scaleX(0); }
  to { transform: scaleX(1); }
}

/* Tablet */
@media (max-width: 1059px) {
  .mf-lux-stage {
    grid-template-columns: minmax(0, 1.05fr) minmax(0, 0.95fr);
    gap: 24px;
  }

  .mf-lux-features {
    grid-column: 1 / -1;
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 14px;
  }

  .mf-lux-feature {
    background: rgba(255, 255, 255, 0.8);
    border: 1px solid rgba(14, 68, 41, 0.08);
    border-radius: 16px;
    padding: 12px 14px;
    align-items: flex-start;
  }

  .mf-lux-dock {
    padding: 20px 20px;
    border-radius: 26px 26px 0 0;
  }

  .mf-lux-dock-grid {
    grid-template-columns: none;
    grid-auto-flow: column;
    grid-auto-columns: 236px;
    overflow-x: auto;
    scroll-snap-type: x mandatory;
    scrollbar-width: none;
    padding-block: 4px;
  }

  .mf-lux-dock-grid::-webkit-scrollbar {
    display: none;
  }

  .mf-lux-mini {
    scroll-snap-align: start;
  }
}

/* Mobile */
@media (max-width: 679px) {
  .mf-lux-hero {
    min-height: 100svh;
    padding-top: 72px;
  }

  .mf-lux-wrap {
    width: calc(100% - 32px);
    gap: 10px;
  }

  .mf-lux-mobile-pills {
    display: inline-flex;
    max-width: 100%;
    align-self: center;
    gap: 4px;
    padding: 4px;
    overflow-x: auto;
    scrollbar-width: none;
    touch-action: pan-x;
    -webkit-overflow-scrolling: touch;
    border-radius: 999px;
    background: #ffffff;
    border: 1px solid rgba(14, 68, 41, 0.12);
    box-shadow: 0 4px 14px rgba(14, 68, 41, 0.05);
  }

  .mf-lux-mobile-pills::-webkit-scrollbar {
    display: none;
  }

  .mf-lux-mobile-pill {
    display: inline-flex;
    flex: 0 0 auto;
    align-items: center;
    justify-content: center;
    border: 0;
    border-radius: 999px;
    padding: 5px 12px;
    font-size: 0.7rem;
    font-weight: 700;
    color: var(--lux-muted);
    background: transparent;
    white-space: nowrap;
    transition: background-color 0.2s ease, color 0.2s ease;
  }

  .mf-lux-mobile-pill[aria-selected="true"] {
    background: var(--lux-green);
    color: #ffffff;
  }

  .mf-lux-stage {
    grid-template-columns: minmax(0, 1fr);
    gap: 10px;
    padding-block: 0;
  }

  .mf-lux-visual {
    order: -1;
    min-height: 0;
  }

  .mf-lux-pack-stage {
    width: min(66vw, 228px);
    height: clamp(180px, 25svh, 232px);
  }

  .mf-lux-badges {
    left: 4%;
    bottom: 5%;
  }

  .mf-lux-badge-white {
    padding: 5px 12px;
    font-size: 0.62rem;
  }

  .mf-lux-badge-green {
    margin-left: 20px;
    padding: 6px 14px;
    font-size: 0.92rem;
  }

  .mf-lux-copy {
    align-items: center;
    text-align: center;
    gap: 7px;
  }

  .mf-lux-headline {
    font-size: clamp(1.6rem, 7.2vw, 2.05rem);
  }

  .mf-lux-headline-accent {
    font-size: clamp(1.95rem, 8.6vw, 2.45rem);
  }

  .mf-lux-desc {
    font-size: 0.83rem;
    line-height: 1.45;
    max-width: 36ch;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }

  .mf-lux-cta-row {
    width: 100%;
    justify-content: center;
    flex-wrap: nowrap;
    gap: 10px;
    margin-top: 32px;
  }

  .mf-lux-cart-btn {
    height: 46px;
    padding: 4px 16px 4px 5px;
    gap: 9px;
    font-size: 0.74rem;
    white-space: nowrap;
  }

  .mf-lux-cart-icon {
    width: 35px;
    height: 35px;
  }

  .mf-lux-stepper {
    gap: 6px;
    flex-shrink: 0;
  }

  .mf-lux-step-btn {
    width: 32px;
    height: 32px;
  }

  .mf-lux-qty-pill {
    min-width: 36px;
    height: 36px;
    font-size: 0.84rem;
  }

  .mf-lux-features {
    display: none;
  }

  .mf-lux-feature {
    display: flex;
    flex-direction: column;
    align-items: center;
    text-align: center;
    gap: 5px;
    padding: 8px 6px;
    border-radius: 12px;
    background: #ffffff;
    border: 1px solid rgba(14, 68, 41, 0.08);
  }

  .mf-lux-ficon {
    width: 32px;
    height: 32px;
  }

  .mf-lux-ftitle {
    font-size: 0.6rem;
    line-height: 1.2;
    margin: 0;
  }

  .mf-lux-fdesc {
    display: none;
  }

  .mf-lux-dock-outer {
    margin-inline: -14px;
  }

  .mf-lux-dock {
    border-radius: 22px 22px 0 0;
    padding: 14px 14px 16px;
  }

  .mf-lux-dock-grid {
    grid-template-columns: none;
    grid-auto-flow: column;
    grid-auto-columns: minmax(248px, 82vw);
    gap: 14px;
    padding-inline: max(8px, calc((100% - 248px) / 2));
  }

  .mf-lux-mini {
    min-height: 98px;
    padding-left: 62px;
  }

  .mf-lux-mini-thumb {
    width: 72px;
    height: 96px;
  }

  .mf-lux-mini-card {
    padding: 11px 13px 12px 20px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .mf-lux-hero *,
  .mf-lux-hero *::before,
  .mf-lux-hero *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
  }
}
`;

function ShowcaseHero() {
  const router = useRouter();
  const { add } = useStore();
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [qty, setQty] = useState(2);
  const [addedFeedback, setAddedFeedback] = useState(false);
  const [catalogProducts, setCatalogProducts] = useState<StoreProduct[]>([]);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const dockGridRef = useRef<HTMLDivElement>(null);

  const activeItem = HERO_ITEMS[activeIndex];

  const scrollDockHorizontally = useCallback((targetIndex: number) => {
    const container = dockGridRef.current;
    if (!container || container.scrollWidth <= container.clientWidth + 4) return;
    const cardEl = container.children.item(targetIndex) as HTMLElement | null;
    if (!cardEl) return;
    const targetLeft =
      cardEl.offsetLeft - (container.clientWidth - cardEl.offsetWidth) / 2;
    container.scrollTo({
      left: Math.max(0, targetLeft),
      behavior: "smooth",
    });
  }, []);

  const selectSlide = useCallback(
    (nextIndex: number) => {
      const wrapped = (nextIndex + HERO_ITEMS.length) % HERO_ITEMS.length;
      setActiveIndex(wrapped);
      setAddedFeedback(false);
      scrollDockHorizontally(wrapped);
    },
    [scrollDockHorizontally],
  );

  useEffect(() => {
    if (isPaused) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const timer = window.setInterval(() => {
      setActiveIndex((prev) => {
        const next = (prev + 1) % HERO_ITEMS.length;
        scrollDockHorizontally(next);
        return next;
      });
      setAddedFeedback(false);
    }, AUTO_ROTATE_MS);

    return () => window.clearInterval(timer);
  }, [isPaused, activeIndex, scrollDockHorizontally]);

  useEffect(() => {
    let mounted = true;
    async function fetchHeroProducts() {
      try {
        const res = await fetch("/api/products", { cache: "no-store" });
        if (!res.ok) throw new Error("Unable to load products for homepage ordering.");
        const data: unknown = await res.json();
        if (!Array.isArray(data)) {
          throw new Error("Homepage products response was not a list.");
        }
        if (mounted) setCatalogProducts(data);
      } catch (error) {
        console.error("Failed to load homepage products:", error);
      }
    }
    void fetchHeroProducts();
    return () => {
      mounted = false;
    };
  }, []);

  const matchedProduct = useMemo(() => {
    const availableProducts = catalogProducts.filter((product) => {
      const minimumOrderQuantity = product.minimumOrderQuantity || 1;
      return (
        product.isPublished !== false &&
        product.inStock !== false &&
        product.categorySlug === activeItem.categorySlug &&
        (product.availableStock ?? 0) >= minimumOrderQuantity
      );
    });
    const preferredType = availableProducts[0]?.variantType;
    return (
      getPreferredProductVariant(availableProducts, preferredType) ??
      availableProducts[0] ??
      null
    );
  }, [catalogProducts, activeItem.categorySlug]);

  function handleAddToCart() {
    if (matchedProduct) {
      const minimumOrderQuantity = matchedProduct.minimumOrderQuantity || 1;
      const orderQuantity = Math.max(qty, minimumOrderQuantity);
      if (orderQuantity !== qty) setQty(orderQuantity);
      add(
        {
          id: matchedProduct.id,
          sku: matchedProduct.sku,
          name: matchedProduct.name,
          slug: matchedProduct.slug,
          price: matchedProduct.price || 0,
          image: matchedProduct.image,
          size: matchedProduct.size,
          flavor: matchedProduct.flavor,
          variantType: matchedProduct.variantType,
          minimumOrderQuantity,
          packagingOptions: matchedProduct.packagingOptions,
          promotionEnabled: matchedProduct.promotionEnabled,
          promotionDiscountPercent: matchedProduct.promotionDiscountPercent,
          availableStock: matchedProduct.availableStock,
          inStock: matchedProduct.inStock,
        },
        orderQuantity,
      );
      setAddedFeedback(true);
      window.setTimeout(() => setAddedFeedback(false), 1500);
      return;
    }
    router.push(activeItem.href);
  }

  return (
    <section
      className="mf-lux-hero"
      data-custom-animate="true"
      aria-label="Featured Milano Food Processing products"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onTouchStart={(e) => {
        setIsPaused(true);
        touchStartRef.current = {
          x: e.touches[0].clientX,
          y: e.touches[0].clientY,
        };
      }}
      onTouchEnd={(e) => {
        const start = touchStartRef.current;
        touchStartRef.current = null;
        window.setTimeout(() => setIsPaused(false), 1200);
        if (!start) return;
        const target = e.target as HTMLElement | null;
        if (target?.closest(".mf-lux-dock-grid")) return;
        const dx = e.changedTouches[0].clientX - start.x;
        const dy = e.changedTouches[0].clientY - start.y;
        if (Math.abs(dx) > 52 && Math.abs(dx) > Math.abs(dy) * 1.25) {
          selectSlide(activeIndex + (dx < 0 ? 1 : -1));
        }
      }}
    >
      <style dangerouslySetInnerHTML={{ __html: heroCss }} />

      <div className="mf-lux-wrap">
        <div className="mf-lux-mobile-pills" role="tablist" aria-label="Featured Milano range">
          {HERO_ITEMS.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={idx === activeIndex}
              className="mf-lux-mobile-pill"
              onClick={() => selectSlide(idx)}
            >
              {item.mobileLabel}
            </button>
          ))}
        </div>

        <div className="mf-lux-stage">
          <div key={`copy-${activeItem.id}`} className="mf-lux-copy">
            <h1 className="mf-lux-headline">
              <span className="mf-lux-headline-top">{activeItem.headlineTop}</span>
              <span className="mf-lux-headline-accent">{activeItem.headlineAccent}</span>
            </h1>

            <p className="mf-lux-desc">{activeItem.description}</p>

            <div className="mf-lux-cta-row">
              <button
                type="button"
                className={`mf-lux-cart-btn${addedFeedback ? " is-added" : ""}`}
                onClick={handleAddToCart}
              >
                <span className="mf-lux-cart-icon" aria-hidden="true">
                  {addedFeedback ? (
                    <Check size={18} strokeWidth={2.8} />
                  ) : (
                    <ShoppingBag size={18} strokeWidth={2.2} />
                  )}
                </span>
                <span>{addedFeedback ? "Added to Cart" : "Add to Cart"}</span>
              </button>

              <div className="mf-lux-stepper" role="group" aria-label="Select quantity">
                <button
                  type="button"
                  className="mf-lux-step-btn"
                  aria-label="Increase quantity"
                  disabled={qty >= 99}
                  onClick={() => setQty((current) => Math.min(99, current + 1))}
                >
                  <Plus size={15} strokeWidth={2.4} />
                </button>

                <span className="mf-lux-qty-pill" aria-live="polite">
                  {qty}
                </span>

                <button
                  type="button"
                  className="mf-lux-step-btn"
                  aria-label="Decrease quantity"
                  disabled={qty <= 1}
                  onClick={() => setQty((current) => Math.max(1, current - 1))}
                >
                  <Minus size={15} strokeWidth={2.4} />
                </button>
              </div>
            </div>
          </div>

          <div className="mf-lux-visual">
            <div className="mf-lux-halo" aria-hidden="true" />

            <div
              key={`pack-${activeItem.id}`}
              className="mf-lux-pack-stage"
              style={{ "--pack-tilt": `${activeItem.tiltDeg}deg` } as React.CSSProperties}
            >
              <div className="mf-lux-pack-float">
                <Image
                  src={activeItem.image}
                  alt={activeItem.alt}
                  fill
                  priority
                  sizes="(min-width: 1060px) 415px, (min-width: 680px) 340px, 240px"
                  className="mf-lux-pack-img"
                  draggable={false}
                />
              </div>
            </div>

            <div key={`badges-${activeItem.id}`} className="mf-lux-badges" aria-hidden="true">
              <span className="mf-lux-badge-white">{activeItem.badgeTop}</span>
              <span className="mf-lux-badge-green">{activeItem.badgeBottom}</span>
            </div>
          </div>

          <div key={`features-${activeItem.id}`} className="mf-lux-features">
            {activeItem.features.map((feat) => (
              <div key={feat.title} className="mf-lux-feature">
                <div className="mf-lux-ficon" data-tone={feat.tone} aria-hidden="true">
                  <FeatureGlyph kind={feat.kind} />
                </div>
                <div>
                  <h3 className="mf-lux-ftitle">{feat.title}</h3>
                  <p className="mf-lux-fdesc">{feat.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="mf-lux-dock-outer">
          <div className="mf-lux-dock">
            <div ref={dockGridRef} className="mf-lux-dock-grid">
              {HERO_ITEMS.map((item, idx) => {
                const isSelected = idx === activeIndex;
                return (
                  <div
                    key={item.id}
                    role="button"
                    tabIndex={0}
                    data-active={isSelected}
                    data-paused={isPaused}
                    aria-pressed={isSelected}
                    aria-label={`Preview ${item.cardTitle}`}
                    className="mf-lux-mini"
                    onClick={() => selectSlide(idx)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        selectSlide(idx);
                      }
                    }}
                  >
                    <div className="mf-lux-mini-thumb">
                      <Image
                        src={item.image}
                        alt={item.alt}
                        fill
                        sizes="92px"
                        draggable={false}
                      />
                    </div>

                    <div className="mf-lux-mini-card">
                      <h3 className="mf-lux-mini-title">{item.cardTitle}</h3>

                      <div className="mf-lux-mini-meta">
                        <span className="mf-lux-size-badge">{item.sizeTag}</span>
                      </div>

                      <div className="mf-lux-mini-actions">
                        <Link
                          href={item.href}
                          className="mf-lux-order-pill"
                          onClick={(e) => e.stopPropagation()}
                        >
                          Order Now
                        </Link>
                        <span className="mf-lux-active-dot">Selected</span>
                      </div>

                      <span
                        key={`prog-${activeIndex}-${isPaused ? "p" : "r"}`}
                        className="mf-lux-mini-progress"
                        aria-hidden="true"
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default function HomePage() {
  return (
    <main className="home-page">
      <ShowcaseHero />
      <HomePartnerLogoMarquee />

      <div id="discover">
        <CategorySection />
        <CategoryShowcases />
        <MilanoCorporatePillars />
        <HomePartnersShowcase />
      </div>
    </main>
  );
}
