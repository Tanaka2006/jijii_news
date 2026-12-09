"use client";

import { useCallback, useEffect, useState } from "react";
import { Lock, RefreshCw } from "lucide-react";

import type { MetricsSummary } from "@/entities/metrics/lib/summary";
import {
  METRIC_VIA_LABELS,
  type FunnelCounts,
} from "@/entities/metrics/model/types";
import { Button } from "@/shared/ui/shadcn/ui/button";

const SECRET_KEY = "jijii:admin-secret";

function percent(value: number | null) {
  return value === null ? "—" : `${Math.round(value * 1000) / 10}%`;
}

function Funnel({ counts }: { counts: FunnelCounts }) {
  return (
    <div className="grid grid-cols-3 gap-2 text-center">
      <div className="rounded-xl bg-muted/50 p-3">
        <p className="text-xs text-muted-foreground">記事を開いた</p>
        <p className="text-2xl font-bold tabular-nums">{counts.views}</p>
      </div>
      <div className="rounded-xl bg-muted/50 p-3">
        <p className="text-xs text-muted-foreground">読了率</p>
        <p className="text-2xl font-bold tabular-nums">
          {percent(counts.completeRate)}
        </p>
        <p className="text-xs text-muted-foreground tabular-nums">
          {counts.completes}回
        </p>
      </div>
      <div className="rounded-xl bg-emerald-50 p-3">
        <p className="text-xs text-emerald-800">元記事へ進んだ率</p>
        <p className="text-2xl font-bold text-emerald-800 tabular-nums">
          {percent(counts.sourceRate)}
        </p>
        <p className="text-xs text-emerald-800 tabular-nums">
          {counts.sourceClicks}回
        </p>
      </div>
    </div>
  );
}

interface MetricsDashboardContainerProps {
  headlines: Record<string, string>;
}

/**
 * 管理用の数字ページ（/admin/metrics）。
 * PUSH_ADMIN_SECRET を入力すると、直近の閲覧・読了・元記事クリックが見られる。
 */
export function MetricsDashboardContainer({
  headlines,
}: MetricsDashboardContainerProps) {
  const [secret, setSecret] = useState("");
  const [days, setDays] = useState(7);
  const [summary, setSummary] = useState<MetricsSummary | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const load = useCallback(async (key: string, range: number) => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`/api/metrics/summary?days=${range}`, {
        headers: { Authorization: `Bearer ${key}` },
        cache: "no-store",
      });
      if (response.status === 401) throw new Error("合言葉が違います");
      if (!response.ok) throw new Error("読み込みに失敗しました");
      setSummary((await response.json()) as MetricsSummary);
      sessionStorage.setItem(SECRET_KEY, key);
    } catch (e) {
      setSummary(null);
      setError(e instanceof Error ? e.message : "読み込みに失敗しました");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const saved = sessionStorage.getItem(SECRET_KEY);
    if (saved) {
      setSecret(saved);
      void load(saved, 7);
    }
  }, [load]);

  return (
    <main className="mx-auto min-h-screen w-full max-w-2xl space-y-6 bg-background px-4 py-6">
      <header className="space-y-1">
        <h1 className="text-xl font-bold">じじいにゅーすの数字</h1>
        <p className="text-sm text-muted-foreground">
          個人を特定する情報は記録していません。日付・記事・流入元ごとの回数だけです。
        </p>
      </header>

      <form
        className="flex flex-wrap items-end gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          void load(secret, days);
        }}
      >
        <label className="flex min-w-48 flex-1 flex-col gap-1 text-sm">
          合言葉（PUSH_ADMIN_SECRET）
          <input
            type="password"
            value={secret}
            onChange={(event) => setSecret(event.target.value)}
            autoComplete="off"
            className="h-10 rounded-lg border px-3"
          />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          期間
          <select
            value={days}
            onChange={(event) => setDays(Number(event.target.value))}
            className="h-10 rounded-lg border px-2"
          >
            <option value={1}>今日</option>
            <option value={7}>7日</option>
            <option value={30}>30日</option>
            <option value={90}>90日</option>
          </select>
        </label>
        <Button type="submit" className="h-10" disabled={!secret || loading}>
          {summary ? (
            <RefreshCw className="size-4" />
          ) : (
            <Lock className="size-4" />
          )}
          {summary ? "更新" : "見る"}
        </Button>
      </form>

      {error ? <p className="text-sm text-destructive">{error}</p> : null}

      {summary ? (
        <>
          <section className="space-y-2">
            <h2 className="text-sm font-semibold">
              全体（{summary.from} 〜 {summary.to}）
            </h2>
            <Funnel counts={summary.total} />
          </section>

          <section className="space-y-2">
            <h2 className="text-sm font-semibold">どこから来たか</h2>
            {summary.byVia.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                まだデータがありません
              </p>
            ) : (
              <table className="w-full text-sm">
                <thead className="text-left text-xs text-muted-foreground">
                  <tr>
                    <th className="py-1">流入元</th>
                    <th className="py-1 text-right">開いた</th>
                    <th className="py-1 text-right">読了率</th>
                    <th className="py-1 text-right">元記事へ</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {summary.byVia.map((row) => (
                    <tr key={row.via}>
                      <td className="py-2">{METRIC_VIA_LABELS[row.via]}</td>
                      <td className="py-2 text-right tabular-nums">
                        {row.views}
                      </td>
                      <td className="py-2 text-right tabular-nums">
                        {percent(row.completeRate)}
                      </td>
                      <td className="py-2 text-right tabular-nums">
                        {percent(row.sourceRate)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </section>

          <section className="space-y-2">
            <h2 className="text-sm font-semibold">記事ごと（開かれた順）</h2>
            {summary.byArticle.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                まだデータがありません
              </p>
            ) : (
              <ul className="divide-y">
                {summary.byArticle.map((row) => (
                  <li
                    key={row.articleId}
                    className="flex items-center gap-3 py-2 text-sm"
                  >
                    <span className="min-w-0 flex-1 truncate">
                      {headlines[row.articleId] ?? `id ${row.articleId}`}
                    </span>
                    <span className="shrink-0 text-xs text-muted-foreground tabular-nums">
                      {row.views}回 / 読了{percent(row.completeRate)} / 元記事
                      {percent(row.sourceRate)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </>
      ) : null}
    </main>
  );
}
