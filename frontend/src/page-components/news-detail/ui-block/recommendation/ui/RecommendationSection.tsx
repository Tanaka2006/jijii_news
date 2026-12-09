import type { NewsEntity } from "@/entities/news/model/types";
import { NewsCardPanel } from "@/page-components/home/ui-block/today-news/ui/components/NewsCardPanel";

interface RecommendationSectionProps {
  articles: NewsEntity[];
}

export function RecommendationSection({
  articles,
}: RecommendationSectionProps) {
  if (articles.length === 0) return null;

  return (
    <section aria-labelledby="related-title" className="space-y-3">
      <h2 id="related-title" className="text-sm font-semibold">
        次はこれも読んでみる？
      </h2>
      {articles.map((article) => (
        <NewsCardPanel key={article.id} article={article} />
      ))}
    </section>
  );
}
