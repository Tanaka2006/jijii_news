import type { NewsEntity } from "@/entities/news/model/types";

export function searchArticles(
  articles: NewsEntity[],
  query: string,
): NewsEntity[] {
  const normalized = query.normalize("NFKC").toLowerCase().trim();
  if (!normalized) return [];

  const words = normalized.split(/\s+/);
  return articles.filter((article) => {
    const haystack = [
      article.headline,
      article.category,
      ...article.cards.flatMap((card) => [card.headline, card.body]),
    ]
      .join(" ")
      .normalize("NFKC")
      .toLowerCase();
    return words.every((word) => haystack.includes(word));
  });
}
