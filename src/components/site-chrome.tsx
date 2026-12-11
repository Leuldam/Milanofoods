"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Heart,
  ShoppingCart,
  MessageCircle,
  ArrowUpRight,
  ChevronDown,
  ChevronRight,
  Phone,
  Mail,
  MapPin,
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

const PRODUCT_LINKS: [string, string][] = [
  ["Coffee Syrups", "/categories/coffee-syrups"],
  ["Ice Cream Powders", "/categories/ice-cream-powders"],
  ["Milkshake Powders", "/categories/milkshake-powders"],
  ["Mojito Syrups", "/categories/mojito-syrups"],
];

const ABOUT_LINKS: [string, string][] = [
  ["Story", "/about#our-story"],
  ["Team", "/about#our-team"],
  ["Partners", "/about#our-partners"],
  ["Agents", "/about#our-reach"],
];

type MobileSubmenu = "products" | "about" | null;

function isPrimaryLinkActive(pathname: string, href: string): boolean {
  return href === "/"
    ? pathname === "/"
    : pathname === href ||
        pathname.startsWith(`${href}/`) ||
        (href === "/products" && pathname.startsWith("/categories/"));
}

export function SiteHeader() {
  const pathname = usePathname();
  const { count, favorites } = useStore();
  const [open, setOpen] = useState(false);
  const [expandedMobileSubmenu, setExpandedMobileSubmenu] =
    useState<MobileSubmenu>(null);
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
    setExpandedMobileSubmenu(null);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;

    function handleOutsidePointer(event: PointerEvent) {
      const target = event.target as Node | null;
      if (!target) return;
      if (headerRef.current?.contains(target)) return;
      setOpen(false);
      setExpandedMobileSubmenu(null);
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        setExpandedMobileSubmenu(null);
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
    setExpandedMobileSubmenu(null);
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
              const isActive = isPrimaryLinkActive(pathname, href);
              if (label === "Products" || label === "About Us") {
                const isProducts = label === "Products";
                const submenuLinks = isProducts ? PRODUCT_LINKS : ABOUT_LINKS;
                return (
                  <div
                    className={`nav-dropdown nav-${isProducts ? "products" : "about"}-dropdown`}
                    key={href}
                  >
                    <Link
                      href={href}
                      className="nav-dropdown-trigger"
                      aria-current={isActive ? "page" : undefined}
                    >
                      {label}
                      <ChevronDown size={13} aria-hidden="true" />
                    </Link>
                    <div className="nav-dropdown-menu">
                      {submenuLinks.map(([submenuLabel, submenuHref]) => (
                        <Link
                          href={submenuHref}
                          className="nav-dropdown-link"
                          key={submenuHref}
                          aria-current={
                            isProducts && pathname === submenuHref ? "page" : undefined
                          }
                        >
                          {submenuLabel}
                        </Link>
                      ))}
                    </div>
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
              className="corp-cart-trigger corp-favorites-trigger"
              href="/favorites"
              aria-label={`Favorites, ${favorites.length} saved products`}
              aria-current={pathname === "/favorites" ? "page" : undefined}
            >
              <Heart size={18} strokeWidth={2} aria-hidden="true" />
              {favorites.length > 0 && (
                <span className="cart-count">{favorites.length}</span>
              )}
            </Link>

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
              onClick={() => {
                setOpen(!open);
                if (open) setExpandedMobileSubmenu(null);
              }}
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
                const isActive = isPrimaryLinkActive(pathname, href);
                if (label === "Products" || label === "About Us") {
                  const isProducts = label === "Products";
                  const submenuKey: Exclude<MobileSubmenu, null> = isProducts
                    ? "products"
                    : "about";
                  const submenuLinks = isProducts ? PRODUCT_LINKS : ABOUT_LINKS;
                  const expanded = expandedMobileSubmenu === submenuKey;

                  return (
                    <div className="mobile-nav-group" key={href}>
                      <div className="mobile-nav-group-row">
                        <Link
                          href={href}
                          className="mobile-nav-link"
                          onClick={closeMenu}
                          aria-current={isActive ? "page" : undefined}
                        >
                          <span className="mobile-nav-text">{label}</span>
                          <ArrowUpRight
                            size={13}
                            strokeWidth={2.2}
                            className="mobile-nav-chevron"
                            aria-hidden="true"
                          />
                        </Link>
                        <button
                          type="button"
                          className="mobile-nav-submenu-toggle"
                          onClick={() =>
                            setExpandedMobileSubmenu(expanded ? null : submenuKey)
                          }
                          aria-label={`${expanded ? "Hide" : "Show"} ${label} submenu`}
                          aria-expanded={expanded}
                          aria-controls={
                            expanded ? `mobile-${submenuKey}-submenu` : undefined
                          }
                        >
                          <ChevronDown
                            size={16}
                            aria-hidden="true"
                            className={expanded ? "is-expanded" : ""}
                          />
                        </button>
                      </div>
                      {expanded && (
                        <div
                          className="mobile-nav-submenu"
                          id={`mobile-${submenuKey}-submenu`}
                        >
                          <p className="mobile-nav-submenu-heading">
                            {isProducts ? "Browse categories" : "Jump to section"}
                          </p>
                          {submenuLinks.map(([submenuLabel, submenuHref]) => (
                            <Link
                              href={submenuHref}
                              className="mobile-nav-submenu-link"
                              key={submenuHref}
                              onClick={closeMenu}
                              aria-current={
                                isProducts && pathname === submenuHref
                                  ? "page"
                                  : undefined
                              }
                            >
                              <span>{submenuLabel}</span>
                              <ChevronRight size={14} aria-hidden="true" />
                            </Link>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                }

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
          <div className="footer-col-brand">
            <Link href="/" className="footer-brand-title" aria-label="Milano Food Processing home">
              Milano Food Processing
            </Link>
            <p className="footer-tagline">
              Ethiopian-made syrups, ice cream powders, and milkshake mixes for homes and food businesses.
            </p>
            <Link href="/contact" className="footer-cta">
              Get in touch <ArrowUpRight size={15} aria-hidden="true" />
            </Link>
          </div>

          <div className="footer-column">
            <h4>Products</h4>
            <div className="footer-links">
              <Link href="/products">Shop all products</Link>
              {categories.map((category) => (
                <Link key={category.id} href={`/categories/${category.slug}`}>
                  {category.name}
                </Link>
              ))}
            </div>
          </div>

          <div className="footer-column">
            <h4>Explore</h4>
            <div className="footer-links">
              <Link href="/recipes">Recipes</Link>
              <Link href="/reviews">Customer reviews</Link>
              <Link href="/delivery">Delivery &amp; logistics</Link>
              <Link href="/pickup">Addis Ababa pickup</Link>
            </div>
          </div>

          <div className="footer-column">
            <h4>Company</h4>
            <div className="footer-links">
              <Link href="/about">About Milano</Link>
              <Link href="/quality">Quality &amp; Standards</Link>
              <Link href="/customer-stories">Partner Testimonials</Link>
              <Link href="/faq">FAQ</Link>
            </div>
          </div>

          <div className="footer-col-contact">
            <h4>Contact</h4>
            <div className="footer-contact-links">
              <Link href="/contact" className="footer-contact-link">
                <ArrowUpRight size={14} aria-hidden="true" />
                <span>Wholesale inquiries</span>
              </Link>
              <span className="footer-contact-item">
                <MapPin size={14} aria-hidden="true" />
                <span>Addis Ababa, Ethiopia</span>
              </span>
              <a href="tel:+251980637293" className="footer-contact-link">
                <Phone size={14} aria-hidden="true" />
                <span>+251 980 637 293</span>
              </a>
              <a href="tel:+251933330065" className="footer-contact-link">
                <Phone size={14} aria-hidden="true" />
                <span>+251 933 330 065</span>
              </a>
              <a href="mailto:info@milanofoodprocessing.com" className="footer-contact-link">
                <Mail size={14} aria-hidden="true" />
                info@milanofoodprocessing.com
              </a>
            </div>
          </div>
        </div>

        <div className="footer-wordmark" aria-hidden="true">
          Milano
        </div>

        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} Milano Food Processing. All rights reserved.</span>
          <a
            href="https://ethioedge.com"
            className="footer-origin"
            target="_blank"
            rel="noopener noreferrer"
          >
            By Ethioedge
          </a>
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
