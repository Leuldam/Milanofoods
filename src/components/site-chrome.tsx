"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ShoppingCart,
  Phone,
  Mail,
  MapPin,
  MessageCircle,
  ArrowUpRight,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { LanguageSelector, MobileLanguagePills } from "./language-selector";
import { useStore } from "./store-provider";

const PRIMARY_LINKS: [string, string][] = [
  ["Home", "/"],
  ["Products", "/products"],
  ["Recipes", "/recipes"],
  ["About Us", "/about"],
  ["Contact", "/contact"],
];

const ABOUT_LINKS: [string, string][] = [
  ["Our Team", "/about#our-team"],
  ["Our Partners", "/#home-partners"],
];

export function SiteHeader() {
  const pathname = usePathname();
  const { count } = useStore();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const headerRef = useRef<HTMLElement | null>(null);
  const mobileMenuRef = useRef<HTMLDivElement | null>(null);
  const menuButtonRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    const updateScrollState = () => setScrolled(window.scrollY > 24);
    updateScrollState();
    window.addEventListener("scroll", updateScrollState, { passive: true });
    return () => window.removeEventListener("scroll", updateScrollState);
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;

    function handleOutsidePointer(event: PointerEvent) {
      const target = event.target as Node | null;
      if (!target) return;
      if (headerRef.current?.contains(target)) return;
      setOpen(false);
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        menuButtonRef.current?.focus({ preventScroll: true });
      }
    }

    document.addEventListener("pointerdown", handleOutsidePointer);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("pointerdown", handleOutsidePointer);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [open]);

  const isHome = pathname === "/";
  const closeMenu = () => {
    setOpen(false);
    menuButtonRef.current?.focus({ preventScroll: true });
  };

  return (
    <>
      <header
        className={`site-header${isHome ? " site-header-home" : ""}${scrolled ? " is-scrolled" : ""}`}
        ref={headerRef}
      >
        <div className="wrap header-inner">
          <Link href="/" className="brand" aria-label="Milano Food Processing home">
            <Image
              src="/images/milanologo.png"
              alt="Milano Food Processing"
              width={132}
              height={42}
              priority
              className="brand-logo"
            />
          </Link>

          <nav className="nav" aria-label="Primary navigation">
            {PRIMARY_LINKS.map(([label, href]) => {
              const isActive =
                href === "/"
                  ? pathname === "/"
                  : pathname === href || pathname.startsWith(`${href}/`);
              if (label === "About Us") {
                return (
                  <div className="nav-about-dropdown" key={href}>
                    <Link href={href} aria-current={isActive ? "page" : undefined}>
                      {label}
                    </Link>
                    <nav className="nav-about-menu" aria-label="About Us sections">
                      {ABOUT_LINKS.map(([aboutLabel, aboutHref]) => (
                        <Link href={aboutHref} key={aboutHref}>
                          {aboutLabel}
                        </Link>
                      ))}
                    </nav>
                  </div>
                );
              }
              return (
                <Link
                  key={href}
                  href={href}
                  aria-current={isActive ? "page" : undefined}
                >
                  {label}
                </Link>
              );
            })}
          </nav>

          <div className="header-actions">
            <LanguageSelector />

            <Link
              className="corp-cart-trigger"
              href="/cart"
              aria-label={`Shopping cart, ${count} items`}
            >
              <ShoppingCart size={18} strokeWidth={2} aria-hidden="true" />
              {count > 0 && <span className="cart-count">{count}</span>}
            </Link>

            <Link className="corp-cta-btn desktop-shop" href="/products">
              <span>Catalog</span>
              <ArrowUpRight size={15} strokeWidth={2.2} aria-hidden="true" />
            </Link>

            <button
              type="button"
              className={`mobile-menu-btn mobile-menu${open ? " is-open" : ""}`}
              ref={menuButtonRef}
              onClick={() => setOpen(!open)}
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
              aria-controls="mobile-site-navigation"
            >
              <span className="mobile-menu-bars" aria-hidden="true">
                <span />
                <span />
                <span />
              </span>
            </button>
          </div>
        </div>

        {open && (
          <div
            className="mobile-dropdown-popover"
            ref={mobileMenuRef}
            role="dialog"
            aria-label="Mobile navigation"
          >
            <nav
              className="mobile-sheet-nav"
              id="mobile-site-navigation"
              aria-label="Mobile navigation"
            >
              {PRIMARY_LINKS.map(([label, href]) => {
                const isActive =
                  href === "/"
                    ? pathname === "/"
                    : pathname === href || pathname.startsWith(`${href}/`);
                return (
                  <div key={href}>
                    <Link
                      href={href}
                      className="mobile-nav-link"
                      onClick={closeMenu}
                      aria-current={isActive ? "page" : undefined}
                    >
                      <span className="mobile-nav-text">{label}</span>
                      <ArrowUpRight size={13} strokeWidth={2.2} className="mobile-nav-chevron" aria-hidden="true" />
                    </Link>
                    {label === "About Us" && (
                      <nav className="mobile-about-submenu" aria-label="About Us sections">
                        {ABOUT_LINKS.map(([aboutLabel, aboutHref]) => (
                          <Link href={aboutHref} key={aboutHref} onClick={closeMenu}>
                            {aboutLabel}
                          </Link>
                        ))}
                      </nav>
                    )}
                  </div>
                );
              })}
            </nav>

            <div className="mobile-dropdown-divider" />

            <Link
              href="/cart"
              className="mobile-sheet-cart-btn"
              onClick={closeMenu}
              aria-current={pathname === "/cart" ? "page" : undefined}
            >
              <span className="mobile-sheet-cart-left">
                <ShoppingCart size={14} aria-hidden="true" />
                <span>Cart</span>
              </span>
              <span className="mobile-sheet-cart-badge">{count}</span>
            </Link>

            <div className="mobile-nav-footer">
              <MobileLanguagePills />
            </div>
          </div>
        )}
      </header>
    </>
  );
}

