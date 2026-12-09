import { describe, expect, it } from "vitest";

import { glossaryTerms } from "@/entities/glossary-term/model/data";
import { newsData, findNewsById } from "@/entities/news/model/data";
import { formatNewsDate } from "./format";
import { getInteractiveSegments } from "./glossary";
import { extractKeywords, getRelatedArticles } from "./related";
import { searchArticles } from "./search";

const term = (name: string) => glossaryTerms.find((t) => t.term === name)!;

describe("formatNewsDate", () => {
  it("YYYY/MM/DD を「M月D日」にする", () => {
    expect(formatNewsDate("2026/03/05")).toBe("3月5日");
  });
  it("形式が違うときはそのまま返す", () => {
    expect(formatNewsDate("きのう")).toBe("きのう");
  });
});

describe("getInteractiveSegments", () => {
  it("用語をボタン用に切り出す", () => {
    const segments = getInteractiveSegments("今年の春闘で給料が上がった", [
      term("春闘"),
    ]);
    expect(segments).toEqual(["今年の", term("春闘"), "で給料が上がった"]);
  });

  it("長い用語を優先し、中の短い用語は重ねてハイライトしない", () => {
    const segments = getInteractiveSegments("生成AIとAI", [
      term("AI"),
      term("生成AI"),
    ]);
    expect(segments).toEqual([term("生成AI"), "と", term("AI")]);
  });

  it("同じ用語は最初の1回だけハイライトする", () => {
    const segments = getInteractiveSegments("円安と円安", [term("円安")]);
    expect(segments).toEqual([term("円安"), "と円安"]);
  });
});

describe("related articles", () => {
  it("日本語の文章からキーワードを取り出せる", () => {
    const keywords = extractKeywords(
      "日経平均株価が上がり、ディズニーとOpenAIが話題",
    );
    expect(keywords.has("日経平均株価")).toBe(true);
    expect(keywords.has("ディズニー")).toBe(true);
    expect(keywords.has("OpenAI")).toBe(true);
  });

  it("自分自身は含めず、指定件数だけ返す", () => {
    const current = newsData[0];
    const related = getRelatedArticles(current, newsData, 2);
    expect(related).toHaveLength(2);
    expect(related.map((a) => a.id)).not.toContain(current.id);
  });

  it("Sora の記事には、ほかの Sora の記事が関連として出る", () => {
    const sora = findNewsById("19")!;
    const related = getRelatedArticles(sora, newsData, 2).map((a) => a.id);
    expect(related.some((id) => id === "10" || id === "11")).toBe(true);
  });
});

describe("searchArticles", () => {
  it("全角で検索しても半角カナの見出しにヒットする", () => {
    const results = searchArticles(newsData, "イラン");
    expect(results.some((a) => a.headline.includes("ｲﾗﾝ"))).toBe(true);
  });
  it("空白区切りは AND 検索", () => {
    expect(searchArticles(newsData, "Sora ディズニー").length).toBeGreaterThan(
      0,
    );
    expect(searchArticles(newsData, "Sora 春闘")).toHaveLength(0);
  });
  it("空文字では何も返さない", () => {
    expect(searchArticles(newsData, "  ")).toEqual([]);
  });
});

describe("newsData", () => {
  it("新しい順に並んでいる", () => {
    const dates = newsData.map((a) => a.timestamp);
    expect([...dates].sort().reverse()).toEqual(dates);
  });
  it("id が重複していない", () => {
    expect(new Set(newsData.map((a) => a.id)).size).toBe(newsData.length);
  });
});

describe("sources", async () => {
  const { parseXPostId, formatSourceLabel, getSources } =
    await import("./source");

  it("x.com / twitter.com の投稿URLからIDを取り出す", () => {
    expect(
      parseXPostId("https://x.com/nhk_news/status/1904567890123456789"),
    ).toBe("1904567890123456789");
    expect(
      parseXPostId("https://twitter.com/nhk_news/status/123456789?s=20"),
    ).toBe("123456789");
    expect(parseXPostId("https://mobile.twitter.com/a/status/123456789/")).toBe(
      "123456789",
    );
  });

  it("投稿以外のURLや危ないURLは受け付けない", () => {
    expect(parseXPostId("https://x.com/nhk_news")).toBeNull();
    expect(parseXPostId("http://x.com/a/status/123456789")).toBeNull();
    expect(parseXPostId("https://evil.example/a/status/123456789")).toBeNull();
    expect(parseXPostId("javascript:alert(1)")).toBeNull();
  });

  it("出典は https のみ表示し、複数あれば「ほか」をつける", () => {
    const base = newsData[0];
    const article = {
      ...base,
      sources: [
        { name: "NHK", url: "https://www3.nhk.or.jp/news/" },
        { name: "あやしい", url: "javascript:alert(1)" },
        { name: "日経", url: "https://www.nikkei.com/" },
      ],
    };
    expect(getSources(article).map((s) => s.name)).toEqual(["NHK", "日経"]);
    expect(formatSourceLabel(article)).toBe("NHK ほか");
    expect(formatSourceLabel({ ...base, sources: [] })).toBeNull();
  });

  it("データに入っている出典とX投稿URLはすべて正しい形式", () => {
    for (const article of newsData) {
      for (const source of article.sources ?? []) {
        expect(
          source.url.startsWith("https://"),
          `${article.id}: ${source.url}`,
        ).toBe(true);
      }
      if (article.xPostUrl) {
        expect(
          parseXPostId(article.xPostUrl),
          `${article.id}: ${article.xPostUrl}`,
        ).not.toBeNull();
      }
    }
  });
});

describe("今日の3本と公開ルール", async () => {
  const { getLatestEdition, toNewsDate } = await import("./edition");

  it("いちばん新しい日付から3本を選ぶ", () => {
    const edition = getLatestEdition(
      newsData,
      new Date("2026-12-10T00:00:00Z"),
    )!;
    expect(edition.articles).toHaveLength(3);
    expect(new Set(edition.articles.map((a) => a.timestamp)).size).toBe(1);
    expect(edition.date).toBe(newsData[0].timestamp);
    expect(edition.isToday).toBe(false);
  });

  it("その日の号なら isToday になる（日本時間）", () => {
    const now = new Date("2026-03-25T16:00:00Z"); // 日本時間 3/26 1:00
    expect(toNewsDate(now)).toBe("2026/03/26");
    expect(getLatestEdition(newsData, now)!.isToday).toBe(true);
  });

  it("公開中の記事にはすべて出典がある", () => {
    for (const article of newsData) {
      expect(article.sources?.length ?? 0, `id ${article.id}`).toBeGreaterThan(
        0,
      );
    }
  });

  it("下書きの記事は公開データに含まれない", () => {
    for (const id of ["2", "3", "4", "5"]) {
      expect(findNewsById(id)).toBeNull();
    }
  });
});
