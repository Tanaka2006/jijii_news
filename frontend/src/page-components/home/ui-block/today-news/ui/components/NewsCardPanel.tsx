"use client";

import Image from "next/image";
import Link from "next/link";
import { Bookmark, Check } from "lucide-react";

import { newsCategoryTheme } from "@/entities/news/model/category-theme";
import { formatNewsDate } from "@/entities/news/lib/format";
import { formatSourceLabel } from "@/entities/news/lib/source";
import type { NewsEntity } from "@/entities/news/model/types";
import { useReadingStats } from "@/shared/lib/reading-log";
import { toggleSavedNews, useSavedNewsIds } from "@/shared/lib/saved-news";
import { Badge } from "@/shared/ui/shadcn/ui/badge";
import { cn } from "@/shared/ui/shadcn/lib/utils";

interface NewsCardPanelProps {
  article: NewsEntity;
  showSaveButton?: boolean;
  eagerImage?: boolean;
}

/** ホーム・検索・保存・関連ニュースで共通のニュースカード */
export function NewsCardPanel({
  article,
  showSaveButton = true,
  eagerImage = false,
}: NewsCardPanelProps) {
  const savedIds = useSavedNewsIds();
  const { readIds } = useReadingStats();
  const isSaved = savedIds.includes(article.id);
  const isRead = readIds.has(article.id);
  const theme = newsCategoryTheme[article.category];
  const thumbnailImageUrl = article.thumbnail?.imageUrl;
  const sourceLabel = formatSourceLabel(article);

  return (
    <article className="relative overflow-hidden rounded-2xl border bg-card shadow-xs transition-transform duration-150 hover:-translate-y-0.5 motion-reduce:transition-none motion-reduce:hover:translate-y-0">
      <div
        aria-hidden="true"
        className={cn("absolute inset-y-0 left-0 w-1.5", theme.lineClassName)}
      />
      <Link
        href={`/news/${article.id}`}
        className="block rounded-[inherit] p-3 pl-4 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
      >
        <div className="relative aspect-[2/1] overflow-hidden rounded-xl bg-muted/40">
          {thumbnailImageUrl ? (
            <Image
              src={thumbnailImageUrl}
              alt={article.thumbnail.alt}
              fill
              className="object-cover"
              sizes="(max-width: 448px) 100vw, 420px"
              priority={eagerImage}
            />
          ) : null}
        </div>
        <div className="mt-3 flex items-center gap-2">
          <Badge variant="outline" className={theme.badgeClassName}>
            {article.category}
          </Badge>
          <span className="text-xs text-muted-foreground">
            {formatNewsDate(article.timestamp)}
            {sourceLabel ? ` ・ ${sourceLabel}` : ""}
          </span>
          {isRead ? (
            <span className="flex items-center gap-0.5 text-xs text-emerald-700">
              <Check className="size-3" aria-hidden="true" />
              読んだ
            </span>
          ) : null}
        </div>
        <h3
          className={cn(
            "mt-2 text-base leading-relaxed font-semibold",
            showSaveButton && "pr-10",
          )}
        >
          {article.headline}
        </h3>
      </Link>
      {showSaveButton ? (
        <button
          type="button"
          aria-pressed={isSaved}
          aria-label={isSaved ? "保存を取り消す" : "あとで読むために保存"}
          onClick={() => toggleSavedNews(article.id)}
          className="absolute right-2 bottom-2 flex size-10 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted"
        >
          <Bookmark
            className={cn("size-5", isSaved && "fill-blue-600 text-blue-600")}
            aria-hidden="true"
          />
        </button>
      ) : null}
    </article>
  );
}