export function SiteWhatsApp() {
  return (
    <a
      className="whatsapp-float"
      href="https://wa.me/251980637293"
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with Milano Food Processing on WhatsApp"
    >
      <MessageCircle size={21} aria-hidden="true" />
      <span className="whatsapp-float-label">WhatsApp</span>
    </a>
  );
}

export function SiteFooter() {
  const pathname = usePathname();
  const [categories, setCategories] = useState<{ id: string; name: string; slug: string }[]>([]);

  useEffect(() => {
    let active = true;
    async function loadCategories() {
      try {
        const response = await fetch("/api/categories", { cache: "no-store" });
        if (!response.ok) throw new Error("Unable to load footer categories.");
        const data = (await response.json()) as { id: string; name: string; slug: string }[];
        if (active) setCategories(data);
      } catch (error) {
        console.error("Footer product categories could not be loaded:", error);
      }
    }
    void loadCategories();
    return () => {
      active = false;
    };
  }, [pathname]);

  return (
    <footer className="footer">
      <div className="wrap">
        <div className="footer-grid">
          {/* Corporate Brand Column */}
          <div className="footer-col-brand">
            <Link href="/" className="footer-brand-emblem" aria-label="Milano Food Processing home">
              <Image
                src="/images/milano-brand-badge.png"
                alt="Milano Food Processing"
                width={64}
                height={64}
                className="footer-emblem-img"
              />
              <div className="footer-brand-wordmark">
                <strong>MILANO</strong>
                <span>Food Processing</span>
              </div>
            </Link>
            <p className="footer-tagline">
              Beverage syrups, ice cream powders, and milkshake mixes made in Addis Ababa.
            </p>
          </div>

          {/* Catalog Column */}
          <div>
            <h4>Product Catalog</h4>
            <div className="footer-links">
              <Link href="/products">All Products</Link>
              {categories.map((category) => (
                <Link key={category.id} href={`/categories/${category.slug}`}>
                  {category.name}
                </Link>
              ))}
              <Link href="/recipes">Beverage &amp; Dessert Recipes</Link>
              <Link href="/reviews">Customer Reviews</Link>
            </div>
          </div>

          {/* Corporate Column */}
          <div>
            <h4>Company</h4>
            <div className="footer-links">
              <Link href="/about">About Milano</Link>
              <Link href="/quality">Quality &amp; Standards</Link>
              <Link href="/customer-stories">Hospitality Solutions</Link>
              <Link href="/delivery">Delivery &amp; Logistics</Link>
              <Link href="/pickup">Addis Ababa Pickup</Link>
              <Link href="/faq">FAQ</Link>
              <Link href="/contact">Wholesale Inquiries</Link>
            </div>
          </div>

          {/* Direct Inquiries Column */}
          <div className="footer-col-contact">
            <h4>Direct Inquiries</h4>
            <div className="footer-contact-items">
              <div className="footer-contact-row">
                <MapPin size={16} className="footer-contact-icon" aria-hidden="true" />
                <div>
                  <strong>Headquarters</strong>
                  <span>Addis Ababa, Ethiopia</span>
                </div>
              </div>

              <div className="footer-contact-row">
                <Phone size={16} className="footer-contact-icon" aria-hidden="true" />
                <div>
                  <strong>Sales &amp; Dispatch</strong>
                  <div className="footer-phones">
                    <a href="tel:+251980637293">+251 980 637 293</a>
                    <a href="tel:+251933330065">+251 933 330 065</a>
                  </div>
                </div>
              </div>

              <div className="footer-contact-row">
                <Mail size={16} className="footer-contact-icon" aria-hidden="true" />
                <div>
                  <strong>Corporate Email</strong>
                  <a href="mailto:milanofoodprocessing@gmail.com" className="footer-email-link">
                    milanofoodprocessing@gmail.com
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} Milano Food Processing. All rights reserved.</span>
          <div className="footer-bottom-links">
            <Link href="/privacy">Privacy Policy</Link>
            <span aria-hidden="true">·</span>
            <Link href="/terms">Terms &amp; Conditions</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
