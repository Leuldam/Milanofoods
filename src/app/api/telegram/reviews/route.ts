import { timingSafeEqual } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  answerTelegramCallback,
  getTelegramAdminIds,
  isTelegramReviewModerationConfigured,
  sendTelegramNotification,
  updateTelegramMessage,
} from "@/lib/telegram-notifications";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type TelegramCallbackQuery = {
  id: string;
  data: string;
  from: { id: number };
  message: {
    message_id: number;
    chat: { id: number | string };
    text?: string;
  };
};

type TelegramIncomingMessage = {
  from: { id: number };
  chat: { id: number | string };
  text: string;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function getIncomingMessage(value: unknown): TelegramIncomingMessage | null {
  if (!isRecord(value) || !isRecord(value.message)) return null;
  const message = value.message;
  const from = message.from;
  const chat = message.chat;

  if (
    !isRecord(from) ||
    !isRecord(chat) ||
    typeof from.id !== "number" ||
    (typeof chat.id !== "number" && typeof chat.id !== "string") ||
    typeof message.text !== "string"
  ) {
    return null;
  }

  return {
    from: { id: from.id },
    chat: { id: chat.id },
    text: message.text,
  };
}

function getCallbackQuery(value: unknown): TelegramCallbackQuery | null {
  if (!isRecord(value) || !isRecord(value.callback_query)) return null;
  const query = value.callback_query;
  const queryId = query.id;
  const data = query.data;
  const from = query.from;
  const message = query.message;
  if (!isRecord(from) || !isRecord(message) || !isRecord(message.chat)) return null;

  const senderId = from.id;
  const messageId = message.message_id;
  const chatId = message.chat.id;
  if (
    typeof queryId !== "string" ||
    typeof data !== "string" ||
    typeof senderId !== "number" ||
    typeof messageId !== "number" ||
    (typeof chatId !== "number" && typeof chatId !== "string")
  ) {
    return null;
  }

  return {
    id: queryId,
    data,
    from: { id: senderId },
    message: {
      message_id: messageId,
      chat: { id: chatId },
      ...(typeof message.text === "string" ? { text: message.text } : {}),
    },
  };
}

function isAuthorizedAdmin(chatId: number | string, adminId: number): boolean {
  const configuredChatId = process.env.TELEGRAM_CHAT_ID;
  const isConfiguredChat = String(chatId) === configuredChatId;
  const isPrivateChat = String(chatId) === String(adminId);

  return (
    getTelegramAdminIds().includes(String(adminId)) &&
    (isConfiguredChat || isPrivateChat)
  );
}

const ADMIN_MENU_BUTTONS = {
  newOrders: "New orders",
  approvedOrders: "Approved orders",
  contacts: "Contact inbox",
  pending: "Pending reviews",
  approved: "Approved reviews",
  rejected: "Rejected reviews",
  menu: "Milano Foods Management",
} as const;

type OrderListAction = "orders" | "new-orders" | "approved-orders";
type ReviewList = "pending" | "approved" | "rejected";
type AdminAction = OrderListAction | "contacts" | ReviewList | "menu";

const ADMIN_MENU_KEYBOARD = {
  keyboard: [
    [
      { text: ADMIN_MENU_BUTTONS.newOrders },
      { text: ADMIN_MENU_BUTTONS.approvedOrders },
    ],
    [
      { text: ADMIN_MENU_BUTTONS.contacts },
      { text: ADMIN_MENU_BUTTONS.pending },
    ],
    [
      { text: ADMIN_MENU_BUTTONS.approved },
      { text: ADMIN_MENU_BUTTONS.rejected },
    ],
    [
      { text: ADMIN_MENU_BUTTONS.menu },
    ],
  ],
  resize_keyboard: true,
  is_persistent: true,
  one_time_keyboard: false,
  input_field_placeholder: "Choose an admin section",
};

const ADMIN_BUTTON_ACTIONS: Record<string, AdminAction> = {
  [ADMIN_MENU_BUTTONS.newOrders]: "new-orders",
  [ADMIN_MENU_BUTTONS.approvedOrders]: "approved-orders",
  [ADMIN_MENU_BUTTONS.contacts]: "contacts",
  [ADMIN_MENU_BUTTONS.pending]: "pending",
  [ADMIN_MENU_BUTTONS.approved]: "approved",
  [ADMIN_MENU_BUTTONS.rejected]: "rejected",
  [ADMIN_MENU_BUTTONS.menu]: "menu",
};

const ADMIN_COMMAND_ACTIONS: Record<string, AdminAction> = {
  "/start": "menu",
  "/menu": "menu",
  "/orders": "orders",
  "/neworders": "new-orders",
  "/approvedorders": "approved-orders",
  "/contacts": "contacts",
  "/reviews": "pending",
  "/pending": "pending",
  "/approved": "approved",
  "/rejected": "rejected",
};

function getAdminAction(text: string): AdminAction | null {
  const trimmedText = text.trim();
  const command = trimmedText.split(/\s+/)[0].split("@")[0].toLowerCase();
  return ADMIN_BUTTON_ACTIONS[trimmedText] ?? ADMIN_COMMAND_ACTIONS[command] ?? null;
}

function getCallbackAdminAction(action: string): AdminAction | null {
  if (action === "reviews") return "pending";
  if (
    action === "menu" ||
    action === "orders" ||
    action === "new-orders" ||
    action === "approved-orders"
  ) {
    return action;
  }
  return null;
}

async function sendAdminMenu(chatId: number | string): Promise<boolean> {
  return sendTelegramNotification(
    [
      "Milano Foods Management",
      "",
      "Welcome to your admin dashboard.",
      "Manage new and confirmed orders, contact submissions, and customer reviews from one place.",
      "",
      "Choose a section from the menu below.",
    ].join("\n"),
    ADMIN_MENU_KEYBOARD,
    chatId,
  );
}

function formatOrderStatus(status: string): string {
  return status === "PENDING"
    ? "PENDING — awaiting staff confirmation"
    : status.replace(/_/g, " ");
}

function isOrderListAction(action: string | undefined): action is OrderListAction {
  return (
    action === "orders" ||
    action === "new-orders" ||
    action === "approved-orders"
  );
}

function getOrderDetailsKeyboard(
  action: OrderListAction,
  pendingOrderId?: string,
) {
  const sectionName =
    action === "new-orders"
      ? "New orders"
      : action === "approved-orders"
        ? "Approved orders"
        : "Recent orders";

  return {
    inline_keyboard: [
      ...(pendingOrderId
        ? [[
            {
              text: "Approve order",
              callback_data: `order:approve:${pendingOrderId}`,
            },
          ]]
        : []),
      [{ text: sectionName, callback_data: `admin:${action}` }],
      [{ text: "Admin menu", callback_data: "admin:menu" }],
    ],
  };
}

async function sendOrderList(
  action: OrderListAction,
  chatId: number | string,
): Promise<boolean> {
  const status =
    action === "new-orders"
      ? "PENDING"
      : action === "approved-orders"
        ? "CONFIRMED"
        : undefined;
  const orders = await prisma.order.findMany({
    ...(status ? { where: { status } } : {}),
    take: 5,
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      orderNumber: true,
      customerName: true,
      fulfillment: true,
      status: true,
      total: true,
      items: {
        take: 3,
        select: { productName: true, quantity: true },
      },
      _count: { select: { items: true } },
    },
  });

  const title =
    action === "new-orders"
      ? "🆕 New orders (PENDING)"
      : action === "approved-orders"
        ? "✅ Approved orders (CONFIRMED)"
        : "📦 Recent orders";

  const summaries = orders.map((order) => {
    const items = order.items
      .map((item) => `${item.productName.slice(0, 60)} × ${item.quantity}`)
      .join(", ");
    const extraItems = order._count.items - order.items.length;
    const itemSummary = [
      items || "No items",
      ...(extraItems > 0 ? [`+ ${extraItems} more`] : []),
    ].join(", ");

    return [
      `${order.orderNumber} · ${formatOrderStatus(order.status)}`,
      `Customer: ${order.customerName}`,
      `${order.fulfillment === "PICKUP" ? "Pickup" : "Delivery"} · ${order.total.toFixed(2)} ETB`,
      `Items: ${itemSummary}`,
    ].join("\n");
  });

  if (orders.length === 0) {
    return sendTelegramNotification(
      action === "new-orders"
        ? "🆕 No new orders are waiting for confirmation."
        : action === "approved-orders"
          ? "✅ No confirmed orders yet."
          : "📦 No orders have been placed yet.",
      ADMIN_MENU_KEYBOARD,
      chatId,
    );
  }

  return sendTelegramNotification(
    `${title}\n\n${summaries.join("\n\n")}\n\nTap an order below to view its details.`,
    {
      inline_keyboard: [
        ...orders.map((order) => [
          {
            text: `View ${order.orderNumber}`,
            callback_data: `order:view:${order.id}:${action}`,
          },
        ]),
        [{ text: "Admin menu", callback_data: "admin:menu" }],
      ],
    },
    chatId,
  );
}

