import type { NewsEntity } from "@/entities/news/model/types";
import type { HomeCategory } from "@/page-components/home/model/types";

import { CategoryTabs } from "@/page-components/home/ui-block/today-news/ui/components/CategoryTabs";
import { NewsCardPanel } from "@/page-components/home/ui-block/today-news/ui/components/NewsCardPanel";

interface TodayNewsSectionProps {
  selectedCategory: HomeCategory;
  articles: NewsEntity[];
  onSelectCategory: (category: HomeCategory) => void;
}

export function TodayNewsSection({
  selectedCategory,
  articles,
  onSelectCategory,
}: TodayNewsSectionProps) {
  return (
    <section aria-label="ニュース一覧" className="flex min-h-0 flex-1 flex-col">
      <CategoryTabs
        selectedCategory={selectedCategory}
        onSelectCategory={onSelectCategory}
      />
      <div className="flex flex-col gap-3 px-4 pt-1 pb-28">
        {articles.map((article, index) => (
          <NewsCardPanel
            key={article.id}
            article={article}
            eagerImage={index === 0}
          />
        ))}
        {articles.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border bg-muted/30 px-4 py-10 text-center text-sm text-muted-foreground">
            このカテゴリのニュースはまだないヨ
          </div>
        ) : null}
        <p className="pt-2 text-center text-xs text-muted-foreground">
          ※ 掲載中のニュースは2026年3月時点のデモデータです
        </p>
      </div>
    </section>
  );
}
