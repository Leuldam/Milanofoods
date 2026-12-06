import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Clock3, UsersRound } from "lucide-react";
import { recipes } from "@/lib/products";
import { RecipeInteractiveSteps } from "@/components/recipe-interactive";
import { siteUrl } from "@/lib/site-url";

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
      <main className="mf-recipe-detail-page">
        <div className="wrap">
          <Link href="/recipes" className="mf-cart-back-link" style={{ marginBottom: 22 }}>
            <ArrowLeft size={15} /> All recipes
          </Link>

          <section className="mf-recipe-hero">
            <div className="mf-recipe-hero-copy">
              <span className="mf-recipe-eyebrow">{recipe.category}</span>
              <h1>{recipe.title}</h1>
              <p>{recipe.description}</p>

              <div className="mf-recipe-hero-meta">
                <span><Clock3 size={16} /> Ready in {recipe.time}</span>
                <span><UsersRound size={16} /> Makes {recipe.serves}</span>
              </div>

              <div className="mf-recipe-hero-actions">
                <a href="#recipe-instructions" className="mf-oc-btn-primary">
                  Start making <ArrowRight size={16} />
                </a>
                <Link href="/products" className="mf-oc-btn-outline">
                  Shop ingredients
                </Link>
              </div>
            </div>

            <div className="mf-recipe-hero-media">
              <Image
                src={recipe.image}
                alt={recipe.title}
                fill
                priority
                unoptimized={recipe.image.startsWith("http")}
                sizes="(max-width: 860px) 100vw, 50vw"
              />
            </div>
          </section>

          <section id="recipe-instructions" className="mf-recipe-instructions-section">
            <RecipeInteractiveSteps
              ingredients={recipe.ingredients}
              steps={recipe.steps}
              note={
                recipe.slug === "creamy-milkshake"
                  ? "Follow the serving measurement on your Milano powder package; product formulations may vary."
                  : undefined
              }
            />
          </section>
        </div>
      </main>
    </>
  );
}
