"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { Send, X } from "lucide-react";

import type { NewsEntity } from "@/entities/news/model/types";
import {
  buildSuggestedQuestions,
  CHAT_LIMITS,
  type ChatMessage,
} from "@/features/ai-chat/model/chat";
import { cn } from "@/shared/ui/shadcn/lib/utils";

interface AiChatModalProps {
  open: boolean;
  onClose: () => void;
  article: NewsEntity;
  messages: ChatMessage[];
  isLoading: boolean;
  onSendMessage: (content: string) => void;
}

function JijiiAvatar() {
  return (
    <Image
      src="/image/jijii.webp"
      alt=""
      width={32}
      height={32}
      className="size-8 shrink-0 rounded-full border bg-sky-50"
    />
  );
}

function MessageBubble({ message }: { message: ChatMessage }) {
  if (message.role === "assistant") {
    return (
      <div className="ai-chat-message-appear flex items-end gap-2">
        <JijiiAvatar />
        <div className="max-w-[78%] rounded-[18px_18px_18px_4px] bg-muted px-4 py-3 text-[15px] leading-relaxed whitespace-pre-wrap">
          {message.content}
        </div>
      </div>
    );
  }
  return (
    <div className="ai-chat-message-appear flex justify-end">
      <div className="max-w-[78%] rounded-[18px_18px_4px_18px] bg-zinc-900 px-4 py-3 text-[15px] leading-relaxed whitespace-pre-wrap text-white">
        {message.content}
      </div>
    </div>
  );
}

export function AiChatModal({
  open,
  onClose,
  article,
  messages,
  isLoading,
  onSendMessage,
}: AiChatModalProps) {
  const [inputValue, setInputValue] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const suggestions = useMemo(
    () => buildSuggestedQuestions(article),
    [article],
  );
  const hasUserMessage = messages.some((m) => m.role === "user");

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "end",
    });
  }, [messages, isLoading, open]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    const { overflow } = document.body.style;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = overflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, onClose]);

  const send = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || isLoading) return;
    onSendMessage(trimmed);
    setInputValue("");
  };

  return (
    <>
      <div
        aria-hidden="true"
        className={cn(
          "fixed inset-0 z-[90] bg-black/40 transition-opacity duration-300",
          open ? "opacity-100" : "pointer-events-none opacity-0",
        )}
        onClick={onClose}
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="ai-chat-title"
        aria-hidden={!open}
        inert={!open}
        className={cn(
          "fixed inset-x-0 bottom-0 z-[100] mx-auto flex h-[78svh] max-w-md flex-col rounded-t-3xl border-t bg-background shadow-2xl transition-transform duration-300 ease-out motion-reduce:transition-none",
          open ? "translate-y-0" : "translate-y-full",
        )}
      >
        <div className="flex items-center justify-between border-b px-4 py-3">
          <div className="flex items-center gap-2">
            <JijiiAvatar />
            <div>
              <p id="ai-chat-title" className="text-sm font-semibold">
                じじいに質問
              </p>
              <p className="line-clamp-1 text-xs text-muted-foreground">
                {article.headline}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="チャットを閉じる"
            className="flex size-9 items-center justify-center rounded-full text-muted-foreground hover:bg-muted"
          >
            <X className="size-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-4" aria-live="polite">
          <div className="flex flex-col gap-4">
            {messages.map((message) => (
              <MessageBubble key={message.id} message={message} />
            ))}
            {isLoading ? (
              <div
                className="ai-chat-message-appear flex items-end gap-2"
                aria-label="じじいが入力中"
              >
                <JijiiAvatar />
                <div className="flex items-center gap-1 rounded-[18px_18px_18px_4px] bg-muted px-4 py-3">
                  {[0, 150, 300].map((delay) => (
                    <span
                      key={delay}
                      className="ai-chat-typing-dot size-2 rounded-full bg-muted-foreground/60"
                      style={{ animationDelay: `${delay}ms` }}
                    />
                  ))}
                </div>
              </div>
            ) : null}
            {!hasUserMessage && !isLoading ? (
              <div className="flex flex-col items-start gap-2 pl-10">
                {suggestions.map((question) => (
                  <button
                    key={question}
                    type="button"
                    onClick={() => send(question)}
                    className="rounded-full border bg-background px-3 py-1.5 text-left text-sm hover:bg-muted"
                  >
                    {question}
                  </button>
                ))}
              </div>
            ) : null}
            <div ref={messagesEndRef} />
          </div>
        </div>

        <form
          className="flex items-end gap-2 border-t px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]"
          onSubmit={(event) => {
            event.preventDefault();
            send(inputValue);
          }}
        >
          <label htmlFor="ai-chat-input" className="sr-only">
            じじいへの質問
          </label>
          <textarea
            id="ai-chat-input"
            ref={inputRef}
            rows={1}
            value={inputValue}
            maxLength={CHAT_LIMITS.maxMessageLength}
            onChange={(event) => setInputValue(event.target.value)}
            onKeyDown={(event) => {
              if (
                event.key === "Enter" &&
                !event.shiftKey &&
                !event.nativeEvent.isComposing
              ) {
                event.preventDefault();
                send(inputValue);
              }
            }}
            placeholder="気になることを聞いてみよう"
            className="max-h-28 min-h-11 flex-1 resize-none rounded-3xl border bg-muted/50 px-4 py-2.5 text-base leading-6 outline-none placeholder:text-muted-foreground focus:ring-2 focus:ring-ring/40"
          />
          <button
            type="submit"
            disabled={!inputValue.trim() || isLoading}
            aria-label="送信"
            className="flex size-11 shrink-0 items-center justify-center rounded-full bg-zinc-900 text-white transition-opacity disabled:opacity-30"
          >
            <Send className="size-4" />
          </button>
        </form>
      </div>
    </>
  );
}
