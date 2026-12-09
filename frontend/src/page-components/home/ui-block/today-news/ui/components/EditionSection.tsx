"use client";

import { PartyPopper } from "lucide-react";

import type { Edition } from "@/entities/news/lib/edition";
import { formatNewsDate } from "@/entities/news/lib/format";
import { NewsCardPanel } from "@/page-components/home/ui-block/today-news/ui/components/NewsCardPanel";
import { useReadingStats } from "@/shared/lib/reading-log";

interface EditionSectionProps {
  edition: Edition;
}

/** ホームの主役。「今日の3本」 */
export function EditionSection({ edition }: EditionSectionProps) {
  const { readIds } = useReadingStats();
  const total = edition.articles.length;
  const readCount = edition.articles.filter((a) => readIds.has(a.id)).length;
  const allRead = total > 0 && readCount === total;
  const title = edition.isToday
    ? "今日の3本"
    : `${formatNewsDate(edition.date)}の3本`;

  return (
    <section aria-labelledby="edition-title" className="px-4 pt-4">
      <div className="flex items-end justify-between gap-3">
        <div>
          <h2 id="edition-title" className="text-lg font-bold">
            {title}
          </h2>
          <p className="text-xs text-muted-foreground">
            1本30秒。全部読んでも2分かからないヨ
          </p>
        </div>
        <div
          className="flex items-center gap-2"
          aria-label={`${total}本中${readCount}本読んだ`}
        >
          <div className="flex gap-1" aria-hidden="true">
            {edition.articles.map((article) => (
              <span
                key={article.id}
                className={
                  readIds.has(article.id)
                    ? "size-2.5 rounded-full bg-emerald-500"
                    : "size-2.5 rounded-full bg-muted-foreground/25"
                }
              />
            ))}
          </div>
          <span className="text-xs font-semibold tabular-nums">
            {readCount}/{total}
          </span>
        </div>
      </div>

      {allRead ? (
        <p className="mt-3 flex items-center gap-2 rounded-xl bg-emerald-50 px-3 py-2 text-sm font-semibold text-emerald-800">
          <PartyPopper className="size-4" aria-hidden="true" />
          {edition.isToday
            ? "今日の3本、ぜんぶ読んだネ！また明日ﾈ👋"
            : "3本ぜんぶ読んだネ！おつかれさま👏"}
        </p>
      ) : null}

      <ol className="mt-3 flex flex-col gap-3">
        {edition.articles.map((article, index) => (
          <li key={article.id} className="relative">
            <span
              aria-hidden="true"
              className="absolute top-5 left-5 z-10 rounded-full bg-zinc-900/85 px-2.5 py-1 text-xs font-bold text-white"
            >
              {index + 1}本目
            </span>
            <NewsCardPanel article={article} eagerImage={index === 0} />
          </li>
        ))}
      </ol>
    </section>
  );
}
