import {
  METRIC_VIAS,
  type FunnelCounts,
  type MetricRow,
  type MetricVia,
} from "@/entities/metrics/model/types";

function rate(numerator: number, denominator: number) {
  return denominator > 0
    ? Math.round((numerator / denominator) * 1000) / 1000
    : null;
}

export function toFunnel(rows: MetricRow[]): FunnelCounts {
  const sum = (event: MetricRow["event"]) =>
    rows
      .filter((r) => r.event === event)
      .reduce((total, r) => total + r.count, 0);
  const views = sum("article_view");
  const completes = sum("story_complete");
  const sourceClicks = sum("source_click");
  return {
    views,
    completes,
    sourceClicks,
    completeRate: rate(completes, views),
    sourceRate: rate(sourceClicks, completes),
  };
}

export interface MetricsSummary {
  from: string;
  to: string;
  total: FunnelCounts;
  /** 流入元ごと（「閲覧」は流入元で記録、読了・元記事クリックも同じ流入元に紐づける） */
  byVia: Array<{ via: MetricVia } & FunnelCounts>;
  byArticle: Array<{ articleId: string } & FunnelCounts>;
  byDate: Array<{ date: string } & FunnelCounts>;
}

function groupBy<K extends string>(
  rows: MetricRow[],
  key: (row: MetricRow) => K,
) {
  const map = new Map<K, MetricRow[]>();
  for (const row of rows) {
    const k = key(row);
    map.set(k, [...(map.get(k) ?? []), row]);
  }
  return map;
}

export function summarizeMetrics(
  rows: MetricRow[],
  from: string,
  to: string,
): MetricsSummary {
  const byArticle = [...groupBy(rows, (r) => r.articleId)]
    .map(([articleId, items]) => ({ articleId, ...toFunnel(items) }))
    .sort((a, b) => b.views - a.views);
  const byDate = [...groupBy(rows, (r) => r.date)]
    .map(([date, items]) => ({ date, ...toFunnel(items) }))
    .sort((a, b) => a.date.localeCompare(b.date));
  const viaGroups = groupBy(rows, (r) => r.via);
  const byVia = METRIC_VIAS.map((via) => ({
    via,
    ...toFunnel(viaGroups.get(via) ?? []),
  })).filter((v) => v.views + v.completes + v.sourceClicks > 0);

  return { from, to, total: toFunnel(rows), byVia, byArticle, byDate };
}
