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
  /** 媒体名（例: NHK、日本経済新聞、外務省） */
  name: string;
  /** 元記事・発表ページの URL（https のみ） */
  url: string;
  /**
   * 種類。表示の文言と、扱いの目安に使う。
   * - "media": 報道機関の記事（リンクのみ。本文は使わない）
   * - "official": 官公庁・企業などの一次発表
   */
  kind?: "media" | "official";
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
  /** 元記事。1件目がメインの出典として一覧などに表示される */
  sources?: NewsSource[];
  /**
   * 元のニュースを紹介している X の投稿 URL（報道機関などの公式アカウント推奨）。
   * X 公式の埋め込みで表示する。例: https://x.com/nhk_news/status/1234567890
   */
  xPostUrl?: string;
}
