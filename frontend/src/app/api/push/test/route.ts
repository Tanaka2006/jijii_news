import { after, NextResponse } from "next/server";

import { findNewsById, newsData } from "@/entities/news/model/data";
import {
  buildArticlePayload,
  getWebPushConfig,
  sendPush,
  validatePushSubscription,
} from "@/lib/push";

export const runtime = "nodejs";
export const maxDuration = 30;

const DEFAULT_DELAY_SECONDS = 10;

/**
 * テスト通知。すぐにレスポンスを返し、送信は after() で少し遅らせて行う
 * （アプリを閉じてから通知が届く様子を試せるように）。
 */
export async function POST(request: Request) {
  if (!getWebPushConfig()) {
    return NextResponse.json(
      { error: "Push env vars are not configured." },
      { status: 500 },
    );
  }

  const body = (await request.json().catch(() => ({}))) as {
    subscription?: unknown;
    articleId?: unknown;
    delaySeconds?: unknown;
  };
  const subscription = validatePushSubscription(body.subscription);
  if (!subscription) {
    return NextResponse.json(
      { error: "Invalid push subscription." },
      { status: 400 },
    );
  }

  const article =
    (typeof body.articleId === "string" && findNewsById(body.articleId)) ||
    newsData[Math.floor(Math.random() * newsData.length)];
  const delaySeconds =
    typeof body.delaySeconds === "number" && Number.isFinite(body.delaySeconds)
      ? Math.min(Math.max(body.delaySeconds, 0), 20)
      : DEFAULT_DELAY_SECONDS;

  after(async () => {
    if (delaySeconds > 0) {
      await new Promise((resolve) => setTimeout(resolve, delaySeconds * 1000));
    }
    await sendPush(subscription, buildArticlePayload(article));
  });

  return NextResponse.json({ ok: true, delaySeconds, articleId: article.id });
}
