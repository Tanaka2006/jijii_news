import type { NewsEntity } from "@/entities/news/model/types";

export const EDITION_SIZE = 3;

/** 日本時間の "YYYY/MM/DD" */
export function toNewsDate(date: Date): string {
  const parts = new Intl.DateTimeFormat("ja-JP", {
    timeZone: "Asia/Tokyo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
  return `${get("year")}/${get("month")}/${get("day")}`;
}

export interface Edition {
  /** "YYYY/MM/DD" */
  date: string;
  /** 今日の日付の号かどうか（デモデータのように古い号のときは false） */
  isToday: boolean;
  articles: NewsEntity[];
}

/**
 * 「今日の3本」：いちばん新しい日付の記事から3本。
 * 記事は新しい順に並んでいる前提（newsData はそう並べてある）。
 */
export function getLatestEdition(
  articles: NewsEntity[],
  now: Date = new Date(),
  size = EDITION_SIZE,
): Edition | null {
  const latest = articles[0];
  if (!latest) return null;
  return {
    date: latest.timestamp,
    isToday: latest.timestamp === toNewsDate(now),
    articles: articles
      .filter((a) => a.timestamp === latest.timestamp)
      .slice(0, size),
  };
}
