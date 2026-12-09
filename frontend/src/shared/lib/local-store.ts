"use client";

import { useSyncExternalStore } from "react";

/**
 * localStorage に保存する小さな状態ストア。
 * - サーバー描画時は初期値を返す（ハイドレーションエラーを防ぐ）
 * - 同じページ内の別コンポーネントにも変更が即座に伝わる
 * - プライベートブラウズなどで localStorage が使えなくても落ちない
 */
export function createLocalStore<T>(
  key: string,
  initialValue: T,
  /** サーバー描画時の値（初回表示でチラつかせたくない場合に指定） */
  serverValue: T = initialValue,
) {
  const listeners = new Set<() => void>();
  let cache: T | undefined;

  function read(): T {
    if (cache !== undefined) return cache;
    try {
      const raw = window.localStorage.getItem(key);
      cache = raw === null ? initialValue : (JSON.parse(raw) as T);
    } catch {
      cache = initialValue;
    }
    return cache;
  }

  function set(next: T | ((current: T) => T)) {
    const value =
      typeof next === "function" ? (next as (current: T) => T)(read()) : next;
    cache = value;
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // 保存できなくても、このページの中では状態を保つ
    }
    listeners.forEach((listener) => listener());
  }

  function subscribe(listener: () => void) {
    listeners.add(listener);
    const onStorage = (event: StorageEvent) => {
      if (event.key === key) {
        cache = undefined;
        listener();
      }
    };
    window.addEventListener("storage", onStorage);
    return () => {
      listeners.delete(listener);
      window.removeEventListener("storage", onStorage);
    };
  }

  function useValue(): T {
    return useSyncExternalStore(subscribe, read, () => serverValue);
  }

  return { get: read, set, useValue };
}
