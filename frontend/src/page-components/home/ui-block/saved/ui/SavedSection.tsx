"use client";

import { Bookmark } from "lucide-react";

import type { NewsEntity } from "@/entities/news/model/types";
import { NewsCardPanel } from "@/page-components/home/ui-block/today-news/ui/components/NewsCardPanel";
import { useSavedNewsIds } from "@/shared/lib/saved-news";
import { Button } from "@/shared/ui/shadcn/ui/button";

interface SavedSectionProps {
  articles: NewsEntity[];
  onGoHome: () => void;
}

export function SavedSection({ articles, onGoHome }: SavedSectionProps) {
  const savedIds = useSavedNewsIds();
  // 保存した順（新しく保存したものが上）
  const saved = savedIds
    .map((id) => articles.find((article) => article.id === id))
    .filter((article): article is NewsEntity => Boolean(article));

  return (
    <section className="flex flex-1 flex-col gap-3 px-4 pt-4 pb-28">
      <h2 className="text-sm font-semibold">保存したニュース</h2>
      {saved.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-3 py-16 text-center">
          <Bookmark
            className="size-10 text-muted-foreground/40"
            aria-hidden="true"
          />
          <p className="text-sm text-muted-foreground">
            あとで読みたい記事は
            <Bookmark className="mx-1 inline size-3.5" aria-label="保存" />
            で保存できるヨ
          </p>
          <Button type="button" variant="outline" onClick={onGoHome}>
            ニュースを見に行く
          </Button>
        </div>
      ) : (
        saved.map((article) => (
          <NewsCardPanel key={article.id} article={article} />
        ))
      )}
    </section>
  );
}
