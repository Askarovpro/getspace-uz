import { z } from "zod";
import {
  ChatConversationStatus,
  ChatMessageRole,
  type ChatConversation,
  type ChatMessage,
} from "@prisma/client";
import type { PublicLocale } from "@/lib/i18n/config";
import { prisma } from "@/lib/server/prisma";
import { hasDatabaseUrl } from "@/lib/server/env";
import {
  buildPostGateGreeting,
  generateAssistantReply,
  isOpenAIChatEnabled,
} from "@/lib/server/chat-assistant";
import { createChatCallbackLead } from "@/lib/server/inquiries";
import { normalizeUzPhone } from "@/lib/server/phone";
import {
  sendTelegramChatNotification,
  type TelegramIncomingReply,
} from "@/lib/server/telegram";

export const startChatSchema = z.object({
  visitorId: z.string().trim().min(1).max(120),
  phone: z.string().trim().min(7).max(32),
  name: z.string().trim().max(120).optional(),
  locale: z.enum(["uz", "ru"]).default("uz"),
  sourcePath: z.string().trim().max(200).optional(),
});

export const createChatMessageSchema = z.object({
  text: z.string().trim().min(1).max(2000),
  visitorId: z.string().trim().min(1).max(120),
  locale: z.enum(["uz", "ru"]).default("uz"),
  sourcePath: z.string().trim().max(200).optional(),
});

export type StartChatInput = z.infer<typeof startChatSchema>;
export type CreateChatMessageInput = z.infer<typeof createChatMessageSchema>;

type CreateTelegramReplyResult =
  | { status: "created"; conversation: ChatConversation; message: ChatMessage }
  | { status: "duplicate"; conversationId: string; messageId: number }
  | { status: "ignored"; reason: string };

async function saveMessage({
  conversation,
  role,
  text,
  aiModel,
  telegramMessageId,
  telegramDeliveredAt,
}: {
  conversation: ChatConversation;
  role: ChatMessageRole;
  text: string;
  aiModel?: string | null;
  telegramMessageId?: string | null;
  telegramDeliveredAt?: Date | null;
}) {
  return prisma.chatMessage.create({
    data: {
      conversationId: conversation.id,
      role,
      visitorId: conversation.visitorId,
      locale: conversation.locale,
      sourcePath: conversation.sourcePath,
      text,
      aiModel: aiModel ?? null,
      telegramMessageId: telegramMessageId ?? null,
      telegramDeliveredAt: telegramDeliveredAt ?? null,
    },
  });
}

async function touchConversation(
  conversation: ChatConversation,
  data: Partial<{
    status: ChatConversationStatus;
    lastMessagePreview: string;
    lastResponseId: string | null;
    handoffReason: string | null;
  }>
) {
  return prisma.chatConversation.update({
    where: { id: conversation.id },
    data: {
      ...data,
      lastMessagePreview: data.lastMessagePreview?.slice(0, 300),
    },
  });
}

export async function getPublicChatHistory(visitorId: string) {
  if (!hasDatabaseUrl) throw new Error("DATABASE_URL is not configured.");
  return prisma.chatConversation.findUnique({
    where: { visitorId },
    include: {
      messages: {
        orderBy: [{ createdAt: "asc" }, { id: "asc" }],
        take: 80,
      },
    },
  });
}

export async function startChatConversation(input: StartChatInput) {
  if (!hasDatabaseUrl) throw new Error("DATABASE_URL is not configured.");

  const normalizedPhone = normalizeUzPhone(input.phone);
  if (!normalizedPhone) {
    throw new Error("INVALID_PHONE");
  }

  const name = input.name?.trim() || null;
  const locale = input.locale;

  const existing = await prisma.chatConversation.findUnique({
    where: { visitorId: input.visitorId },
    include: { messages: { orderBy: [{ createdAt: "asc" }, { id: "asc" }] } },
  });

  if (existing?.leadCapturedAt) {
    return {
      conversation: existing,
      messages: existing.messages,
    };
  }

  const conversation = existing
    ? await prisma.chatConversation.update({
        where: { id: existing.id },
        data: {
          locale,
          sourcePath: input.sourcePath?.trim() || existing.sourcePath || null,
        },
      })
    : await prisma.chatConversation.create({
        data: {
          visitorId: input.visitorId,
          locale,
          sourcePath: input.sourcePath?.trim() || null,
          status: ChatConversationStatus.OPEN,
        },
      });

  const leadResult = await createChatCallbackLead({
    name,
    phone: normalizedPhone,
    sourcePath: input.sourcePath ?? conversation.sourcePath,
  });

  const greetingText = buildPostGateGreeting(locale, name);

  const updatedConversation = await prisma.chatConversation.update({
    where: { id: conversation.id },
    data: {
      leadName: name,
      leadPhone: normalizedPhone,
      leadCapturedAt: new Date(),
      leadInquiryId: leadResult.inquiry.id,
      status: ChatConversationStatus.OPEN,
      lastMessagePreview: greetingText.slice(0, 300),
    },
  });

  const greetingMessage = await prisma.chatMessage.create({
    data: {
      conversationId: updatedConversation.id,
      role: ChatMessageRole.ASSISTANT,
      visitorId: updatedConversation.visitorId,
      locale,
      sourcePath: updatedConversation.sourcePath,
      text: greetingText,
      aiModel: "gate-greeting",
    },
  });

  return {
    conversation: updatedConversation,
    messages: [greetingMessage],
  };
}

