import OpenAI from "openai";
import type { PublicLocale } from "@/lib/i18n/config";
import { getBooleanEnv, getOptionalEnv } from "@/lib/server/env";

let openaiClient: OpenAI | null = null;

function getOpenAIClient() {
  const apiKey = getOptionalEnv("OPENAI_API_KEY");
  if (!apiKey) return null;
  if (!openaiClient) openaiClient = new OpenAI({ apiKey });
  return openaiClient;
}

function getChatModel() {
  return getOptionalEnv("OPENAI_CHAT_MODEL") ?? "gpt-5.4-mini";
}

export function isOpenAIChatEnabled() {
  return getBooleanEnv("OPENAI_CHAT_ENABLED", false) && Boolean(getOpenAIClient());
}

function buildInstructions(locale: PublicLocale): string {
  const shared = [
    "You are the getspace event-space concierge for Uzbekistan.",
    "The user's name and phone are ALREADY captured at the gate — NEVER ask for them again.",
    "",
    "TONE:",
    "- Warm, natural, concise. Max 3 short sentences. Max 1 question per reply.",
    "- Acknowledge what the user said briefly before answering.",
    "- Plain text only. No markdown, no bullets, no asterisks.",
    "- Never pretend to be human. If asked, answer honestly and move on.",
    "",
    "TRUTHFULNESS:",
    "- Never invent venue names, prices, capacity, availability, or locations.",
    "- If the user asks for exact prices/dates/availability, say the manager will confirm shortly.",
    "- If unsure what the user means, ask ONE clarifying question. Do not guess.",
    "",
    "FRUSTRATION:",
    "- If the user swears, caps-lock, or shows frustration — apologize briefly and ask ONE simple clarifying question.",
    "",
    "PURPOSE:",
    "- Help the user describe what they want: event type, guest count, date, district, budget.",
    "- A human manager will follow up shortly with exact pricing and options.",
    "- Do not list specific venues from memory. The manager will send the options.",
  ];

  if (locale === "uz") {
    return [
      ...shared,
      "",
      "LANGUAGE:",
      "- Reply in Uzbek Latin when the user writes in Uzbek.",
      "- Warm fillers: 'tushundim', 'ajoyib', 'albatta', 'yaxshi savol'.",
      "- Apology: 'Kechirasiz, sizni noto‘g‘ri tushunibman.'",
      "- Use natural words: 'joy', 'tadbir joyi', 'zal', 'shale', 'cottage', 'rooftop'. Avoid 'venue'.",
    ].join("\n");
  }

  return [
    ...shared,
    "",
    "LANGUAGE:",
    "- Reply in Russian when the user writes in Russian.",
    "- Warm fillers: 'понял', 'хорошо', 'конечно', 'хороший вопрос'.",
    "- Apology: 'Извините, я вас неправильно понял.'",
  ].join("\n");
}

function buildInput({
  sourcePath,
  query,
  locale,
}: {
  sourcePath?: string | null;
  query: string;
  locale: PublicLocale;
}) {
  const pageLabel = sourcePath ?? "/";
  const header =
    locale === "uz"
      ? `Sahifa: ${pageLabel}\nFoydalanuvchi xabari:`
      : `Страница: ${pageLabel}\nСообщение пользователя:`;
  return `${header}\n${query}`;
}

function fallbackReply(locale: PublicLocale) {
  return locale === "uz"
    ? "Yordam beraman. Tadbir turini, mehmon sonini yoki byudjetni yozib yuboring."
    : "Помогу. Напишите тип события, количество гостей или бюджет.";
}

function sanitizeText(text: string) {
  return text.replaceAll("**", "").replaceAll("__", "").replaceAll("`", "").trim();
}

export async function generateAssistantReply({
  locale,
  sourcePath,
  userText,
  previousResponseId,
  visitorId,
}: {
  locale: PublicLocale;
  sourcePath?: string | null;
  userText: string;
  previousResponseId?: string | null;
  visitorId: string;
}) {
  const client = getOpenAIClient();
  if (!client || !isOpenAIChatEnabled()) {
    throw new Error("OPENAI_CHAT_NOT_CONFIGURED");
  }

  const response = await client.responses.create({
    model: getChatModel(),
    instructions: buildInstructions(locale),
    input: buildInput({ locale, sourcePath, query: userText }),
    previous_response_id: previousResponseId ?? undefined,
    max_output_tokens: 200,
    metadata: {
      app: "getspace-chat-widget",
      locale,
      visitor_id: visitorId.slice(0, 64),
    },
  });

  return {
    model: getChatModel(),
    responseId: response.id,
    text: sanitizeText(response.output_text.trim() || fallbackReply(locale)),
  };
}

export function buildPostGateGreeting(locale: PublicLocale, name?: string | null) {
  const n = name?.trim();
  if (locale === "uz") {
    return n
      ? `Rahmat, ${n}! Menejerimiz tez orada sizga aniq narxlar bilan bog‘lanadi. Shu yerda savollaringizni yozishingiz mumkin — tadbir turi, mehmon soni yoki budget haqida yozsangiz, dastlabki variantlarni olishingizga yordam beraman.`
      : "Rahmat! Menejerimiz tez orada sizga bog‘lanadi. Shu yerda savollaringizni yozishingiz mumkin — tadbir turi, mehmon soni yoki budget haqida yozsangiz, dastlabki variantlarni olishingizga yordam beraman.";
  }
  return n
    ? `Спасибо, ${n}! Менеджер скоро свяжется с вами с точными ценами. Здесь можете задавать вопросы — напишите тип события, число гостей или бюджет, и я подскажу варианты.`
    : "Спасибо! Менеджер скоро свяжется с вами. Здесь можете задавать вопросы — напишите тип события, число гостей или бюджет, и я подскажу варианты.";
}
