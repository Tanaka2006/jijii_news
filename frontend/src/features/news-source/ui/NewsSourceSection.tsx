import { ExternalLink, Newspaper } from "lucide-react";

import {
  getHostname,
  getSources,
  parseXPostId,
} from "@/entities/news/lib/source";
import type { NewsEntity } from "@/entities/news/model/types";
import { XPostEmbed } from "./XPostEmbed";

interface NewsSourceSectionProps {
  article: NewsEntity;
  /** 元記事・元の投稿へのリンクが押されたとき（計測用） */
  onSourceClick?: () => void;
}

/**
 * 「元のニュース」セクション。
 * じじいにゅーすのカードは独自にまとめた解説なので、
 * 正確な内容は元記事で確認できるように、出典と元の投稿をはっきり見せる。
 */
export function NewsSourceSection({
  article,
  onSourceClick,
}: NewsSourceSectionProps) {
  const sources = getSources(article);
  const postId = parseXPostId(article.xPostUrl);

  return (
    <section
      id="news-source"
      aria-labelledby="news-source-title"
      className="space-y-3 scroll-mt-4"
    >
      <div className="flex items-center gap-2">
        <Newspaper className="size-4" aria-hidden="true" />
        <h2 id="news-source-title" className="text-sm font-semibold">
          元のニュース
        </h2>
      </div>

      {postId && article.xPostUrl ? (
        <XPostEmbed
          postId={postId}
          postUrl={article.xPostUrl}
          onLinkClick={onSourceClick}
        />
      ) : null}

      {sources.length > 0 ? (
        <ul className="space-y-2">
          {sources.map((source) => (
            <li key={source.url}>
              <a
                href={source.url}
                target="_blank"
                rel="noopener noreferrer"
                onClick={onSourceClick}
                className="flex items-center justify-between gap-3 rounded-xl border bg-card px-4 py-3 transition-colors hover:bg-muted"
              >
                <span className="min-w-0">
                  <span className="block text-sm font-semibold">
                    {source.kind === "official"
                      ? `${source.name}の発表を見る`
                      : `${source.name}で記事を読む`}
                  </span>
                  <span className="block truncate text-xs text-muted-foreground">
                    {getHostname(source.url)}
                  </span>
                </span>
                <ExternalLink
                  className="size-4 shrink-0 text-muted-foreground"
                  aria-hidden="true"
                />
              </a>
            </li>
          ))}
        </ul>
      ) : !postId ? (
        <p className="rounded-xl border border-dashed px-4 py-3 text-sm text-muted-foreground">
          この記事の出典は準備中です。
        </p>
      ) : null}

      <p className="text-xs leading-relaxed text-muted-foreground">
        カードの内容は、じじいにゅーすが元のニュースをもとに独自にまとめた解説です。
        正確な情報は元記事で確かめてネ。
      </p>
    </section>
  );
}
