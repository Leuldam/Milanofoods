import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  try {
    const { slug } = await params;
    const product = await prisma.product.findFirst({
      where: {
        slug,
        isActive: true,
        isPublished: true,
        category: { isActive: true },
      },
      select: { id: true },
    });

    if (!product) {
      return NextResponse.json({ error: "Product not found." }, { status: 404 });
    }

    const summary = await prisma.productReview.aggregate({
      where: {
        productId: product.id,
        isApproved: true,
        isRejected: false,
        orderId: { not: null },
      },
      _avg: { rating: true },
      _count: { _all: true },
    });

    return NextResponse.json(
      {
        averageRating: summary._avg.rating,
        reviewCount: summary._count._all,
      },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    console.error("Product review summary API error:", error);
    return NextResponse.json(
      { error: "Unable to load product reviews." },
      { status: 500 },
    );
  }
}
