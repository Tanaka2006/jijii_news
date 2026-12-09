"use client";

import { useMemo } from "react";
import { Search, X } from "lucide-react";

import { searchArticles } from "@/entities/news/lib/search";
import type { NewsEntity } from "@/entities/news/model/types";
import { NewsCardPanel } from "@/page-components/home/ui-block/today-news/ui/components/NewsCardPanel";

const SUGGESTIONS = ["イラン", "予算", "AI", "株価", "ディズニー"];

interface SearchSectionProps {
  articles: NewsEntity[];
  query: string;
  onQueryChange: (query: string) => void;
}

export function SearchSection({
  articles,
  query,
  onQueryChange,
}: SearchSectionProps) {
  const results = useMemo(
    () => searchArticles(articles, query),
    [articles, query],
  );
  const hasQuery = query.trim().length > 0;

  return (
    <section className="flex flex-1 flex-col gap-4 px-4 pt-4 pb-28">
      <form
        role="search"
        onSubmit={(event) => event.preventDefault()}
        className="relative"
      >
        <label htmlFor="news-search" className="sr-only">
          キーワードで記事を検索
        </label>
        <Search
          className="absolute top-1/2 left-4 size-4 -translate-y-1/2 text-muted-foreground"
          aria-hidden="true"
        />
        <input
          id="news-search"
          type="search"
          enterKeyHint="search"
          value={query}
          onChange={(event) => onQueryChange(event.target.value)}
          placeholder="キーワードで記事を検索"
          className="h-11 w-full rounded-full border border-input bg-background pr-11 pl-11 text-base placeholder:text-muted-foreground focus:border-ring focus:ring-2 focus:ring-ring/40 focus:outline-none [&::-webkit-search-cancel-button]:hidden"
        />
        {hasQuery ? (
          <button
            type="button"
            onClick={() => onQueryChange("")}
            aria-label="検索ワードを消す"
            className="absolute top-1/2 right-2 flex size-8 -translate-y-1/2 items-center justify-center rounded-full text-muted-foreground hover:bg-muted"
          >
            <X className="size-4" />
          </button>
        ) : null}
      </form>

      {!hasQuery ? (
        <div className="space-y-2">
          <p className="text-xs text-muted-foreground">
            よく読まれているキーワード
          </p>
          <div className="flex flex-wrap gap-2">
            {SUGGESTIONS.map((word) => (
              <button
                key={word}
                type="button"
                onClick={() => onQueryChange(word)}
                className="rounded-full border px-3 py-1.5 text-sm hover:bg-muted"
              >
                {word}
              </button>
            ))}
          </div>
        </div>
      ) : results.length === 0 ? (
        <p className="py-16 text-center text-sm text-muted-foreground">
          「{query}」に当てはまる記事は見つからなかったヨ💦
        </p>
      ) : (
        <div className="space-y-3">
          <p className="text-xs text-muted-foreground" aria-live="polite">
            {results.length}件の記事が見つかりました
          </p>
          {results.map((article) => (
            <NewsCardPanel key={article.id} article={article} />
          ))}
        </div>
      )}
    </section>
  );
}
