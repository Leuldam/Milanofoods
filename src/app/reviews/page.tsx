import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { ReviewsClient } from "./reviews-client";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Customer Reviews",
  description:
    "Read verified customer and café partner reviews for Milano Food Processing mojito syrups, ice cream powders, and milkshake mixes in Ethiopia.",
  alternates: { canonical: "/reviews" },
  robots: { index: true, follow: true },
  openGraph: {
    type: "website",
    title: "Customer Reviews | Milano Food Processing",
    description:
      "Verified customer and hospitality partner reviews for Milano Food Processing beverage and dessert products.",
    url: "/reviews",
  },
};

export default async function ReviewsPage() {
  let initialReviews: {
    id: string;
    productName: string;
    displayName: string;
    rating: number;
    comment: string;
    createdAt: string;
  }[] = [];

  try {
    const rows = await prisma.productReview.findMany({
      where: { isApproved: true, orderId: { not: null } },
      include: { product: { select: { name: true } } },
      orderBy: { createdAt: "desc" },
      take: 50,
    });

    initialReviews = rows.map((row) => ({
      id: row.id,
      productName: row.product.name,
      displayName: row.displayName,
      rating: row.rating,
      comment: row.comment,
      createdAt: row.createdAt.toISOString(),
    }));
  } catch (error) {
    console.error("Failed to load server reviews:", error);
  }

  return <ReviewsClient initialReviews={initialReviews} />;
}