async function sendOrderDetails(
  orderId: string,
  listAction: OrderListAction,
  chatId: number | string,
): Promise<boolean> {
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    select: {
      orderNumber: true,
      customerName: true,
      customerPhone: true,
      customerEmail: true,
      company: true,
      fulfillment: true,
      city: true,
      deliveryAddress: true,
      pickupLocation: true,
      paymentPreference: true,
      paymentStatus: true,
      paidAmount: true,
      notes: true,
      status: true,
      subtotal: true,
      deliveryFee: true,
      total: true,
      assignedStaff: true,
      createdAt: true,
      paymentProof: { select: { uploadedAt: true } },
      items: {
        select: {
          productName: true,
          productSize: true,
          quantity: true,
          unitPrice: true,
          lineTotal: true,
        },
      },
    },
  });

  if (!order) {
    return sendTelegramNotification(
      "That order could not be found. It may have been removed.",
      getOrderDetailsKeyboard(listAction),
      chatId,
    );
  }

  const itemLines = order.items.map((item, index) => {
    const size = item.productSize ? ` (${item.productSize})` : "";
    return `${index + 1}. ${item.productName}${size} — ${item.quantity} × ${item.unitPrice.toFixed(2)} ETB = ${item.lineTotal.toFixed(2)} ETB`;
  });
  const fulfillmentDetails =
    order.fulfillment === "DELIVERY"
      ? [
          `City: ${order.city || "Not provided"}`,
          `Delivery address: ${order.deliveryAddress || "Not provided"}`,
        ]
      : [`Pickup location: ${order.pickupLocation || "Not provided"}`];
  const text = [
    `📦 Order ${order.orderNumber}`,
    `Created: ${order.createdAt.toLocaleString("en-GB", { timeZone: "Africa/Addis_Ababa" })}`,
    `Status: ${formatOrderStatus(order.status)}`,
    "",
    `Customer: ${order.customerName}`,
    `Phone: ${order.customerPhone}`,
    ...(order.customerEmail ? [`Email: ${order.customerEmail}`] : []),
    ...(order.company ? [`Company: ${order.company}`] : []),
    `Fulfillment: ${order.fulfillment === "PICKUP" ? "Pickup" : "Delivery"}`,
    ...fulfillmentDetails,
    "",
    `Payment method: ${order.paymentPreference}`,
    `Payment status: ${order.paymentStatus.replace(/_/g, " ")}`,
    `Paid: ${order.paidAmount.toFixed(2)} ETB`,
    `Payment proof: ${order.paymentProof ? "Uploaded" : "Not uploaded"}`,
    "",
    `Subtotal: ${order.subtotal.toFixed(2)} ETB`,
    `Delivery fee: ${order.deliveryFee.toFixed(2)} ETB`,
    `Total: ${order.total.toFixed(2)} ETB`,
    "",
    "Items:",
    ...(itemLines.length > 0 ? itemLines : ["No items"]),
    ...(order.notes ? ["", `Notes: ${order.notes}`] : []),
    ...(order.assignedStaff ? [`Assigned staff: ${order.assignedStaff}`] : []),
  ].join("\n");

  return sendTelegramNotification(
    text,
    getOrderDetailsKeyboard(
      listAction,
      order.status === "PENDING" ? orderId : undefined,
    ),
    chatId,
  );
}

