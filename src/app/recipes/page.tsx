"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { gsap } from "gsap";
import { ArrowRight, Clock3, UsersRound } from "lucide-react";
import { recipes } from "@/lib/products";

const CATEGORY_TABS = [
  "All",
  "Ice Cream Powder",
  "Milkshake Powder",
  "Mojito Syrup",
] as const;

export default function RecipesPage() {
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const rootRef = useRef<HTMLDivElement>(null);

  const filteredRecipes = useMemo(
    () =>
      selectedCategory === "All"
        ? recipes
        : recipes.filter((r) => r.category === selectedCategory),
    [selectedCategory],
  );

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      gsap.from(".mf-recipe-anim", {
        y: 16,
        opacity: 0,
        duration: 0.5,
        stagger: 0.06,
        ease: "power3.out",
        clearProps: "transform,opacity",
      });
    }, root);

    return () => ctx.revert();
  }, [selectedCategory]);

  return (
    <main className="mf-recipes-page" ref={rootRef}>
      <div className="wrap">
        <header className="mf-recipes-header mf-recipe-anim">
          <h1>Recipes</h1>
          <p>Simple drink and dessert ideas made with Milano products.</p>

          <nav className="mf-cat-pills" aria-label="Filter recipes by category" style={{ marginTop: 18 }}>
            {CATEGORY_TABS.map((cat) => (
              <button
                key={cat}
                type="button"
                className={`mf-cat-pill${selectedCategory === cat ? " is-active" : ""}`}
                onClick={() => setSelectedCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </nav>
        </header>

        <div className="mf-recipes-grid">
          {filteredRecipes.map((recipe) => (
            <article className="mf-recipe-card mf-recipe-anim" key={recipe.slug}>
              <Link
                href={`/recipes/${recipe.slug}`}
                className="mf-recipe-card-media"
                aria-label={`View ${recipe.title} recipe`}
              >
                <Image
                  src={recipe.image}
                  alt={recipe.title}
                  fill
                  unoptimized={recipe.image.startsWith("http")}
                  sizes="(max-width: 720px) 100vw, (max-width: 1024px) 50vw, 33vw"
                />
                <span className="mf-recipe-cat-tag">{recipe.category}</span>
              </Link>

              <div className="mf-recipe-card-body">
                <div className="mf-recipe-meta-row">
                  <span><Clock3 size={14} /> {recipe.time}</span>
                  <span><UsersRound size={14} /> {recipe.serves}</span>
                </div>

                <h2>
                  <Link href={`/recipes/${recipe.slug}`}>{recipe.title}</Link>
                </h2>
                <p>{recipe.description}</p>

                <Link href={`/recipes/${recipe.slug}`} className="mf-recipe-link">
                  View recipe <ArrowRight size={15} />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </div>
    </main>
  );
}
