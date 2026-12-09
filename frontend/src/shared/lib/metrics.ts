"use client";

import {
  isMetricVia,
  type MetricEvent,
  type MetricVia,
} from "@/entities/metrics/model/types";

/**
 * 計測イベントを送る。ページを離れる直前（元記事リンクのクリックなど）でも
 * 届くように sendBeacon を優先する。失敗しても画面には何も影響させない。
 */
export function trackMetric(
  event: MetricEvent,
  articleId: string,
  via: MetricVia,
) {
  try {
    const body = JSON.stringify({ event, articleId, via });
    if (
      navigator.sendBeacon?.(
        "/api/metrics",
        new Blob([body], { type: "text/plain" }),
      )
    ) {
      return;
    }
    void fetch("/api/metrics", {
      method: "POST",
      body,
      keepalive: true,
      headers: { "Content-Type": "text/plain" },
    }).catch(() => {});
  } catch {
    // 計測は失敗しても無視する
  }
}

/** URL の ?via=push / x / line を読む（なければ undefined） */
export function readViaParam(search: string): MetricVia | undefined {
  const via = new URLSearchParams(search).get("via");
  return isMetricVia(via) ? via : undefined;
}
