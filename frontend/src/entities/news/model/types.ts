import type { GlossaryTermEntity } from "@/entities/glossary-term/model/types";

export type NewsCategory = "国際" | "政治" | "経済" | "テクノロジー" | "社会";

export const NEWS_CATEGORIES: NewsCategory[] = [
  "国際",
  "政治",
  "経済",
  "テクノロジー",
  "社会",
];

export function isNewsCategory(value: unknown): value is NewsCategory {
  return (
    typeof value === "string" && (NEWS_CATEGORIES as string[]).includes(value)
  );
}

export interface NewsStoryCard {
  id?: string | number;
  label: string;
  headline: string;
  body: string;
  headlineHighlightedTerms?: GlossaryTermEntity[];
  highlightedTerms?: GlossaryTermEntity[];
}

export interface NewsThumbnail {
  imageUrl?: string;
  alt: string;
}

/** 元記事の出典。ニュースの信頼性と著作権のために、分かるものは必ず入れる。 */
export interface NewsSource {
  name: string;
  url: string;
}

export interface NewsEntity {
  id: string;
  category: NewsCategory;
  headline: string;
  /** "YYYY/MM/DD" 形式 */
  timestamp: string;
  /** おじさん構文のプッシュ通知文 */
  notificationHook: string;
  thumbnail: NewsThumbnail;
  cards: NewsStoryCard[];
  source?: NewsSource;
}
