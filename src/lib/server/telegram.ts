import type { PublicLocale } from "@/lib/i18n/config";
import { getBooleanEnv, getOptionalEnv } from "@/lib/server/env";

type TelegramLeadType = "callback" | "booking";

interface TelegramLeadPayload {
  inquiryId: number;
  type: TelegramLeadType;
  venueName: string;
  phone: string;
  name?: string | null;
  guests?: string | null;
  eventDate?: string | null;
  sourcePath?: string | null;
  createdAt: string;
}

interface TelegramChatMessagePayload {
  conversationId: string;
  chatMessageId: number;
  text: string;
  phone: string;
  name?: string | null;
  locale: PublicLocale;
  sourcePath?: string | null;
  createdAt: string;
}

export interface TelegramIncomingReply {
  messageId: string;
  replyToMessageId: string;
  text: string;
  senderId: string;
  senderName: string;
  sentAt: Date;
}

interface TelegramWebhookUser {
  id: number;
  is_bot?: boolean;
  first_name?: string;
  last_name?: string;
  username?: string;
}

interface TelegramWebhookChat {
  id: number | string;
  type: string;
}

interface TelegramWebhookMessage {
  message_id: number;
  message_thread_id?: number;
  date: number;
  text?: string;
  caption?: string;
  chat?: TelegramWebhookChat;
  from?: TelegramWebhookUser;
  reply_to_message?: { message_id: number };
}

interface TelegramWebhookUpdate {
  update_id?: number;
  message?: TelegramWebhookMessage;
  edited_message?: TelegramWebhookMessage;
}

function escapeTelegramHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

function getConfiguredChatId() {
  return getOptionalEnv("TELEGRAM_CHAT_ID");
}

function getWebhookSecret() {
  return getOptionalEnv("TELEGRAM_WEBHOOK_SECRET");
}

function getThreadId() {
  const raw = getOptionalEnv("TELEGRAM_MESSAGE_THREAD_ID");
  if (!raw) return null;
  const n = Number(raw);
  return Number.isInteger(n) && n > 0 ? n : null;
}

function getAllowedUserIds() {
  const raw = getOptionalEnv("TELEGRAM_ALLOWED_USER_IDS");
  if (!raw) return null;
  const ids = raw.split(",").map((x) => x.trim()).filter(Boolean);
  return ids.length > 0 ? new Set(ids) : null;
}

function isLeadTypeEnabled(type: TelegramLeadType) {
  if (type === "callback") {
    return getBooleanEnv("TELEGRAM_NOTIFY_CALLBACKS", true);
  }
  return getBooleanEnv("TELEGRAM_NOTIFY_BOOKINGS", true);
}

function formatSourcePath(sourcePath?: string | null) {
  if (!sourcePath) return "Saytdan";
  if (sourcePath === "lead-popup") return "Bosh sahifa (pop-up forma)";
  if (sourcePath === "/uz" || sourcePath === "/ru") return "Bosh sahifa";
  if (sourcePath.includes("/joylar/") || sourcePath.includes("/venues/")) {
    return "Joy sahifasi";
  }
  if (sourcePath.includes("/services")) return "Xizmatlar sahifasi";
  return sourcePath;
}

function formatLeadTitle(type: TelegramLeadType) {
  return type === "booking" ? "Yangi bron so‘rovi" : "Yangi qo‘ng‘iroq so‘rovi";
}

function getLocaleLabel(locale: PublicLocale) {
  return locale === "uz" ? "O‘zbekcha" : "Ruscha";
}

function buildLeadMessage(payload: TelegramLeadPayload) {
  const lines = [
    `<b>${formatLeadTitle(payload.type)}</b>`,
    "",
    `<b>Telefon:</b> <code>${escapeTelegramHtml(payload.phone)}</code>`,
  ];
  if (payload.name) {
    lines.push(`<b>Ismi:</b> ${escapeTelegramHtml(payload.name)}`);
  }
  if (payload.venueName && payload.venueName !== "AI chat lead") {
    lines.push(`<b>Qiziqqan joy:</b> ${escapeTelegramHtml(payload.venueName)}`);
  } else if (payload.sourcePath === "lead-popup") {
    lines.push("<b>Manba:</b> Bosh sahifa (pop-up forma)");
  } else {
    lines.push("<b>Manba:</b> Chat orqali lead");
  }
  if (payload.guests) {
    lines.push(`<b>Mehmonlar soni:</b> ${escapeTelegramHtml(payload.guests)}`);
  }
  if (payload.eventDate) {
    lines.push(`<b>Tadbir sanasi:</b> ${escapeTelegramHtml(payload.eventDate)}`);
  }
  if (payload.sourcePath) {
    lines.push(
      `<b>Qayerdan yozdi:</b> ${escapeTelegramHtml(formatSourcePath(payload.sourcePath))}`
    );
  }
  lines.push(`<b>Kelgan vaqti:</b> ${escapeTelegramHtml(payload.createdAt)}`);
  lines.push("");
  lines.push(`<i>Ichki ID: #${payload.inquiryId}</i>`);
  return lines.join("\n");
}

