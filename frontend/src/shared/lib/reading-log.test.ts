import { describe, expect, it } from "vitest";

import { calcStreak } from "./reading-log";

describe("calcStreak", () => {
  const today = new Date(2026, 11, 9);
  it("今日まで3日連続", () => {
    expect(
      calcStreak(
        { "2026-12-07": ["1"], "2026-12-08": ["2"], "2026-12-09": ["3"] },
        today,
      ),
    ).toBe(3);
  });
  it("今日まだ読んでいなくても昨日までの連続は数える", () => {
    expect(
      calcStreak({ "2026-12-07": ["1"], "2026-12-08": ["2"] }, today),
    ).toBe(2);
  });
  it("途切れたら0", () => {
    expect(calcStreak({ "2026-12-01": ["1"] }, today)).toBe(0);
  });
});