export async function createChatTurn(input: CreateChatMessageInput) {
  if (!hasDatabaseUrl) throw new Error("DATABASE_URL is not configured.");

  const conversation = await prisma.chatConversation.findUnique({
    where: { visitorId: input.visitorId },
  });

  if (!conversation || !conversation.leadCapturedAt) {
    throw new Error("GATE_NOT_PASSED");
  }

  const locale = input.locale as PublicLocale;

  const userMessage = await saveMessage({
    conversation,
    role: ChatMessageRole.USER,
    text: input.text,
  });

  // Notify manager on every user message so Telegram is the inbox.
  let userTelegramId: string | null = null;
  try {
    userTelegramId = await sendTelegramChatNotification({
      conversationId: conversation.id,
      chatMessageId: userMessage.id,
      text: input.text,
      phone: conversation.leadPhone ?? "",
      name: conversation.leadName,
      locale,
      sourcePath: input.sourcePath ?? conversation.sourcePath,
      createdAt: userMessage.createdAt.toISOString(),
    });
    if (userTelegramId) {
      await prisma.chatMessage.update({
        where: { id: userMessage.id },
        data: {
          telegramMessageId: userTelegramId,
          telegramDeliveredAt: new Date(),
        },
      });
    }
  } catch (error) {
    const errorMessage =
      error instanceof Error ? error.message.slice(0, 500) : "Telegram error";
    await prisma.chatMessage.update({
      where: { id: userMessage.id },
      data: { telegramError: errorMessage },
    });
  }

  // Generate AI reply.
  if (!isOpenAIChatEnabled()) {
    const fallbackText =
      locale === "uz"
        ? "Hozir menejerim qabulda — yozib qoldiring, aniq javobni yuboradi."
        : "Менеджер сейчас принимает заявки — напишите, он пришлёт точный ответ.";
    const assistantMessage = await saveMessage({
      conversation,
      role: ChatMessageRole.ASSISTANT,
      text: fallbackText,
    });
    const updated = await touchConversation(conversation, {
      status: ChatConversationStatus.OPEN,
      lastMessagePreview: fallbackText,
    });
    return {
      conversation: updated,
      userMessage: await prisma.chatMessage.findUniqueOrThrow({
        where: { id: userMessage.id },
      }),
      assistantMessage,
    };
  }

  try {
    const aiReply = await generateAssistantReply({
      locale,
      sourcePath: input.sourcePath ?? conversation.sourcePath,
      userText: input.text,
      previousResponseId: conversation.lastResponseId,
      visitorId: input.visitorId,
    });

    const assistantMessage = await saveMessage({
      conversation,
      role: ChatMessageRole.ASSISTANT,
      text: aiReply.text,
      aiModel: aiReply.model,
    });

    const updated = await touchConversation(conversation, {
      status: ChatConversationStatus.OPEN,
      lastMessagePreview: aiReply.text,
      lastResponseId: aiReply.responseId,
    });

    return {
      conversation: updated,
      userMessage: await prisma.chatMessage.findUniqueOrThrow({
        where: { id: userMessage.id },
      }),
      assistantMessage,
    };
  } catch (error) {
    const errorMessage =
      error instanceof Error ? error.message.slice(0, 500) : "OpenAI error";
    console.error("AI reply failed.", errorMessage);
    const fallbackText =
      locale === "uz"
        ? "Menejerim sizga shu yerda javob beradi, bir-ikki daqiqa kuting."
        : "Менеджер ответит вам прямо здесь, подождите минуту.";
    const assistantMessage = await saveMessage({
      conversation,
      role: ChatMessageRole.ASSISTANT,
      text: fallbackText,
    });
    const updated = await touchConversation(conversation, {
      status: ChatConversationStatus.OPEN,
      lastMessagePreview: fallbackText,
      handoffReason: errorMessage,
    });
    return {
      conversation: updated,
      userMessage: await prisma.chatMessage.findUniqueOrThrow({
        where: { id: userMessage.id },
      }),
      assistantMessage,
    };
  }
}

export async function createTelegramChatReply(
  input: TelegramIncomingReply
): Promise<CreateTelegramReplyResult> {
  if (!hasDatabaseUrl) throw new Error("DATABASE_URL is not configured.");

  const existing = await prisma.chatMessage.findFirst({
    where: { telegramMessageId: input.messageId },
    select: { id: true, conversationId: true },
  });

  if (existing) {
    return {
      status: "duplicate",
      conversationId: existing.conversationId,
      messageId: existing.id,
    };
  }

  const target = await prisma.chatMessage.findFirst({
    where: {
      telegramMessageId: input.replyToMessageId,
      role: { in: [ChatMessageRole.USER, ChatMessageRole.ASSISTANT] },
    },
    include: { conversation: true },
  });

  if (!target) {
    return { status: "ignored", reason: "reply_target_not_found" };
  }

  const message = await prisma.chatMessage.create({
    data: {
      conversationId: target.conversation.id,
      role: ChatMessageRole.HUMAN,
      visitorId: target.conversation.visitorId,
      locale: target.conversation.locale,
      sourcePath: target.conversation.sourcePath,
      text: input.text,
      aiModel: input.senderName,
      telegramMessageId: input.messageId,
      telegramDeliveredAt: input.sentAt,
    },
  });

  const conversation = await prisma.chatConversation.update({
    where: { id: target.conversation.id },
    data: {
      status: ChatConversationStatus.NEEDS_HUMAN,
      lastMessagePreview: input.text.slice(0, 300),
      handoffReason:
        target.conversation.handoffReason ??
        (target.conversation.locale === "uz"
          ? "Menejer suhbatga ulandi."
          : "Менеджер подключился к разговору."),
    },
  });

  return { status: "created", conversation, message };
}