async function approvePendingOrder(
  orderId: string,
  adminId: number,
): Promise<{ approved: boolean; orderNumber: string | null }> {
  return prisma.$transaction(async (tx) => {
    const order = await tx.order.findUnique({
      where: { id: orderId },
      select: { orderNumber: true },
    });
    if (!order) return { approved: false, orderNumber: null };

    const updated = await tx.order.updateMany({
      where: { id: orderId, status: "PENDING" },
      data: { status: "CONFIRMED" },
    });
    if (updated.count === 0) {
      return { approved: false, orderNumber: order.orderNumber };
    }

    await tx.orderStatusHistory.create({
      data: {
        orderId,
        status: "CONFIRMED",
        changedBy: `Telegram admin ${adminId}`,
        notes: "Order approved from the Telegram admin menu",
      },
    });

    return { approved: true, orderNumber: order.orderNumber };
  });
}

async function sendReviewList(
  status: ReviewList,
  chatId: number | string,
): Promise<boolean> {
  const where =
    status === "pending"
      ? { isApproved: false, isRejected: false, orderId: { not: null } }
      : status === "approved"
        ? { isApproved: true, isRejected: false, orderId: { not: null } }
        : { isRejected: true, orderId: { not: null } };
  const reviews = await prisma.productReview.findMany({
    where,
    take: 5,
    orderBy: { createdAt: "desc" },
    include: {
      product: { select: { name: true } },
      order: { select: { orderNumber: true } },
    },
  });

  if (reviews.length === 0) {
    const emptyMessages: Record<ReviewList, string> = {
      pending: "⭐ No pending reviews.",
      approved: "✅ No approved reviews yet.",
      rejected: "🚫 No rejected reviews.",
    };
    return sendTelegramNotification(
      emptyMessages[status],
      ADMIN_MENU_KEYBOARD,
      chatId,
    );
  }

  let allNotificationsSent = true;
  const statusLabels: Record<ReviewList, string> = {
    pending: "PENDING",
    approved: "APPROVED",
    rejected: "REJECTED",
  };
  const statusDescriptions: Record<ReviewList, string> = {
    pending: "Awaiting approval.",
    approved: "Approved and visible on the website.",
    rejected: "Rejected and hidden from the website.",
  };
  for (const review of reviews) {
    const sent = await sendTelegramNotification(
      [
        `⭐ CUSTOMER REVIEW · ${statusLabels[status]}`,
        `Customer: ${review.displayName}`,
        ...(review.order ? [`Order: ${review.order.orderNumber}`] : []),
        `Product: ${review.product.name}`,
        `Rating: ${review.rating}/5`,
        `Status: ${statusDescriptions[status]}`,
        "",
        review.comment,
      ].join("\n"),
      status === "pending"
        ? {
            inline_keyboard: [[
              { text: "Approve", callback_data: `review:approve:${review.id}` },
              { text: "Reject", callback_data: `review:reject:${review.id}` },
            ]],
          }
        : ADMIN_MENU_KEYBOARD,
      chatId,
    );
    if (!sent) allNotificationsSent = false;
  }

  const summarySent = await sendTelegramNotification(
    `Showing ${reviews.length} ${status} ${reviews.length === 1 ? "review" : "reviews"}.`,
    ADMIN_MENU_KEYBOARD,
    chatId,
  );
  return allNotificationsSent && summarySent;
}

