import { NextResponse } from "next/server";

import { summarizeMetrics } from "@/entities/metrics/lib/summary";
import { isAuthorizedAdminRequest } from "@/lib/admin";
import { lastDates, loadMetrics } from "@/lib/metrics";

export const runtime = "nodejs";

/**
 * 管理用：直近 N 日の集計（既定 7 日、最大 90 日）。
 * curl -H "Authorization: Bearer $PUSH_ADMIN_SECRET" "$APP_URL/api/metrics/summary?days=7"
 */
export async function GET(request: Request) {
  if (!isAuthorizedAdminRequest(request)) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const days = Math.min(
    Math.max(Number(new URL(request.url).searchParams.get("days")) || 7, 1),
    90,
  );
  const dates = lastDates(days);
  const rows = await loadMetrics(dates);

  return NextResponse.json(summarizeMetrics(rows, dates[0], dates.at(-1)!), {
    headers: { "Cache-Control": "no-store" },
  });
}