function buildChatMessage(payload: TelegramChatMessagePayload) {
  const lines = [
    "<b>Chat xabari</b>",
    "",
    `<b>Telefon:</b> <code>${escapeTelegramHtml(payload.phone)}</code>`,
  ];
  if (payload.name) {
    lines.push(`<b>Ismi:</b> ${escapeTelegramHtml(payload.name)}`);
  }
  lines.push(`<b>Til:</b> ${escapeTelegramHtml(getLocaleLabel(payload.locale))}`);
  if (payload.sourcePath) {
    lines.push(
      `<b>Qayerdan:</b> ${escapeTelegramHtml(formatSourcePath(payload.sourcePath))}`
    );
  }
  lines.push("");
  lines.push("<b>Mijoz xabari:</b>");
  lines.push(escapeTelegramHtml(payload.text));
  lines.push("");
  lines.push(
    `<i>Javob berish uchun shu xabarga <b>reply</b> qiling. Ichki ID: chat #${payload.chatMessageId}</i>`
  );
  return lines.join("\n");
}

async function sendTelegramHtmlMessage(text: string) {
  const botToken = getOptionalEnv("TELEGRAM_BOT_TOKEN");
  const chatId = getConfiguredChatId();
  if (!botToken || !chatId) {
    throw new Error("TELEGRAM_NOT_CONFIGURED");
  }
  const threadId = getThreadId();
  const res = await fetch(
    `https://api.telegram.org/bot${botToken}/sendMessage`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: chatId,
        text,
        parse_mode: "HTML",
        disable_web_page_preview: true,
        ...(threadId ? { message_thread_id: threadId } : {}),
      }),
    }
  );
  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Telegram API returned ${res.status}: ${body}`);
  }
  const body = (await res.json()) as { result?: { message_id?: number } };
  return body.result?.message_id ? String(body.result.message_id) : null;
}

export async function sendTelegramLeadNotification(payload: TelegramLeadPayload) {
  if (!getBooleanEnv("TELEGRAM_LEAD_NOTIFICATIONS_ENABLED", false)) {
    return null;
  }
  if (!isLeadTypeEnabled(payload.type)) return null;
  if (!getOptionalEnv("TELEGRAM_BOT_TOKEN") || !getOptionalEnv("TELEGRAM_CHAT_ID")) {
    console.warn("Telegram notifications enabled but bot/chat id missing.");
    return null;
  }
  return sendTelegramHtmlMessage(buildLeadMessage(payload));
}

export async function sendTelegramChatNotification(
  payload: TelegramChatMessagePayload
) {
  if (!getBooleanEnv("TELEGRAM_CHAT_WIDGET_NOTIFICATIONS_ENABLED", true)) {
    return null;
  }
  if (!getOptionalEnv("TELEGRAM_BOT_TOKEN") || !getOptionalEnv("TELEGRAM_CHAT_ID")) {
    return null;
  }
  return sendTelegramHtmlMessage(buildChatMessage(payload));
}

export function validateTelegramWebhookRequest(request: Request) {
  const expected = getWebhookSecret();
  if (!expected) return true;
  return request.headers.get("x-telegram-bot-api-secret-token") === expected;
}

function normalizeTelegramText(message: TelegramWebhookMessage) {
  const text = (message.text ?? message.caption ?? "").trim();
  return text ? text.slice(0, 2000) : null;
}

function formatTelegramSenderName(user?: TelegramWebhookUser) {
  if (!user) return "Telegram manager";
  const full = [user.first_name, user.last_name]
    .filter((v): v is string => typeof v === "string" && v.trim().length > 0)
    .join(" ")
    .trim();
  if (full) return user.username ? `${full} (@${user.username})` : full;
  if (user.username) return `@${user.username}`;
  return `Telegram user ${user.id}`;
}

export function getTelegramIncomingReply(
  update: TelegramWebhookUpdate
): TelegramIncomingReply | null {
  const message = update.message ?? update.edited_message ?? null;
  if (!message?.chat || !message.from || message.from.is_bot) return null;

  const configuredChatId = getConfiguredChatId();
  if (!configuredChatId || String(message.chat.id) !== configuredChatId) {
    return null;
  }

  const configuredThreadId = getThreadId();
  if (configuredThreadId && message.message_thread_id !== configuredThreadId) {
    return null;
  }

  const allowedUserIds = getAllowedUserIds();
  if (allowedUserIds && !allowedUserIds.has(String(message.from.id))) {
    return null;
  }

  const replyToMessageId = message.reply_to_message?.message_id;
  const text = normalizeTelegramText(message);
  if (!replyToMessageId || !text) return null;

  return {
    messageId: String(message.message_id),
    replyToMessageId: String(replyToMessageId),
    text,
    senderId: String(message.from.id),
    senderName: formatTelegramSenderName(message.from),
    sentAt: new Date(message.date * 1000),
  };
}
