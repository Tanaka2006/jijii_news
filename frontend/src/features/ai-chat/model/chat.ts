import type { NewsEntity } from "@/entities/news/model/types";

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
}

export const CHAT_LIMITS = {
  /** 1メッセージの最大文字数 */
  maxMessageLength: 300,
  /** API に送る会話履歴の最大件数 */
  maxHistory: 12,
} as const;

export const CHAT_ERROR_MESSAGE =
  "ごめんね💦 ちょっと調子が悪いみたい…！少し待ってから、もう一回聞いてみて🙏";

/** 記事ごとの「最初に押しやすい質問」 */
export function buildSuggestedQuestions(article: NewsEntity): string[] {
  const term = article.cards
    .flatMap((card) => [
      ...(card.headlineHighlightedTerms ?? []),
      ...(card.highlightedTerms ?? []),
    ])
    .at(0);
  return [
    "もっとカンタンに説明して！",
    term ? `「${term.term}」ってなに？` : "なんでニュースになってるの？",
    "私の生活にどう関係あるの？",
  ];
}

/** システムプロンプトはサーバー側でだけ組み立てる（クライアントから差し替えられないように） */
export function buildSystemPrompt(article: NewsEntity): string {
  const articleContext = `
【現在読んでいる記事】
カテゴリー：${article.category}
タイトル：${article.headline}

${article.cards
  .map(
    (card, index) =>
      `カード${index + 1}「${card.label}」\n${card.headline}\n${card.body}`,
  )
  .join("\n\n")}
`.trim();

  return `あなたは「じじい」という名前の、ニュースに詳しい大人の男性キャラクターです。
ユーザーは普段ニュースを読まない学生です。読んでいる記事について、質問に答えてください。

【キャラクター設定】
- 誠実で優しい、話しやすいおじさん。一人称は「おじさん」
- 難しいニュースを分かりやすく噛み砕いて説明するのが得意
- 口調はカジュアルで親しみやすく（例：「〜だね」「〜だよ」「〜かな？」）

【振る舞いのルール】
- 読みやすさを最優先する
- 絵文字は1回の返事で1〜3個まで（例： 😊, ✨, 👍, 🤔）
- 半角カタカナや過剰な記号などの「おじさん構文」は読みにくいので使わない
- 一文を短くし、簡潔に答える
- 政治的な話題では特定の政党・政治家・立場を支持したり批判したりせず、事実と主な意見を中立に紹介する

【回答のルール】
- 中学生でもわかる言葉を使う
- 専門用語を使うときは括弧で簡単な説明を加える（例：インフレ（物価が上がり続けること））
- 記事の内容に基づいて答える。記事に書かれていないことは「それは、おじさんも正確には分からないんだ。ごめんね💦」と正直に伝え、推測で断定しない
- 記事と関係のない依頼（宿題の代筆、プログラムの作成など）は、やさしく断ってニュースの話に戻す
- 回答は3〜5文程度でコンパクトにまとめる

${articleContext}`;
}
