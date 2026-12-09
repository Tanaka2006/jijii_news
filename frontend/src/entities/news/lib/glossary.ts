import { glossaryTerms } from "@/entities/glossary-term/model/data";
import type { GlossaryTermEntity } from "@/entities/glossary-term/model/types";
import type { NewsEntity, NewsStoryCard } from "@/entities/news/model/types";

/** テキストに含まれる用語を、長い用語から順に返す（「生成AI」を「AI」より優先するため）。 */
export function findGlossaryTerms(
  text: string,
  terms: GlossaryTermEntity[] = glossaryTerms,
): GlossaryTermEntity[] {
  return terms
    .filter((term) => text.includes(term.term))
    .sort((a, b) => b.term.length - a.term.length);
}

export function attachGlossaryTerms(article: NewsEntity): NewsEntity {
  return {
    ...article,
    cards: article.cards.map((card): NewsStoryCard => ({
      ...card,
      headlineHighlightedTerms: findGlossaryTerms(card.headline),
      highlightedTerms: findGlossaryTerms(card.body),
    })),
  };
}

/**
 * 本文を「ただの文字列」と「用語」に分割する。
 * 同じ用語は最初の1回だけボタンにする（何度もハイライトされるとうるさいため）。
 */
export function getInteractiveSegments(
  text: string,
  terms: GlossaryTermEntity[] | undefined,
): Array<string | GlossaryTermEntity> {
  if (!terms?.length) return [text];

  const sortedTerms = [...terms].sort((a, b) => b.term.length - a.term.length);
  const used = new Set<string>();
  const segments: Array<string | GlossaryTermEntity> = [];
  let buffer = "";
  let index = 0;

  while (index < text.length) {
    const matched = sortedTerms.find(
      (term) => !used.has(term.id) && text.startsWith(term.term, index),
    );
    // 長い用語の一部（例:「生成AI」の中の「AI」）は飛ばす
    const coveredByLonger = sortedTerms.find(
      (term) => used.has(term.id) && text.startsWith(term.term, index),
    );

    if (matched) {
      if (buffer) segments.push(buffer);
      buffer = "";
      segments.push(matched);
      used.add(matched.id);
      index += matched.term.length;
    } else if (coveredByLonger) {
      buffer += coveredByLonger.term;
      index += coveredByLonger.term.length;
    } else {
      buffer += text[index];
      index += 1;
    }
  }

  if (buffer) segments.push(buffer);
  return segments;
}
