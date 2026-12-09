import type { Edition } from "@/entities/news/lib/edition";
import type { NewsEntity } from "@/entities/news/model/types";
import type { HomeCategory } from "@/page-components/home/model/types";
import { CategoryTabs } from "@/page-components/home/ui-block/today-news/ui/components/CategoryTabs";
import { EditionSection } from "@/page-components/home/ui-block/today-news/ui/components/EditionSection";
import { NewsCardPanel } from "@/page-components/home/ui-block/today-news/ui/components/NewsCardPanel";

interface TodayNewsSectionProps {
  edition: Edition | null;
  selectedCategory: HomeCategory;
  /** 「今日の3本」以外の記事（カテゴリで絞り込み済み） */
  backNumbers: NewsEntity[];
  onSelectCategory: (category: HomeCategory) => void;
}

export function TodayNewsSection({
  edition,
  selectedCategory,
  backNumbers,
  onSelectCategory,
}: TodayNewsSectionProps) {
  return (
    <div className="flex min-h-0 flex-1 flex-col pb-28">
      {edition ? <EditionSection edition={edition} /> : null}

      <section
        aria-labelledby="back-numbers-title"
        className="mt-8 flex flex-col"
      >
        <h2 id="back-numbers-title" className="px-4 text-sm font-semibold">
          これまでのニュース
        </h2>
        <CategoryTabs
          selectedCategory={selectedCategory}
          onSelectCategory={onSelectCategory}
        />
        <div className="flex flex-col gap-3 px-4 pt-1">
          {backNumbers.map((article) => (
            <NewsCardPanel key={article.id} article={article} />
          ))}
          {backNumbers.length === 0 ? (
            <div className="rounded-xl border border-dashed border-border bg-muted/30 px-4 py-10 text-center text-sm text-muted-foreground">
              このカテゴリのニュースはまだないヨ
            </div>
          ) : null}
          <p className="pt-2 text-center text-xs text-muted-foreground">
            ※ 掲載中のニュースは2026年3月時点のデモデータです
          </p>
        </div>
      </section>
    </div>
  );
}
