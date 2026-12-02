/**
 * Sends a plain notification message to the Milano Foods Telegram chat.
 * Requires TELEGRAM_BOT_TOKEN and TELEGRAM_CHAT_ID. Never throws.
 */
export async function sendTelegramNotification(text: string): Promise<boolean> {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;

  if (!token || !chatId) {
    return false;
  }

  try {
    const response = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: chatId, text }),
      signal: AbortSignal.timeout(8000),
    });
    const result = (await response.json()) as { ok?: boolean; description?: string };
    if (!response.ok || result.ok !== true) {
      console.error("Telegram notification failed:", result.description || response.status);
      return false;
    }

    return true;
  } catch (error) {
    console.error("Telegram notification could not be delivered:", error);
    return false;
  }
}