async function sendContactInbox(chatId: number | string): Promise<boolean> {
  const inquiries = await prisma.contactInquiry.findMany({
    take: 5,
    orderBy: { createdAt: "desc" },
    select: {
      name: true,
      phone: true,
      email: true,
      inquiryType: true,
      meetingType: true,
      preferredDate: true,
      message: true,
      createdAt: true,
    },
  });

  if (inquiries.length === 0) {
    return sendTelegramNotification(
      "📨 No contact form submissions yet.",
      ADMIN_MENU_KEYBOARD,
      chatId,
    );
  }

  let allNotificationsSent = true;
  for (let index = 0; index < inquiries.length; index += 1) {
    const inquiry = inquiries[index];
    const message = inquiry.message.trim();
    const excerpt = message.slice(0, 500);
    const sent = await sendTelegramNotification(
      [
        `📨 CONTACT SUBMISSION ${index + 1}/${inquiries.length}`,
        `Received: ${inquiry.createdAt.toLocaleString("en-GB", { timeZone: "Africa/Addis_Ababa" })}`,
        `Name: ${inquiry.name}`,
        `Phone: ${inquiry.phone}`,
        ...(inquiry.email ? [`Email: ${inquiry.email}`] : []),
        `Type: ${inquiry.meetingType ? `${inquiry.inquiryType} · ${inquiry.meetingType}` : inquiry.inquiryType}`,
        ...(inquiry.preferredDate ? [`Preferred date: ${inquiry.preferredDate}`] : []),
        ...(excerpt
          ? ["", "Message:", `${excerpt}${message.length > excerpt.length ? "…" : ""}`]
          : []),
      ].join("\n"),
      ADMIN_MENU_KEYBOARD,
      chatId,
    );
    if (!sent) allNotificationsSent = false;
  }

  return allNotificationsSent;
}

