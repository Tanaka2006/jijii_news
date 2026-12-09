import { NextResponse } from "next/server";

import { isMetricEvent, isMetricVia } from "@/entities/metrics/model/types";
import { findNewsById } from "@/entities/news/model/data";
import { recordMetric } from "@/lib/metrics";

export const runtime = "nodejs";

/** 連打・いたずら対策（関数インスタンスごとの簡易制限） */
const LIMIT_PER_MINUTE = 60;
const log = new Map<string, number[]>();
function isRateLimited(ip: string) {
  const now = Date.now();
  const recent = (log.get(ip) ?? []).filter((t) => now - t < 60_000);
  recent.push(now);
  log.set(ip, recent);
  if (log.size > 5000) log.clear();
  return recent.length > LIMIT_PER_MINUTE;
}

/**
 * 計測イベントの受け口。個人を特定する情報は受け取らず、回数だけを数える。
 * sendBeacon から呼ばれるので、本文は text/plain の JSON でも受け付ける。
 */
export async function POST(request: Request) {
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  if (isRateLimited(ip)) {
    return new NextResponse(null, { status: 429 });
  }

  const body = (await request
    .text()
    .then((text) => JSON.parse(text))
    .catch(() => ({}))) as {
    event?: unknown;
    articleId?: unknown;
    via?: unknown;
  };

  if (
    !isMetricEvent(body.event) ||
    typeof body.articleId !== "string" ||
    !findNewsById(body.articleId) ||
    !isMetricVia(body.via)
  ) {
    return NextResponse.json({ error: "Invalid event." }, { status: 400 });
  }

  try {
    await recordMetric(body.event, body.articleId, body.via);
  } catch (error) {
    console.error("Metric record failed:", error);
  }
  // 計測の失敗でユーザー体験を邪魔しないよう、常に 204 を返す
  return new NextResponse(null, { status: 204 });
}
