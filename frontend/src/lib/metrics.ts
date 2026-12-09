import {
  isMetricEvent,
  isMetricVia,
  type MetricEvent,
  type MetricRow,
  type MetricVia,
} from "@/entities/metrics/model/types";
import { getKvConfig, runKvCommand } from "@/lib/kv";

/** 何日分残すか（これより古い日は Redis が自動で消す） */
const RETENTION_DAYS = 90;
const keyFor = (date: string) => `metrics:${date}`;
const fieldFor = (event: MetricEvent, articleId: string, via: MetricVia) =>
  `${event}|${articleId}|${via}`;

/** KV 未設定時（開発用） */
const memory = new Map<string, Map<string, number>>();

/** 日本時間の "YYYY-MM-DD" */
export function toMetricDate(date: Date): string {
  return new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Tokyo" }).format(
    date,
  );
}

export function lastDates(days: number, now = new Date()): string[] {
  return Array.from({ length: days }, (_, i) =>
    toMetricDate(new Date(now.getTime() - (days - 1 - i) * 86_400_000)),
  );
}

export async function recordMetric(
  event: MetricEvent,
  articleId: string,
  via: MetricVia,
  now = new Date(),
) {
  const date = toMetricDate(now);
  const field = fieldFor(event, articleId, via);

  if (!getKvConfig()) {
    const day = memory.get(date) ?? new Map<string, number>();
    day.set(field, (day.get(field) ?? 0) + 1);
    memory.set(date, day);
    return;
  }
  await runKvCommand(["HINCRBY", keyFor(date), field, "1"]);
  await runKvCommand(["EXPIRE", keyFor(date), String(RETENTION_DAYS * 86_400)]);
}

/** Redis の HGETALL（[field, value, field, value, ...]）を行に変換 */
export function parseHash(date: string, flat: unknown): MetricRow[] {
  if (!Array.isArray(flat)) return [];
  const rows: MetricRow[] = [];
  for (let i = 0; i + 1 < flat.length; i += 2) {
    const [event, articleId, via] = String(flat[i]).split("|");
    const count = Number(flat[i + 1]);
    if (
      isMetricEvent(event) &&
      articleId &&
      isMetricVia(via) &&
      Number.isFinite(count)
    ) {
      rows.push({ date, event, articleId, via, count });
    }
  }
  return rows;
}

export async function loadMetrics(dates: string[]): Promise<MetricRow[]> {
  if (!getKvConfig()) {
    return dates.flatMap((date) =>
      parseHash(date, [...(memory.get(date) ?? new Map()).entries()].flat()),
    );
  }
  const results = await Promise.all(
    dates.map(async (date) =>
      parseHash(date, await runKvCommand(["HGETALL", keyFor(date)])),
    ),
  );
  return results.flat();
}
