"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Heart } from "lucide-react";
import { ProductCard, type StoreProduct } from "@/components/product-card";
import { useStore } from "@/components/store-provider";

export default function FavoritesPage() {
  const { favorites } = useStore();
  const [products, setProducts] = useState<StoreProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadProducts() {
      try {
        const response = await fetch("/api/products", { cache: "no-store" });
        if (!response.ok) throw new Error("Unable to load saved products.");
        const data: StoreProduct[] = await response.json();
        if (active) setProducts(data);
      } catch (loadError) {
        console.error("Favorite products could not be loaded:", loadError);
        if (active) setError("Unable to load your favorites. Please try again.");
      } finally {
        if (active) setLoading(false);
      }
    }

    void loadProducts();
    return () => {
      active = false;
    };
  }, []);

  const favoriteProducts = useMemo(
    () => favorites
      .map((slug) => products.find((product) => product.slug === slug))
      .filter((product): product is StoreProduct => Boolean(product)),
    [favorites, products],
  );

  return (
    <main className="mf-catalog-page">
      <div className="wrap">
        <header className="mf-catalog-header">
          <nav className="mf-catalog-breadcrumb" aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            <span aria-hidden="true">/</span>
            <span>Favorites</span>
          </nav>
          <div className="mf-catalog-heading-row">
            <h1>Your Favorites</h1>
          </div>
        </header>

        {loading ? (
          <p role="status">Loading your favorites…</p>
        ) : error ? (
          <div className="mf-catalog-empty">
            <h2>Favorites unavailable</h2>
            <p>{error}</p>
          </div>
        ) : favoriteProducts.length > 0 ? (
          <div className="mf-catalog-grid">
            {favoriteProducts.map((product) => (
              <ProductCard key={product.slug} product={product} />
            ))}
          </div>
        ) : (
          <div className="mf-catalog-empty">
            <Heart size={30} aria-hidden="true" />
            <h2>No saved products yet</h2>
            <p>Tap the heart on a product card to save it here.</p>
            <Link href="/products" className="btn">
              Browse products
            </Link>
          </div>
        )}
      </div>
    </main>
  );
}
