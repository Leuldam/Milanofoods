import { timingSafeEqual } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  answerTelegramCallback,
  isTelegramReviewModerationConfigured,
  updateTelegramReviewMessage,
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

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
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

  const callback = getCallbackQuery(update);
  if (!callback) return NextResponse.json({ ok: true });

  const configuredChatId = process.env.TELEGRAM_CHAT_ID;
  const adminIds = (process.env.TELEGRAM_REVIEW_ADMIN_IDS || "")
    .split(",")
    .map((id) => id.trim());
  if (
    String(callback.message.chat.id) !== configuredChatId ||
    !adminIds.includes(String(callback.from.id))
  ) {
    await answerTelegramCallback(callback.id, "You are not allowed to moderate reviews.");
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
            where: { id: reviewId, isApproved: false },
            data: { isApproved: true },
          })
        : await prisma.productReview.deleteMany({
            where: { id: reviewId, isApproved: false },
          });

    if (result.count === 0) {
      await answerTelegramCallback(callback.id, "This review was already handled or no longer exists.");
      if (callback.message.text) {
        await updateTelegramReviewMessage(
          callback.message.chat.id,
          callback.message.message_id,
          `${callback.message.text}\n\nStatus: Already handled.`,
        );
      }
      return NextResponse.json({ ok: true });
    }

    const decision = action === "approve" ? "Review approved and published." : "Review rejected.";
    const callbackAnswered = await answerTelegramCallback(callback.id, decision);
    const messageUpdated = await updateTelegramReviewMessage(
      callback.message.chat.id,
      callback.message.message_id,
      `${callback.message.text || `Review ${reviewId}`}\n\nStatus: ${action === "approve" ? "Approved and published" : "Rejected"}.`,
    );
    if (!callbackAnswered || !messageUpdated) {
      console.error("Review moderation succeeded but Telegram could not update the notification.", {
        reviewId,
        action,
      });
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Telegram review moderation failed:", error);
    return NextResponse.json({ error: "Unable to moderate this review." }, { status: 500 });
  }
}
