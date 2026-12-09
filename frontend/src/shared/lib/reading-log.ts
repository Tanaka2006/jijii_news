"use client";

import { createLocalStore } from "./local-store";

/** 日付（YYYY-MM-DD）ごとに読み終えた記事IDを記録する */
type ReadingLog = Record<string, string[]>;

const readingStore = createLocalStore<ReadingLog>("jijii:reading-log", {});

export function toDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/** 今日から遡って、1日も途切れずに読んだ日数 */
export function calcStreak(log: ReadingLog, today: Date): number {
  let streak = 0;
  const cursor = new Date(today);
  // 今日まだ読んでいなくても、昨日まで続いていればその日数を数える
  if (!log[toDateKey(cursor)]?.length) cursor.setDate(cursor.getDate() - 1);
  while (log[toDateKey(cursor)]?.length) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

export function recordRead(newsId: string, now = new Date()) {
  const key = toDateKey(now);
  readingStore.set((log) => {
    const today = log[key] ?? [];
    if (today.includes(newsId)) return log;
    return { ...log, [key]: [...today, newsId] };
  });
}

export function useReadingStats(now = new Date()) {
  const log = readingStore.useValue();
  const readIds = new Set(Object.values(log).flat());
  return {
    readIds,
    todayCount: log[toDateKey(now)]?.length ?? 0,
    streak: calcStreak(log, now),
  };
}
