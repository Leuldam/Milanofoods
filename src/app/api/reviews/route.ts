import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  isTelegramReviewModerationConfigured,
  sendTelegramNotification,
} from "@/lib/telegram-notifications";
import { isSecureOrderNumber } from "@/lib/order-number";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MIN_COMMENT_LENGTH = 10;
const MAX_COMMENT_LENGTH = 1000;

export async function GET(request: NextRequest) {
  try {
    const productId = request.nextUrl.searchParams.get("productId")?.trim();
    const reviews = await prisma.productReview.findMany({
      where: {
        isApproved: true,
        orderId: { not: null },
        ...(productId ? { productId } : {}),
      },
      include: { product: { select: { name: true } } },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(
      reviews.map((review) => ({
        id: review.id,
        productName: review.product.name,
        displayName: review.displayName,
        rating: review.rating,
        comment: review.comment,
        businessName: review.businessName,
        role: review.role,
        createdAt: review.createdAt.toISOString(),
      })),
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    console.error("Product reviews API error:", error);
    return NextResponse.json(
      { error: "Unable to load reviews." },
      { status: 500 },
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body: unknown = await request.json();
    if (!body || typeof body !== "object") {
      return NextResponse.json({ error: "Invalid review." }, { status: 400 });
    }

    const input = body as Record<string, unknown>;
    const productId = typeof input.productId === "string" ? input.productId.trim() : "";
    const orderNumber = typeof input.orderNumber === "string" ? input.orderNumber.trim().toUpperCase() : "";
    const phone = typeof input.phone === "string" ? input.phone.replace(/\D/g, "") : "";
    const comment = typeof input.comment === "string" ? input.comment.trim() : "";
    const businessName = typeof input.businessName === "string" ? input.businessName.trim() : "";
    const role = typeof input.role === "string" ? input.role.trim() : "";
    const rating = input.rating;

    if (
      (input.businessName !== undefined && typeof input.businessName !== "string") ||
      (input.role !== undefined && typeof input.role !== "string")
    ) {
      return NextResponse.json({ error: "Business name and role must be text." }, { status: 400 });
    }
    const moderationConfigured = isTelegramReviewModerationConfigured();
    if (!productId) {
      return NextResponse.json({ error: "Choose a product to review." }, { status: 400 });
    }
    if (businessName.length > 120 || role.length > 80) {
      return NextResponse.json(
        { error: "Business name must be 120 characters or fewer and role must be 80 characters or fewer." },
        { status: 400 },
      );
    }
    if (!isSecureOrderNumber(orderNumber)) {
      return NextResponse.json(
        { error: "Enter the secure order number from your order." },
        { status: 400 },
      );
    }
    if (phone.length < 7 || phone.length > 20) {
      return NextResponse.json({ error: "Enter the phone number used for your order." }, { status: 400 });
    }
    if (
      typeof rating !== "number" ||
      !Number.isInteger(rating) ||
      rating < 1 ||
      rating > 5
    ) {
      return NextResponse.json({ error: "Choose a rating from 1 to 5 stars." }, { status: 400 });
    }
    if (comment.length < MIN_COMMENT_LENGTH || comment.length > MAX_COMMENT_LENGTH) {
      return NextResponse.json(
        { error: `Review must be between ${MIN_COMMENT_LENGTH} and ${MAX_COMMENT_LENGTH} characters.` },
        { status: 400 },
      );
    }

    const order = await prisma.order.findUnique({
      where: { orderNumber },
      select: {
        id: true,
        customerName: true,
        customerPhone: true,
        status: true,
        items: { select: { productId: true } },
      },
    });

    if (
      !order ||
      order.customerPhone.replace(/\D/g, "") !== phone ||
      order.status === "CANCELLED"
    ) {
      return NextResponse.json(
        { error: "We couldn't verify a purchase with those details." },
        { status: 400 },
      );
    }

    const product = await prisma.product.findFirst({
      where: {
        OR: [{ id: productId }, { slug: productId }],
        isActive: true,
        isPublished: true,
        category: { isActive: true },
      },
      select: { id: true, name: true },
    });

    if (!product || !order.items.some((item) => item.productId === product.id)) {
      return NextResponse.json(
        { error: "That product wasn't included in the confirmed order." },
        { status: 400 },
      );
    }

    let review;
    try {
      review = await prisma.productReview.create({
        data: {
          productId: product.id,
          orderId: order.id,
          displayName: order.customerName,
          rating,
          comment,
          businessName: businessName || null,
          role: role || null,
          isApproved: false,
        },
      });
    } catch (error) {
      if (
        error &&
        typeof error === "object" &&
        "code" in error &&
        error.code === "P2002"
      ) {
        return NextResponse.json(
          { error: "A review has already been submitted for this product and order." },
          { status: 409 },
        );
      }

      throw error;
    }

    const notificationSent = await sendTelegramNotification([
      "CUSTOMER REVIEW — PENDING APPROVAL",
      `Review: ${review.id}`,
      `Customer: ${order.customerName}`,
      ...(businessName ? [`Business: ${businessName}`] : []),
      ...(role ? [`Role: ${role}`] : []),
      `Product: ${product.name}`,
      `Rating: ${rating}/5`,
      ...(!moderationConfigured
        ? ["", "Telegram approval controls are not configured yet."]
        : []),
      "",
      comment,
    ].join("\n"), moderationConfigured ? {
      inline_keyboard: [[
        { text: "Approve", callback_data: `review:approve:${review.id}` },
        { text: "Reject", callback_data: `review:reject:${review.id}` },
      ]],
    } : undefined);

    if (!notificationSent) {
      console.error("Review saved but its Telegram moderation notification failed:", review.id);
    }

    return NextResponse.json(
      {
        message: !notificationSent
          ? "Your review was saved, but we couldn't notify our team. Please contact Milano Foods to confirm it can be reviewed."
          : moderationConfigured
            ? "Thank you. Your review was sent to our team and will appear after approval."
            : "Your review was sent to our team. Telegram approval controls still need setup; it will be published after admin approval.",
        notificationSent,
        moderationConfigured,
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("Product review submission error:", error);
    return NextResponse.json(
      { error: "Unable to submit your review. Please try again." },
      { status: 500 },
    );
  }
}
