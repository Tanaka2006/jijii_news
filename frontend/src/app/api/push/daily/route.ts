import { NextResponse } from "next/server";

import {
  buildArticlePayload,
  getSubscribers,
  getWebPushConfig,
  pickArticleOfTheDay,
  sendPush,
} from "@/lib/push";
import { isAuthorizedAdminRequest } from "@/lib/admin";

export const runtime = "nodejs";
export const maxDuration = 60;

/**
 * 毎日の定期配信。GitHub Actions（.github/workflows/daily-push.yml）から1日1回呼ばれる。
 * 端末ごとに、通知カテゴリに合う「今日の1本」を送る。
 */
async function handle(request: Request) {
  if (!getWebPushConfig()) {
    return NextResponse.json(
      { error: "Push env vars are not configured." },
      { status: 500 },
    );
  }
  if (!isAuthorizedAdminRequest(request)) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const now = new Date();
  const subscribers = await getSubscribers();
  const results = await Promise.all(
    subscribers.map(async (subscriber) => {
      const article = pickArticleOfTheDay(subscriber.categories, now);
      if (!article) return "skipped" as const;
      return sendPush(subscriber.subscription, buildArticlePayload(article));
    }),
  );

  return NextResponse.json({
    ok: true,
    sent: results.filter((r) => r === "sent").length,
    gone: results.filter((r) => r === "gone").length,
    failed: results.filter((r) => r === "failed").length,
    total: subscribers.length,
  });
}

export const GET = handle;
export const POST = handle;
