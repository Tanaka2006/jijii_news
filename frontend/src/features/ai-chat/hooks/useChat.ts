"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import {
  CHAT_ERROR_MESSAGE,
  CHAT_LIMITS,
  type ChatMessage,
} from "@/features/ai-chat/model/chat";

const INITIAL_MESSAGE: ChatMessage = {
  id: "initial",
  role: "assistant",
  content: "この記事で気になったこと、なんでも聞いてネ😎",
};

export function useChat(articleId: string) {
  const [messages, setMessages] = useState<ChatMessage[]>([INITIAL_MESSAGE]);
  const [isLoading, setIsLoading] = useState(false);
  const messagesRef = useRef(messages);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    messagesRef.current = messages;
  }, [messages]);

  // 別の記事に移ったら会話をリセット
  useEffect(() => {
    abortRef.current?.abort();
    messagesRef.current = [INITIAL_MESSAGE];

    setMessages([INITIAL_MESSAGE]);
    setIsLoading(false);
  }, [articleId]);

  const sendMessage = useCallback(
    async (rawContent: string) => {
      const content = rawContent.trim().slice(0, CHAT_LIMITS.maxMessageLength);
      if (!content) return;

      const userMessage: ChatMessage = {
        id: `user-${Date.now()}`,
        role: "user",
        content,
      };
      const history = [...messagesRef.current, userMessage];
      messagesRef.current = history;
      setMessages(history);
      setIsLoading(true);

      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      try {
        const response = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            articleId,
            messages: history
              .filter((m) => m.id !== "initial" && !m.id.startsWith("error-"))
              .slice(-CHAT_LIMITS.maxHistory)
              .map(({ role, content }) => ({ role, content })),
          }),
          signal: controller.signal,
        });
        const data = (await response.json().catch(() => ({}))) as {
          message?: string;
          error?: string;
        };
        if (!response.ok || !data.message) {
          throw new Error(data.error ?? "API request failed");
        }
        setMessages((prev) => [
          ...prev,
          {
            id: `assistant-${Date.now()}`,
            role: "assistant",
            content: data.message!,
          },
        ]);
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError")
          return;
        const message =
          error instanceof Error && error.message.startsWith("ちょっと")
            ? error.message
            : CHAT_ERROR_MESSAGE;
        setMessages((prev) => [
          ...prev,
          { id: `error-${Date.now()}`, role: "assistant", content: message },
        ]);
      } finally {
        if (abortRef.current === controller) {
          abortRef.current = null;
          setIsLoading(false);
        }
      }
    },
    [articleId],
  );

  return { messages, isLoading, sendMessage };
}