async function sendAdminAction(
  action: AdminAction,
  chatId: number | string,
): Promise<boolean> {
  switch (action) {
    case "menu":
      return sendAdminMenu(chatId);
    case "orders":
    case "new-orders":
    case "approved-orders":
      return sendOrderList(action, chatId);
    case "contacts":
      return sendContactInbox(chatId);
    case "pending":
    case "approved":
    case "rejected":
      return sendReviewList(action, chatId);
  }
}

function hasValidWebhookSecret(request: NextRequest): boolean {
  const expected = process.env.TELEGRAM_WEBHOOK_SECRET;
  const provided = request.headers.get("x-telegram-bot-api-secret-token");
  if (!expected || !provided) return false;

  const expectedBuffer = Buffer.from(expected);
  const providedBuffer = Buffer.from(provided);
  return (
    expectedBuffer.length === providedBuffer.length &&
    timingSafeEqual(expectedBuffer, providedBuffer)
  );
}

export async function GET() {
  const configured = isTelegramReviewModerationConfigured();
  return NextResponse.json(
    { ok: configured },
    { status: configured ? 200 : 503 },
  );
}

export async function POST(request: NextRequest) {
  if (!isTelegramReviewModerationConfigured()) {
    return NextResponse.json({ error: "Telegram review moderation is not configured." }, { status: 503 });
  }
  if (!hasValidWebhookSecret(request)) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  let update: unknown;
  try {
    update = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid Telegram update." }, { status: 400 });
  }

  const message = getIncomingMessage(update);
  if (message) {
    if (!isAuthorizedAdmin(message.chat.id, message.from.id)) {
      return NextResponse.json({ ok: true });
    }

    const action = getAdminAction(message.text);
    if (!action) return NextResponse.json({ ok: true });

    try {
      const sent = await sendAdminAction(action, message.chat.id);
      if (!sent) {
        console.error("Telegram admin menu response could not be sent.", { action });
      }
    } catch (error) {
      console.error("Telegram admin menu action failed:", error);
      const errorMessageSent = await sendTelegramNotification(
        "Sorry, I couldn't load that section. Please try again.",
        ADMIN_MENU_KEYBOARD,
        message.chat.id,
      );
      if (!errorMessageSent) {
        console.error("Telegram could not send the admin menu error message.");
      }
    }

    return NextResponse.json({ ok: true });
  }

  const callback = getCallbackQuery(update);
  if (!callback) return NextResponse.json({ ok: true });

  if (!isAuthorizedAdmin(callback.message.chat.id, callback.from.id)) {
    await answerTelegramCallback(callback.id, "You are not allowed to moderate reviews.");
    return NextResponse.json({ ok: true });
  }

  const approveOrderMatch = /^order:approve:([A-Za-z0-9_-]+)$/.exec(callback.data);
  if (approveOrderMatch) {
    const [, orderId] = approveOrderMatch;

    try {
      const result = await approvePendingOrder(orderId, callback.from.id);
      if (!result.approved) {
        const callbackAnswered = await answerTelegramCallback(
          callback.id,
          "This order is no longer pending.",
        );
        const messageUpdated = await updateTelegramMessage(
          callback.message.chat.id,
          callback.message.message_id,
          result.orderNumber
            ? `Order ${result.orderNumber} is no longer pending. No changes were made.`
            : "This order could not be found. No changes were made.",
          getOrderDetailsKeyboard("orders"),
        );
        if (!callbackAnswered || !messageUpdated) {
          console.error("Telegram could not finish the stale order approval response.", {
            orderId,
            callbackAnswered,
            messageUpdated,
          });
        }
        return NextResponse.json({ ok: true });
      }

      const callbackAnswered = await answerTelegramCallback(
        callback.id,
        "Order approved.",
      );
      const messageUpdated = await updateTelegramMessage(
        callback.message.chat.id,
        callback.message.message_id,
        `✅ Order ${result.orderNumber} approved.\nStatus: CONFIRMED.`,
        getOrderDetailsKeyboard("approved-orders"),
      );
      if (!callbackAnswered || !messageUpdated) {
        console.error("Order approval succeeded but Telegram could not update the message.", {
          orderId,
          callbackAnswered,
          messageUpdated,
        });
      }
    } catch (error) {
      console.error("Telegram order approval failed:", error);
      const callbackAnswered = await answerTelegramCallback(
        callback.id,
        "Could not approve this order.",
      );
      const errorMessageSent = await sendTelegramNotification(
        "Sorry, I couldn't approve that order. Please try again.",
        getOrderDetailsKeyboard("new-orders"),
        callback.message.chat.id,
      );
      if (!callbackAnswered || !errorMessageSent) {
        console.error("Telegram could not report the order approval failure.", {
          orderId,
          callbackAnswered,
          errorMessageSent,
        });
      }
    }

    return NextResponse.json({ ok: true });
  }

  const orderMatch =
    /^order:view:([A-Za-z0-9_-]+)(?::(orders|new-orders|approved-orders))?$/.exec(
      callback.data,
    );
  if (orderMatch) {
    const [, orderId] = orderMatch;
    const listAction = isOrderListAction(orderMatch[2])
      ? orderMatch[2]
      : "orders";
    const callbackAnswered = await answerTelegramCallback(
      callback.id,
      "Loading order details.",
    );
    if (!callbackAnswered) {
      console.error("Telegram could not acknowledge the order details request.", {
        orderId,
      });
    }

    try {
      const sent = await sendOrderDetails(
        orderId,
        listAction,
        callback.message.chat.id,
      );
      if (!sent) {
        console.error("Telegram could not send order details.", { orderId });
      }
    } catch (error) {
      console.error("Telegram order details request failed:", error);
      const errorMessageSent = await sendTelegramNotification(
        "Sorry, I couldn't load that order. Please try again.",
        getOrderDetailsKeyboard(listAction),
        callback.message.chat.id,
      );
      if (!errorMessageSent) {
        console.error("Telegram could not send the order details error message.", {
          orderId,
        });
      }
    }

    return NextResponse.json({ ok: true });
  }

  const adminActionMatch =
    /^admin:(menu|orders|new-orders|approved-orders|reviews)$/.exec(callback.data);
  if (adminActionMatch) {
    const [, legacyAction] = adminActionMatch;
    const adminAction = getCallbackAdminAction(legacyAction);
    if (!adminAction) return NextResponse.json({ ok: true });
    const callbackAnswered = await answerTelegramCallback(
      callback.id,
      adminAction === "menu" ? "Opening menu." : "Loading section.",
    );

    try {
      const sent = await sendAdminAction(
        adminAction,
        callback.message.chat.id,
      );

      if (!sent) {
        console.error("Telegram admin menu response could not be sent.", {
          action: adminAction,
        });
      }
      if (!callbackAnswered || !sent) {
        console.error("Telegram could not fully handle the admin menu action.", {
          action: adminAction,
          callbackAnswered,
          sent,
        });
      }
    } catch (error) {
      console.error("Telegram admin menu action failed:", error);
      const errorMessageSent = await sendTelegramNotification(
        "Sorry, I couldn't load that section. Please try again.",
        ADMIN_MENU_KEYBOARD,
        callback.message.chat.id,
      );
      if (!errorMessageSent) {
        console.error("Telegram could not send the admin menu error message.");
      }
    }

    return NextResponse.json({ ok: true });
  }

  const match = /^review:(approve|reject):([A-Za-z0-9_-]+)$/.exec(callback.data);
  if (!match) {
    await answerTelegramCallback(callback.id, "This review action is invalid.");
    return NextResponse.json({ ok: true });
  }

  const [, action, reviewId] = match;
  try {
    const result =
      action === "approve"
        ? await prisma.productReview.updateMany({
            where: { id: reviewId, isApproved: false, isRejected: false },
            data: { isApproved: true },
          })
        : await prisma.productReview.updateMany({
            where: { id: reviewId, isApproved: false, isRejected: false },
            data: { isRejected: true },
          });

    if (result.count === 0) {
      const callbackAnswered = await answerTelegramCallback(
        callback.id,
        "This review was already handled or no longer exists.",
      );
      const messageUpdated = await updateTelegramMessage(
        callback.message.chat.id,
        callback.message.message_id,
        `${callback.message.text || `Review ${reviewId}`}\n\nStatus: Already handled.`,
      );
      if (!callbackAnswered || !messageUpdated) {
        console.error("Telegram could not finish the already-handled review response.", {
          reviewId,
          callbackAnswered,
          messageUpdated,
        });
      }
      return NextResponse.json({ ok: true });
    }

    const decision = action === "approve"
      ? "Approved — now visible on the website."
      : "Rejected — hidden from the website.";
    const callbackAnswered = await answerTelegramCallback(callback.id, decision);
    const messageUpdated = await updateTelegramMessage(
      callback.message.chat.id,
      callback.message.message_id,
      `${callback.message.text || `Review ${reviewId}`}\n\nStatus: ${decision}`,
    );

    if (!callbackAnswered || !messageUpdated) {
      console.error("Review moderation succeeded but Telegram could not fully update the message.", {
        reviewId,
        action,
        callbackAnswered,
        messageUpdated,
      });
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Telegram review moderation failed:", error);
    return NextResponse.json({ error: "Unable to moderate this review." }, { status: 500 });
  }
}
