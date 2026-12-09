"use client";

/**
 * アプリ内で何回ページ遷移したかを数える。
 * 通知やURL直開きで記事に来たとき（= アプリ内の履歴がない）に
 * 「戻る」でアプリの外へ出てしまわないようにするために使う。
 */
let visitedPages = 0;
let lastPathname: string | null = null;

export function markPageVisit(pathname: string) {
  if (pathname === lastPathname) return;
  lastPathname = pathname;
  visitedPages += 1;
}

export function hasInAppHistory() {
  return visitedPages > 1;
}
