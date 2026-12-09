import type { Metadata } from "next";

import { newsData } from "@/entities/news/model/data";
import { MetricsDashboardContainer } from "@/page-components/admin-metrics/ui/MetricsDashboardContainer";

export const metadata: Metadata = {
  title: "数字を見る（管理用）",
  robots: { index: false, follow: false },
};

export default function Page() {
  const headlines = Object.fromEntries(newsData.map((a) => [a.id, a.headline]));
  return <MetricsDashboardContainer headlines={headlines} />;
}
