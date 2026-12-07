type TelegramInlineKeyboard = {
  inline_keyboard: Array<Array<{ text: string; callback_data: string }>>;
};

type TelegramReplyKeyboard = {
  keyboard: Array<Array<{ text: string }>>;
  resize_keyboard?: boolean;
  is_persistent?: boolean;
  one_time_keyboard?: boolean;
  input_field_placeholder?: string;
};

type TelegramReplyMarkup = TelegramInlineKeyboard | TelegramReplyKeyboard;

async function callTelegramMethod(
  method: string,
  payload: Record<string, unknown>,
): Promise<boolean> {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  if (!token) return false;

  try {
    const response = await fetch(`https://api.telegram.org/bot${token}/${method}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(8000),
    });
    const result = (await response.json()) as { ok?: boolean; description?: string };
    if (!response.ok || result.ok !== true) {
      console.error(`Telegram ${method} failed:`, result.description || response.status);
      return false;
    }

    return true;
  } catch (error) {
    console.error(`Telegram ${method} request failed:`, error);
    return false;
  }
}

export function isTelegramReviewModerationConfigured(): boolean {
  const secret = process.env.TELEGRAM_WEBHOOK_SECRET || "";
  const adminIds = (process.env.TELEGRAM_REVIEW_ADMIN_IDS || "")
    .split(",")
    .map((id) => id.trim())
    .filter((id) => /^\d+$/.test(id));

  return Boolean(
    process.env.TELEGRAM_BOT_TOKEN &&
      process.env.TELEGRAM_CHAT_ID &&
      /^[A-Za-z0-9_-]{1,256}$/.test(secret) &&
      adminIds.length > 0,
  );
}

/**
 * Sends a Telegram message to the configured chat. Never throws.
 */
export async function sendTelegramNotification(
  text: string,
  replyMarkup?: TelegramReplyMarkup,
): Promise<boolean> {
  const chatId = process.env.TELEGRAM_CHAT_ID;
  if (!chatId) return false;

  return callTelegramMethod("sendMessage", {
    chat_id: chatId,
    text,
    ...(replyMarkup ? { reply_markup: replyMarkup } : {}),
  });
}

export async function answerTelegramCallback(
  callbackQueryId: string,
  text: string,
): Promise<boolean> {
  return callTelegramMethod("answerCallbackQuery", {
    callback_query_id: callbackQueryId,
    text,
  });
}

export async function updateTelegramReviewMessage(
  chatId: number | string,
  messageId: number,
  text: string,
): Promise<boolean> {
  return callTelegramMethod("editMessageText", {
    chat_id: chatId,
    message_id: messageId,
    text,
    reply_markup: { inline_keyboard: [] },
  });
}
