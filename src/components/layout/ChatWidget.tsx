"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { MessageCircle, Send, X } from "lucide-react";
import { usePublicLocale } from "@/components/i18n/LocaleProvider";

type Role = "USER" | "ASSISTANT" | "HUMAN";

interface ServerMessage {
  id: number;
  role: Role;
  text: string;
  createdAt: string;
  aiModel?: string | null;
}

interface ConversationResponse {
  id: string;
  status: "OPEN" | "NEEDS_HUMAN" | "RESOLVED";
  leadName: string | null;
  leadPhone: string | null;
  leadCapturedAt: string | null;
  messages: ServerMessage[];
}

type Locale = "uz" | "ru";

const LS_VISITOR_ID = "getspace-chat-visitor-id";
const LS_AUTO_OPENED = "getspace-chat-auto-opened";
const AUTO_OPEN_MS = 15_000;

const ACCENT = "#2AABEE";
const ACCENT_DARK = "#1A93D5";
const CANVAS = "#ECE5DD"; // WhatsApp-style warm canvas
const INCOMING_BG = "#FFFFFF";
const OUTGOING_BG = "#DCF8C6"; // WA outgoing green — warmer than Telegram blue

function getOrCreateVisitorId() {
  const existing = window.localStorage.getItem(LS_VISITOR_ID);
  if (existing) return existing;
  const generated =
    typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
      ? crypto.randomUUID()
      : `visitor-${Date.now()}`;
  window.localStorage.setItem(LS_VISITOR_ID, generated);
  return generated;
}

