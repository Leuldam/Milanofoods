import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Clock3, UsersRound } from "lucide-react";
import { recipes } from "@/lib/products";
import { RecipeInteractiveSteps } from "@/components/recipe-interactive";
import { RecipeRelatedProducts } from "@/components/recipe-related-products";
import { siteUrl } from "@/lib/site-url";

const RECIPE_PRODUCT_CATEGORIES: Record<string, string> = {
  "Ice Cream Powder": "Ice Cream Powders",
  "Milkshake Powder": "Milkshake Powders",
  "Mojito Syrup": "Mojito Syrups",
  "Coffee Syrup": "Coffee Syrups",
};

const RECIPE_CATEGORY_RECIPES = Array.from(
  new Map(recipes.map((recipe) => [recipe.category, recipe])).values(),
);

export function generateStaticParams() {
  return recipes.map((recipe) => ({ slug: recipe.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const recipe = recipes.find((item) => item.slug === slug);
  if (!recipe) notFound();

  return {
    title: `${recipe.title} Recipe`,
    description: recipe.description,
    alternates: { canonical: `/recipes/${recipe.slug}` },
    openGraph: {
      type: "article",
      title: `${recipe.title} Recipe`,
      description: recipe.description,
      url: `/recipes/${recipe.slug}`,
      images: [{ url: recipe.image, alt: recipe.title }],
    },
  };
}

export default async function RecipePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const recipe = recipes.find((item) => item.slug === slug);
  if (!recipe) notFound();

  const recipeSchema = {
    "@context": "https://schema.org",
    "@type": "Recipe",
    name: recipe.title,
    description: recipe.description,
    image: new URL(recipe.image, siteUrl).toString(),
    recipeCategory: recipe.category,
    prepTime: `PT${Number.parseInt(recipe.time, 10)}M`,
    recipeYield: recipe.serves,
    recipeIngredient: recipe.ingredients,
    recipeInstructions: recipe.steps.map((text) => ({
      "@type": "HowToStep",
      text,
    })),
    author: {
      "@type": "Organization",
      name: "Milano Foods",
      url: siteUrl,
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(recipeSchema).replace(/</g, "\\u003c") }}
      />
      <main className="mf-recipe-detail-page mf-recipe-story-page">
        <div className="wrap">
          <nav className="mf-recipe-category-pills" aria-label="Browse recipes by category">
            {RECIPE_CATEGORY_RECIPES.map((categoryRecipe) => {
              const isActive = categoryRecipe.category === recipe.category;
              const targetRecipe = isActive ? recipe : categoryRecipe;

              return (
                <Link
                  key={categoryRecipe.category}
                  href={`/recipes/${targetRecipe.slug}`}
                  className={`mf-recipe-category-pill${isActive ? " is-active" : ""}`}
                  aria-current={isActive ? "page" : undefined}
                >
                  {categoryRecipe.category}
                </Link>
              );
            })}
          </nav>

          <article className="mf-recipe-story">
            <header className="mf-recipe-story-copy">
              <span className="mf-recipe-story-eyebrow">{recipe.category} recipe</span>
              <h1>{recipe.title}</h1>
              <p>{recipe.description}</p>

              <div className="mf-recipe-story-meta">
                <span><Clock3 size={16} /> {recipe.time} prep</span>
                <span><UsersRound size={16} /> Makes {recipe.serves}</span>
              </div>

              <div className="mf-recipe-story-actions">
                <a href="#recipe-instructions" className="mf-recipe-primary-action">
                  View instructions <ArrowRight size={16} />
                </a>
                <Link href="#related-products" className="mf-recipe-secondary-action">
                  Shop ingredients
                </Link>
              </div>
            </header>

            <figure className="mf-recipe-story-media">
              <Image
                src={recipe.image}
                alt={recipe.title}
                fill
                priority
                unoptimized={recipe.image.startsWith("http")}
                sizes="(max-width: 860px) 100vw, 50vw"
              />
            </figure>
          </article>

          <section id="recipe-instructions" className="mf-recipe-instructions-section">
            <RecipeInteractiveSteps steps={recipe.steps} />
          </section>

          <RecipeRelatedProducts
            category={RECIPE_PRODUCT_CATEGORIES[recipe.category] || recipe.category}
          />
        </div>
      </main>
    </>
  );
}
