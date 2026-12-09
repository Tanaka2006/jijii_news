import { NextRequest, NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";

import { findNewsById } from "@/entities/news/model/data";
import { buildSystemPrompt, CHAT_LIMITS } from "@/features/ai-chat/model/chat";

export const runtime = "nodejs";

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const GEMINI_MODEL = process.env.GEMINI_MODEL ?? "gemini-2.5-flash";

/**
 * かんたんなレート制限（1つのIPから1分あたり RATE_LIMIT 回まで）。
 * サーバーレスでは関数インスタンスごとの記録なので厳密ではないが、
 * 連打や単純な悪用は防げる。本格的にやるなら KV に記録する。
 */
const RATE_LIMIT = 15;
const WINDOW_MS = 60_000;
const requestLog = new Map<string, number[]>();

function isRateLimited(ip: string) {
  const now = Date.now();
  const recent = (requestLog.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  requestLog.set(ip, recent);
  if (requestLog.size > 5000) requestLog.clear();
  return recent.length > RATE_LIMIT;
}

interface IncomingMessage {
  role: "user" | "assistant";
  content: string;
}

function parseMessages(value: unknown): IncomingMessage[] | null {
  if (!Array.isArray(value) || value.length === 0) return null;
  const messages = value.slice(-CHAT_LIMITS.maxHistory).map((m) => {
    if (!m || typeof m !== "object") return null;
    const { role, content } = m as Record<string, unknown>;
    if (
      (role !== "user" && role !== "assistant") ||
      typeof content !== "string"
    )
      return null;
    return {
      role,
      content: content.slice(0, CHAT_LIMITS.maxMessageLength * 3),
    } as IncomingMessage;
  });
  if (messages.some((m) => m === null)) return null;
  const valid = messages as IncomingMessage[];
  // Gemini の履歴は user から始まる必要がある
  while (valid.length > 0 && valid[0].role !== "user") valid.shift();
  const last = valid.at(-1);
  if (
    !last ||
    last.role !== "user" ||
    last.content.length > CHAT_LIMITS.maxMessageLength
  ) {
    return null;
  }
  return valid;
}

export async function POST(request: NextRequest) {
  if (!GEMINI_API_KEY) {
    return NextResponse.json(
      { error: "GEMINI_API_KEY is not set" },
      { status: 500 },
    );
  }

  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  if (isRateLimited(ip)) {
    return NextResponse.json(
      {
        error: "ちょっと質問が多すぎるみたい💦 1分くらい待ってからまた聞いてネ",
      },
      { status: 429 },
    );
  }

  const body = (await request.json().catch(() => ({}))) as {
    articleId?: unknown;
    messages?: unknown;
  };
  const article =
    typeof body.articleId === "string" ? findNewsById(body.articleId) : null;
  const messages = parseMessages(body.messages);
  if (!article || !messages) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  try {
    const genAI = new GoogleGenerativeAI(GEMINI_API_KEY);
    const model = genAI.getGenerativeModel({
      model: GEMINI_MODEL,
      systemInstruction: buildSystemPrompt(article),
      generationConfig: { maxOutputTokens: 600, temperature: 0.7 },
    });

    const history = messages.slice(0, -1).map((m) => ({
      role: m.role === "assistant" ? "model" : "user",
      parts: [{ text: m.content }],
    }));
    const chat = model.startChat({ history });
    const result = await chat.sendMessage(messages.at(-1)!.content);
    const text = result.response.text().trim();

    if (!text) {
      return NextResponse.json({ error: "Empty response" }, { status: 502 });
    }
    return NextResponse.json({ message: text });
  } catch (error) {
    console.error("Chat API error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