function formatTime(locale: Locale, value: Date | string) {
  const date = typeof value === "string" ? new Date(value) : value;
  return date.toLocaleTimeString(locale === "uz" ? "uz-UZ" : "ru-RU", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatPhoneMask(raw: string): string {
  const digits = raw.replace(/\D/g, "").replace(/^998/, "").slice(0, 9);
  if (digits.length === 0) return "+998 ";
  if (digits.length <= 2) return `+998 (${digits}`;
  if (digits.length <= 5) return `+998 (${digits.slice(0, 2)}) ${digits.slice(2)}`;
  if (digits.length <= 7)
    return `+998 (${digits.slice(0, 2)}) ${digits.slice(2, 5)}-${digits.slice(5)}`;
  return `+998 (${digits.slice(0, 2)}) ${digits.slice(2, 5)}-${digits.slice(5, 7)}-${digits.slice(7, 9)}`;
}

function getPhoneDigits(masked: string): string {
  return masked.replace(/\D/g, "");
}

export default function ChatWidget() {
  const locale = usePublicLocale() as Locale;
  const pathname = usePathname();

  const [open, setOpen] = useState(false);
  const [visitorId, setVisitorId] = useState<string | null>(null);
  const [gatePassed, setGatePassed] = useState(false);
  const [conversationStatus, setConversationStatus] = useState<
    "OPEN" | "NEEDS_HUMAN" | "RESOLVED" | null
  >(null);
  const [hasHumanReply, setHasHumanReply] = useState(false);

  const [formName, setFormName] = useState("");
  const [formPhone, setFormPhone] = useState("+998 ");
  const [formError, setFormError] = useState<string | null>(null);
  const [formSubmitting, setFormSubmitting] = useState(false);

  const [messages, setMessages] = useState<ServerMessage[]>([]);
  const [input, setInput] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [isHistoryLoading, setIsHistoryLoading] = useState(false);
  const [isAssistantTyping, setIsAssistantTyping] = useState(false);
  const [keyboardOffset, setKeyboardOffset] = useState(0);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const phoneInputRef = useRef<HTMLInputElement>(null);
  const isSendingRef = useRef(false);

  const copy =
    locale === "uz"
      ? {
          openChat: "Chatni ochish",
          closeChat: "Chatni yopish",
          headerTitle: "getspace",
          online: "onlayn",
          managerOnline: "Menejer onlayn",
          gateTitle: "Chatni boshlash",
          gateSubtitle:
            "Raqamingizni qoldiring — menejerimiz suhbatni shu yerda davom ettirishi mumkin.",
          phoneLabel: "Telefon",
          phonePlaceholder: "+998 (90) 123-45-67",
          nameLabel: "Ism",
          nameOptional: "ixtiyoriy",
          namePlaceholder: "Ismingiz",
          gateCta: "Chatni boshlash",
          gateSubmitting: "Yuborilmoqda…",
          gatePrivacyNote: "Ma'lumotingiz faqat menejerga yuboriladi.",
          invalidPhone:
            "Telefon raqami noto'g'ri. +998 bilan to'g'ri 9 raqam kiriting.",
          sendFailed: "Xabar yuborilmadi. Qaytadan urinib ko'ring.",
          messagePlaceholder: "Xabar yozing…",
          send: "Yuborish",
          loading: "Yuklanmoqda…",
          today: "Bugun",
          managerTag: "Menejer",
        }
      : {
          openChat: "Открыть чат",
          closeChat: "Закрыть чат",
          headerTitle: "getspace",
          online: "онлайн",
          managerOnline: "Менеджер онлайн",
          gateTitle: "Начать чат",
          gateSubtitle:
            "Оставьте номер — менеджер сможет продолжить разговор здесь.",
          phoneLabel: "Телефон",
          phonePlaceholder: "+998 (90) 123-45-67",
          nameLabel: "Имя",
          nameOptional: "необязательно",
          namePlaceholder: "Ваше имя",
          gateCta: "Начать чат",
          gateSubmitting: "Отправка…",
          gatePrivacyNote: "Данные используются только для связи с менеджером.",
          invalidPhone:
            "Неверный номер. Введите 9 цифр после +998.",
          sendFailed: "Не удалось отправить. Попробуйте снова.",
          messagePlaceholder: "Напишите сообщение…",
          send: "Отправить",
          loading: "Загрузка…",
          today: "Сегодня",
          managerTag: "Менеджер",
        };

  // Visitor id
  useEffect(() => {
    setVisitorId(getOrCreateVisitorId());
  }, []);

  // Auto-open after 15s, once per visitor
  useEffect(() => {
    if (localStorage.getItem(LS_AUTO_OPENED)) return;
    const t = setTimeout(() => {
      setOpen(true);
      localStorage.setItem(LS_AUTO_OPENED, "1");
    }, AUTO_OPEN_MS);
    return () => clearTimeout(t);
  }, []);

  // Load history on visitor ready
  useEffect(() => {
    if (!visitorId) return;
    let cancelled = false;

    const load = async () => {
      setIsHistoryLoading(true);
      try {
        const res = await fetch(
          `/api/chat/messages?visitorId=${encodeURIComponent(visitorId)}`,
          { cache: "no-store" }
        );
        const data = await res.json();
        if (cancelled || !res.ok) return;
        const c = (data.conversation ?? null) as ConversationResponse | null;
        if (c?.leadCapturedAt) {
          setGatePassed(true);
          setConversationStatus(c.status);
          setHasHumanReply(c.messages.some((m) => m.role === "HUMAN"));
          setMessages(c.messages ?? []);
        }
      } catch {
        // swallow
      } finally {
        if (!cancelled) setIsHistoryLoading(false);
      }
    };

    void load();
    return () => {
      cancelled = true;
    };
  }, [visitorId]);

  // Poll while chat open & gate passed
  useEffect(() => {
    if (!open || !visitorId || !gatePassed) return;
    let cancelled = false;

    const sync = async () => {
      if (isSendingRef.current) return;
      try {
        const res = await fetch(
          `/api/chat/messages?visitorId=${encodeURIComponent(visitorId)}`,
          { cache: "no-store" }
        );
        const data = await res.json();
        if (!res.ok || cancelled || isSendingRef.current) return;
        const c = (data.conversation ?? null) as ConversationResponse | null;
        if (!c) return;
        setConversationStatus(c.status);
        setHasHumanReply(c.messages.some((m) => m.role === "HUMAN"));
        setMessages(c.messages);
      } catch {
        // swallow
      }
    };

    void sync();
    const id = window.setInterval(sync, 4000);
    return () => {
      cancelled = true;
      window.clearInterval(id);
    };
  }, [open, visitorId, gatePassed]);

  // Auto-scroll
  useEffect(() => {
    const t = setTimeout(() => {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
    }, 40);
    return () => clearTimeout(t);
  }, [messages, isAssistantTyping]);

  // Body scroll lock on mobile
  useEffect(() => {
    if (open && window.innerWidth < 640) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  // Keyboard offset (mobile)
  useEffect(() => {
    if (!open) {
      setKeyboardOffset(0);
      return;
    }
    const vv = window.visualViewport;
    if (!vv) return;
    const sync = () => {
      setKeyboardOffset(
        Math.max(0, window.innerHeight - vv.height - vv.offsetTop)
      );
    };
    sync();
    vv.addEventListener("resize", sync);
    vv.addEventListener("scroll", sync);
    return () => {
      vv.removeEventListener("resize", sync);
      vv.removeEventListener("scroll", sync);
    };
  }, [open]);

  // Focus input after opening / gate pass
  useEffect(() => {
    if (!open) return;
    setTimeout(() => {
      if (gatePassed) inputRef.current?.focus();
      else phoneInputRef.current?.focus();
    }, 280);
  }, [open, gatePassed]);

  const submitGate = useCallback(async () => {
    if (!visitorId || formSubmitting) return;
    const digits = getPhoneDigits(formPhone);
    const without998 = digits.replace(/^998/, "");
    if (without998.length !== 9) {
      setFormError(copy.invalidPhone);
      return;
    }
    setFormSubmitting(true);
    setFormError(null);
    try {
      const res = await fetch("/api/chat/start", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          visitorId,
          locale,
          sourcePath: pathname,
          phone: `+998${without998}`,
          name: formName.trim() || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFormError(data.error ?? copy.sendFailed);
        return;
      }
      setGatePassed(true);
      setConversationStatus(data.conversation?.status ?? "OPEN");
      setMessages(data.messages ?? []);
    } catch {
      setFormError(copy.sendFailed);
    } finally {
      setFormSubmitting(false);
    }
  }, [visitorId, formSubmitting, formPhone, formName, locale, pathname, copy]);

  const sendText = useCallback(
    async (text: string) => {
      if (!text || isSending || !visitorId || !gatePassed) return;

      const optimistic: ServerMessage = {
        id: -Date.now(),
        role: "USER",
        text,
        createdAt: new Date().toISOString(),
      };

      setMessages((prev) => [...prev, optimistic]);
      setInput("");
      isSendingRef.current = true;
      setIsSending(true);
      setIsAssistantTyping(true);

      try {
        const res = await fetch("/api/chat/messages", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            text,
            visitorId,
            locale,
            sourcePath: pathname,
          }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error ?? copy.sendFailed);

        setMessages((prev) => {
          const withoutOptimistic = prev.filter((m) => m.id !== optimistic.id);
          const next = [...withoutOptimistic, data.userMessage as ServerMessage];
          if (data.assistantMessage) next.push(data.assistantMessage as ServerMessage);
          return next;
        });
        setConversationStatus(data.conversation?.status ?? null);
      } catch (error) {
        const errText =
          error instanceof Error ? error.message : copy.sendFailed;
        setMessages((prev) => [
          ...prev,
          {
            id: -Date.now() - 1,
            role: "ASSISTANT",
            text: errText,
            createdAt: new Date().toISOString(),
          },
        ]);
      } finally {
        isSendingRef.current = false;
        setIsSending(false);
        setIsAssistantTyping(false);
        setTimeout(() => inputRef.current?.focus(), 100);
      }
    },
    [isSending, visitorId, gatePassed, locale, pathname, copy.sendFailed]
  );

  const onInputKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      const t = input.trim();
      if (t) void sendText(t);
    }
  };

  const subtitle = hasHumanReply
    ? copy.managerOnline
    : conversationStatus === "NEEDS_HUMAN"
      ? copy.managerOnline
      : copy.online;

  const header = (
    <div
      className="shrink-0 bg-white border-b border-[#E1E8ED] flex items-center gap-3 px-4"
      style={{
        paddingTop: "calc(env(safe-area-inset-top, 0px) + 10px)",
        paddingBottom: 10,
      }}
    >
      <div className="relative w-10 h-10 rounded-full bg-[#F4F5F7] flex items-center justify-center overflow-hidden">
        <span
          className="font-outfit font-bold text-[18px]"
          style={{ color: ACCENT }}
        >
          g
        </span>
      </div>
      <div className="flex-1 min-w-0">
        <div className="font-jakarta font-bold text-[15px] text-[#0E1621] leading-tight">
          {copy.headerTitle}
        </div>
        <div className="mt-0.5 flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-[#4FC08D]" />
          <span className="font-jakarta text-[11.5px] text-[#6F7B85] leading-none">
            {subtitle}
          </span>
        </div>
      </div>
      <button
        onClick={() => setOpen(false)}
        aria-label={copy.closeChat}
        className="shrink-0 w-9 h-9 rounded-full flex items-center justify-center text-[#6F7B85] active:scale-95 border-none cursor-pointer bg-transparent hover:bg-[#F4F5F7] transition-colors"
        type="button"
      >
        <X size={19} strokeWidth={2} />
      </button>
    </div>
  );

  const gateScreen = (
    <div className="flex-1 overflow-y-auto bg-white flex items-center justify-center px-5">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void submitGate();
        }}
        className="w-full max-w-[320px] py-8"
      >
        <div className="text-center mb-6">
          <div
            className="mx-auto w-14 h-14 rounded-full flex items-center justify-center mb-4"
            style={{ background: `${ACCENT}12` }}
          >
            <MessageCircle size={26} strokeWidth={1.8} style={{ color: ACCENT }} />
          </div>
          <h2 className="font-outfit text-[20px] font-bold text-[#0E1621] tracking-[-0.01em]">
            {copy.gateTitle}
          </h2>
          <p className="mt-1.5 font-jakarta text-[13px] text-[#6F7B85] leading-relaxed">
            {copy.gateSubtitle}
          </p>
        </div>

        <div className="space-y-3">
          <div>
            <label className="block mb-1.5 font-jakarta text-[11px] font-semibold uppercase tracking-[0.12em] text-[#6F7B85]">
              {copy.phoneLabel}
            </label>
            <input
              ref={phoneInputRef}
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              value={formPhone}
              onChange={(e) => {
                const masked = formatPhoneMask(e.target.value);
                setFormPhone(masked);
                if (formError) setFormError(null);
              }}
              placeholder={copy.phonePlaceholder}
              className="w-full h-11 rounded-lg border border-[#E1E8ED] px-3.5 text-[15px] font-jakarta text-[#0E1621] placeholder:text-[#A8B3C0] outline-none focus:border-[color:var(--chat-accent)] focus:ring-2 focus:ring-[color:var(--chat-accent-ring)] transition-colors"
              style={
                {
                  ["--chat-accent" as string]: ACCENT,
                  ["--chat-accent-ring" as string]: `${ACCENT}22`,
                } as React.CSSProperties
              }
              required
            />
          </div>
          <div>
            <label className="block mb-1.5 font-jakarta text-[11px] font-semibold uppercase tracking-[0.12em] text-[#6F7B85]">
              {copy.nameLabel}{" "}
              <span className="text-[#A8B3C0] normal-case font-medium">
                ({copy.nameOptional})
              </span>
            </label>
            <input
              type="text"
              autoComplete="name"
              value={formName}
              onChange={(e) => setFormName(e.target.value)}
              placeholder={copy.namePlaceholder}
              className="w-full h-11 rounded-lg border border-[#E1E8ED] px-3.5 text-[15px] font-jakarta text-[#0E1621] placeholder:text-[#A8B3C0] outline-none focus:border-[color:var(--chat-accent)] focus:ring-2 focus:ring-[color:var(--chat-accent-ring)] transition-colors"
              style={
                {
                  ["--chat-accent" as string]: ACCENT,
                  ["--chat-accent-ring" as string]: `${ACCENT}22`,
                } as React.CSSProperties
              }
            />
          </div>
        </div>

        {formError && (
          <div className="mt-3 rounded-lg bg-[#FDECEA] border border-[#F5C6C1] px-3 py-2 font-jakarta text-[12.5px] text-[#B03A2E]">
            {formError}
          </div>
        )}

        <button
          type="submit"
          disabled={formSubmitting}
          className="mt-4 w-full h-12 rounded-lg font-outfit text-[15px] font-bold text-white border-none cursor-pointer transition-all active:scale-[0.98] disabled:opacity-60 disabled:cursor-not-allowed"
          style={{
            background: formSubmitting ? ACCENT_DARK : ACCENT,
            boxShadow: `0 6px 16px ${ACCENT}40`,
          }}
        >
          {formSubmitting ? copy.gateSubmitting : `${copy.gateCta} →`}
        </button>

        <p className="mt-3 text-center font-jakarta text-[11px] text-[#A8B3C0]">
          {copy.gatePrivacyNote}
        </p>
      </form>
    </div>
  );

  const messageList = (
    <div
      role="log"
      aria-live="polite"
      aria-relevant="additions"
      className="flex-1 overflow-y-auto overscroll-contain px-3 py-3 relative"
      style={{ background: CANVAS }}
    >
      <div
        aria-hidden
        className="absolute inset-0 pointer-events-none opacity-[0.04]"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='40' height='40' viewBox='0 0 40 40'><path d='M0 20 L20 0 L40 20 L20 40 Z' fill='none' stroke='%230E1621' stroke-width='0.5'/></svg>\")",
          backgroundSize: "40px 40px",
        }}
      />

      <div className="relative flex flex-col gap-1.5">
        {isHistoryLoading && (
          <div className="flex justify-center py-6">
            <span className="inline-flex items-center gap-2 font-jakarta text-[11px] text-[#6F7B85] bg-white/70 backdrop-blur-sm rounded-full px-3 py-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-[#6F7B85] animate-pulse" />
              {copy.loading}
            </span>
          </div>
        )}

        {!isHistoryLoading &&
          messages.map((msg, idx) => {
            const isUser = msg.role === "USER";
            const isHuman = msg.role === "HUMAN";
            const prev = messages[idx - 1];
            const groupedWithPrev = prev && prev.role === msg.role;
            const marginTop = groupedWithPrev ? "mt-[3px]" : "mt-2";

            return (
              <div
                key={msg.id}
                className={`flex ${isUser ? "justify-end" : "justify-start"} ${marginTop} chat-msg-in`}
              >
                <div className={`max-w-[82%] flex flex-col ${isUser ? "items-end" : "items-start"}`}>
                  {!isUser && isHuman && !groupedWithPrev && (
                    <div className="mb-0.5 flex items-center gap-1 px-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#4FC08D]" />
                      <span className="font-jakarta text-[10px] font-bold uppercase tracking-[0.1em] text-[#2E7D5B]">
                        {copy.managerTag}
                      </span>
                    </div>
                  )}
                  <div
                    className="relative rounded-[14px] px-3 py-[7px] font-jakarta text-[14.5px] leading-[1.4] whitespace-pre-wrap"
                    style={{
                      background: isUser ? OUTGOING_BG : INCOMING_BG,
                      color: "#0E1621",
                      boxShadow: "0 1px 0.5px rgba(11, 20, 26, 0.13)",
                      borderBottomRightRadius: isUser && !groupedWithPrev ? 4 : 14,
                      borderBottomLeftRadius: !isUser && !groupedWithPrev ? 4 : 14,
                    }}
                  >
                    <span>{msg.text}</span>
                    <span
                      className="ml-1.5 inline-block align-baseline font-jakarta text-[10px] text-[#6F7B85] relative -bottom-[1px]"
                      style={{ float: "right", marginLeft: 8 }}
                    >
                      {formatTime(locale, msg.createdAt)}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}

        {isAssistantTyping && (
          <div className="flex justify-start mt-2 chat-msg-in">
            <div
              className="rounded-[14px] rounded-bl-[4px] px-3.5 py-3 inline-flex items-center gap-1"
              style={{ background: INCOMING_BG, boxShadow: "0 1px 0.5px rgba(11, 20, 26, 0.13)" }}
            >
              <span className="inline-block w-1.5 h-1.5 rounded-full bg-[#6F7B85] chat-typing-dot" />
              <span
                className="inline-block w-1.5 h-1.5 rounded-full bg-[#6F7B85] chat-typing-dot"
                style={{ animationDelay: "0.18s" }}
              />
              <span
                className="inline-block w-1.5 h-1.5 rounded-full bg-[#6F7B85] chat-typing-dot"
                style={{ animationDelay: "0.36s" }}
              />
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>
    </div>
  );

  const inputBar = (
    <div
      className="shrink-0 bg-white border-t border-[#E1E8ED]"
      style={{
        paddingBottom: keyboardOffset
          ? `${keyboardOffset}px`
          : "env(safe-area-inset-bottom, 0px)",
        transition: "padding-bottom 180ms cubic-bezier(0.2, 0.7, 0.25, 1)",
      }}
    >
      <div className="px-3 py-2 flex items-end gap-2">
        <input
          ref={inputRef}
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={onInputKey}
          enterKeyHint="send"
          placeholder={copy.messagePlaceholder}
          className="flex-1 min-w-0 h-11 rounded-full bg-[#F4F5F7] border border-transparent px-4 text-[15px] font-jakarta text-[#0E1621] placeholder:text-[#A8B3C0] outline-none focus:bg-white focus:border-[#E1E8ED] transition-colors"
        />
        <button
          onClick={() => {
            const t = input.trim();
            if (t) void sendText(t);
          }}
          disabled={!input.trim() || isSending}
          aria-label={copy.send}
          className="shrink-0 w-11 h-11 rounded-full flex items-center justify-center text-white border-none cursor-pointer transition-all active:scale-[0.94] disabled:cursor-default"
          style={{
            background: input.trim() && !isSending ? ACCENT : "#CBD2DC",
          }}
          type="button"
        >
          <Send size={18} strokeWidth={2} />
        </button>
      </div>
    </div>
  );

  const panelBody = gatePassed ? (
    <>
      {messageList}
      {inputBar}
    </>
  ) : (
    gateScreen
  );

  return (
    <>
      {/* Mobile fullscreen */}
      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={copy.openChat}
          className="fixed inset-0 z-[200] sm:hidden flex flex-col bg-white chat-panel-in"
          style={{ height: "100dvh" }}
        >
          {header}
          {panelBody}
        </div>
      )}

      {/* Desktop floating panel */}
      <div
        className={`fixed z-[100] right-4 bottom-[96px] hidden sm:block transition-all duration-300 ease-[cubic-bezier(0.4,0,0.2,1)] ${
          open
            ? "opacity-100 translate-y-0 pointer-events-auto"
            : "opacity-0 translate-y-4 pointer-events-none"
        }`}
        style={{ width: "360px" }}
      >
        <div
          className="rounded-xl bg-white overflow-hidden flex flex-col"
          style={{
            height: "580px",
            boxShadow: "0 12px 40px rgba(14, 22, 33, 0.18), 0 0 0 1px rgba(14, 22, 33, 0.04)",
          }}
        >
          {header}
          {panelBody}
        </div>
      </div>

      {/* FAB */}
      <button
        onClick={() => setOpen((v) => !v)}
        aria-label={open ? copy.closeChat : copy.openChat}
        className={`fixed z-[100] right-4 rounded-full border-none cursor-pointer flex items-center justify-center transition-all duration-300 ${
          open
            ? "w-12 h-12 bottom-[76px] sm:bottom-5 bg-white text-[#6F7B85] hidden sm:flex"
            : "w-14 h-14 bottom-[76px] sm:bottom-5 text-white hover:scale-105"
        }`}
        style={{
          background: open ? "white" : ACCENT,
          boxShadow: open
            ? "0 2px 12px rgba(14, 22, 33, 0.14)"
            : `0 6px 22px ${ACCENT}55, 0 0 0 1px rgba(14, 22, 33, 0.04)`,
        }}
        type="button"
      >
        {open ? (
          <X size={22} strokeWidth={2} />
        ) : (
          <MessageCircle size={24} strokeWidth={1.8} />
        )}
      </button>

      <style jsx global>{`
        @keyframes chatPanelIn {
          from { opacity: 0; transform: translateY(12px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes chatMsgIn {
          from { opacity: 0; transform: translateY(4px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes chatTypingDot {
          0%, 60%, 100% { opacity: 0.25; transform: translateY(0); }
          30%           { opacity: 1;    transform: translateY(-2px); }
        }
        .chat-panel-in {
          animation: chatPanelIn 220ms cubic-bezier(0.2, 0.7, 0.25, 1);
        }
        .chat-msg-in {
          animation: chatMsgIn 180ms cubic-bezier(0.2, 0.7, 0.25, 1);
        }
        .chat-typing-dot {
          animation: chatTypingDot 1.1s ease-in-out infinite;
        }
      `}</style>
    </>
  );
}
