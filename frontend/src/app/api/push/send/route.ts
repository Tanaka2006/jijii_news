import { NextResponse } from "next/server";

import { findNewsById } from "@/entities/news/model/data";
import {
  buildArticlePayload,
  getSubscribers,
  getWebPushConfig,
  sendPush,
  type PushPayload,
} from "@/lib/push";
import { isAuthorizedAdminRequest } from "@/lib/admin";

export const runtime = "nodejs";
export const maxDuration = 60;

/**
 * 管理用: 全員に通知を送る。
 * - { "articleId": "20" } を送ると、その記事のおじさん構文通知を
 *   カテゴリ設定が合う人にだけ送る
 * - { "title": "...", "body": "...", "url": "/" } で自由な通知も送れる
 */
export async function POST(request: Request) {
  if (!getWebPushConfig()) {
    return NextResponse.json(
      { error: "Push env vars are not configured." },
      { status: 500 },
    );
  }
  if (!isAuthorizedAdminRequest(request)) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const body = (await request.json().catch(() => ({}))) as Record<
    string,
    unknown
  >;
  const article =
    typeof body.articleId === "string" ? findNewsById(body.articleId) : null;

  let payload: PushPayload | null = article
    ? buildArticlePayload(article)
    : null;
  if (!payload) {
    const title = typeof body.title === "string" ? body.title.trim() : "";
    if (!title) {
      return NextResponse.json(
        { error: "articleId or title is required." },
        { status: 400 },
      );
    }
    payload = {
      title,
      body: typeof body.body === "string" ? body.body : "",
      url:
        typeof body.url === "string" && body.url.startsWith("/")
          ? body.url
          : "/",
    };
  }

  const subscribers = await getSubscribers();
  const targets = article
    ? subscribers.filter((s) => s.categories.includes(article.category))
    : subscribers;

  const results = await Promise.all(
    targets.map((s) => sendPush(s.subscription, payload)),
  );

  return NextResponse.json({
    ok: true,
    sent: results.filter((r) => r === "sent").length,
    gone: results.filter((r) => r === "gone").length,
    failed: results.filter((r) => r === "failed").length,
    total: targets.length,
  });
}
