/**
 * 計測するイベント。個人を特定する情報（ID・Cookie など）は一切記録せず、
 * 「日付 × 記事 × 流入元」ごとの回数だけを数える。
 */
export const METRIC_EVENTS = [
  "article_view",
  "story_complete",
  "source_click",
] as const;
export type MetricEvent = (typeof METRIC_EVENTS)[number];

/** どこから記事に来たか */
export const METRIC_VIAS = ["push", "x", "line", "app", "direct"] as const;
export type MetricVia = (typeof METRIC_VIAS)[number];

export const METRIC_EVENT_LABELS: Record<MetricEvent, string> = {
  article_view: "記事を開いた",
  story_complete: "3枚読み終えた",
  source_click: "元記事へ進んだ",
};

export const METRIC_VIA_LABELS: Record<MetricVia, string> = {
  push: "通知",
  x: "X",
  line: "LINE",
  app: "アプリ内",
  direct: "直接・その他",
};

export function isMetricEvent(value: unknown): value is MetricEvent {
  return (
    typeof value === "string" &&
    (METRIC_EVENTS as readonly string[]).includes(value)
  );
}

export function isMetricVia(value: unknown): value is MetricVia {
  return (
    typeof value === "string" &&
    (METRIC_VIAS as readonly string[]).includes(value)
  );
}

export interface MetricRow {
  /** "YYYY-MM-DD"（日本時間） */
  date: string;
  event: MetricEvent;
  articleId: string;
  via: MetricVia;
  count: number;
}

export interface FunnelCounts {
  views: number;
  completes: number;
  sourceClicks: number;
  /** 読了率 = 読了 / 閲覧 */
  completeRate: number | null;
  /** 元記事へ進んだ率 = 元記事クリック / 読了（このアプリの一番大事な数字） */
  sourceRate: number | null;
}
