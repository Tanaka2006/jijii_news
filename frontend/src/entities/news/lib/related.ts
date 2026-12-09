import type { NewsEntity } from "@/entities/news/model/types";
import { findGlossaryTerms } from "./glossary";

/**
 * 日本語は単語の間に空白がないので、漢字・カタカナ・英数字の「かたまり」を
 * キーワードとして取り出す（例:「日経平均株価」「ディズニー」「OpenAI」）。
 */
export function extractKeywords(text: string): Set<string> {
  const matches =
    text.match(/[一-龯々]{2,}|[ァ-ヴー]{3,}|[A-Za-z][A-Za-z0-9]+/g) ?? [];
  return new Set(matches);
}

function articleText(article: NewsEntity): string {
  return [
    article.headline,
    ...article.cards.map((c) => `${c.headline} ${c.body}`),
  ].join(" ");
}

export function getRelatedArticles(
  current: NewsEntity,
  all: NewsEntity[],
  limit = 2,
): NewsEntity[] {
  const currentText = articleText(current);
  const currentKeywords = extractKeywords(currentText);
  const currentTerms = new Set(findGlossaryTerms(currentText).map((t) => t.id));

  return all
    .filter((candidate) => candidate.id !== current.id)
    .map((candidate) => {
      const text = articleText(candidate);
      let score = 0;
      if (candidate.category === current.category) score += 3;
      for (const term of findGlossaryTerms(text)) {
        if (currentTerms.has(term.id)) score += 2;
      }
      for (const keyword of extractKeywords(text)) {
        if (currentKeywords.has(keyword)) score += 1;
      }
      return { candidate, score };
    })
    .sort(
      (a, b) =>
        b.score - a.score ||
        b.candidate.timestamp.localeCompare(a.candidate.timestamp),
    )
    .slice(0, limit)
    .map(({ candidate }) => candidate);
}
