import { describe, expect, it } from "vitest";

import type { MetricRow } from "@/entities/metrics/model/types";
import { lastDates, parseHash, toMetricDate } from "@/lib/metrics";
import { summarizeMetrics, toFunnel } from "./summary";

const row = (partial: Partial<MetricRow>): MetricRow => ({
  date: "2026-12-10",
  event: "article_view",
  articleId: "20",
  via: "push",
  count: 1,
  ...partial,
});

describe("toFunnel", () => {
  it("読了率と元記事へ進んだ率を計算する", () => {
    const funnel = toFunnel([
      row({ count: 10 }),
      row({ event: "story_complete", count: 8 }),
      row({ event: "source_click", count: 2 }),
    ]);
    expect(funnel).toEqual({
      views: 10,
      completes: 8,
      sourceClicks: 2,
      completeRate: 0.8,
      sourceRate: 0.25,
    });
  });

  it("分母が0なら率は null", () => {
    expect(toFunnel([]).completeRate).toBeNull();
    expect(toFunnel([]).sourceRate).toBeNull();
  });
});

describe("summarizeMetrics", () => {
  it("流入元・記事・日付ごとにまとめる", () => {
    const summary = summarizeMetrics(
      [
        row({ count: 5 }),
        row({ via: "x", count: 3 }),
        row({ articleId: "19", count: 9, date: "2026-12-09" }),
      ],
      "2026-12-09",
      "2026-12-10",
    );
    expect(summary.total.views).toBe(17);
    expect(summary.byVia.map((v) => [v.via, v.views])).toEqual([
      ["push", 14],
      ["x", 3],
    ]);
    expect(summary.byArticle[0]).toMatchObject({ articleId: "19", views: 9 });
    expect(summary.byDate.map((d) => d.date)).toEqual([
      "2026-12-09",
      "2026-12-10",
    ]);
  });
});

describe("metrics store helpers", () => {
  it("日付は日本時間で区切る", () => {
    // UTC 15:30 = 日本時間の翌日 0:30
    expect(toMetricDate(new Date("2026-12-09T15:30:00Z"))).toBe("2026-12-10");
  });

  it("直近N日の日付を古い順に返す", () => {
    expect(lastDates(3, new Date("2026-12-10T03:00:00Z"))).toEqual([
      "2026-12-08",
      "2026-12-09",
      "2026-12-10",
    ]);
  });

  it("Redis の HGETALL を行に変換し、不正なフィールドは捨てる", () => {
    expect(
      parseHash("2026-12-10", [
        "article_view|20|push",
        "4",
        "story_complete|20|x",
        "2",
        "hack|20|push",
        "9",
        "article_view|20|unknown",
        "1",
      ]),
    ).toEqual([
      row({ count: 4 }),
      row({ event: "story_complete", via: "x", count: 2 }),
    ]);
  });
});
