import { describe, expect, it } from "vitest";

import { newsData } from "@/entities/news/model/data";
import {
  buildArticlePayload,
  pickArticleOfTheDay,
  validateCategories,
  validatePushSubscription,
} from "./push";

describe("push helpers", () => {
  it("通知の本文はおじさん構文、タップ先は記事ページ", () => {
    const article = newsData[0];
    const payload = buildArticlePayload(article);
    expect(payload.body).toBe(article.notificationHook);
    expect(payload.url).toBe(`/news/${article.id}?via=push`);
  });

  it("カテゴリに合う記事を日替わりで選ぶ", () => {
    const day1 = pickArticleOfTheDay(
      ["経済"],
      new Date("2026-12-01T00:00:00Z"),
    );
    const day2 = pickArticleOfTheDay(
      ["経済"],
      new Date("2026-12-02T00:00:00Z"),
    );
    expect(day1?.category).toBe("経済");
    expect(day2?.category).toBe("経済");
    expect(day1?.id).not.toBe(day2?.id);
  });

  it("不正なカテゴリは捨て、空なら全カテゴリにする", () => {
    expect(validateCategories(["経済", "うそ"])).toEqual(["経済"]);
    expect(validateCategories("x").length).toBe(5);
  });

  it("https 以外の endpoint は受け付けない", () => {
    expect(
      validatePushSubscription({
        endpoint: "http://x",
        keys: { auth: "a", p256dh: "b" },
      }),
    ).toBeNull();
  });
});
