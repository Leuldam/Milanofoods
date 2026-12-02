import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { HIDDEN_CATEGORY_SLUGS } from "@/lib/category-visibility";
import { getCategoryImageUrl } from "@/lib/product-images";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const categories = await prisma.category.findMany({
      where: {
        isActive: true,
        slug: { notIn: [...HIDDEN_CATEGORY_SLUGS] },
      },
      orderBy: { name: "asc" },
    });

    const mapped = categories.map((category) => ({
      id: category.id,
      name: category.name,
      slug: category.slug,
      description: category.description || "",
      imageUrl: getCategoryImageUrl(
        category.imageUrl,
        category.id,
        category.slug,
        category.updatedAt,
      ),
    }));

    return NextResponse.json(mapped, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error) {
    console.error("Categories API error:", error);
    return NextResponse.json({ error: "Unable to load categories." }, { status: 500 });
  }
}
