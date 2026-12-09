import type { NewsEntity, NewsSource } from "@/entities/news/model/types";

/**
 * X（旧Twitter）の投稿 URL から投稿 ID を取り出す。
 * x.com / twitter.com / mobile.twitter.com の /<user>/status/<id> 形式に対応。
 */
export function parseXPostId(url: string | undefined): string | null {
  if (!url) return null;
  try {
    const parsed = new URL(url);
    const host = parsed.hostname.replace(/^(www|mobile)\./, "");
    if (
      parsed.protocol !== "https:" ||
      !["x.com", "twitter.com"].includes(host)
    ) {
      return null;
    }
    const match = /^\/[^/]+\/status(?:es)?\/(\d{5,25})\/?$/.exec(
      parsed.pathname,
    );
    return match ? match[1] : null;
  } catch {
    return null;
  }
}

export function isSafeSourceUrl(url: string): boolean {
  try {
    return new URL(url).protocol === "https:";
  } catch {
    return false;
  }
}

/** 表示してよい出典だけを返す（https 以外は捨てる） */
export function getSources(article: NewsEntity): NewsSource[] {
  return (article.sources ?? []).filter((source) =>
    isSafeSourceUrl(source.url),
  );
}

/** 一覧などで使う短い出典表記（例:「NHK ほか」） */
export function formatSourceLabel(article: NewsEntity): string | null {
  const sources = getSources(article);
  if (sources.length === 0) return null;
  return sources.length > 1 ? `${sources[0].name} ほか` : sources[0].name;
}

export function getHostname(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}
