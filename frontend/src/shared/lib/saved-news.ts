"use client";

import { createLocalStore } from "./local-store";

const savedStore = createLocalStore<string[]>("jijii:saved-news", []);

export function useSavedNewsIds(): string[] {
  return savedStore.useValue();
}

export function toggleSavedNews(newsId: string): boolean {
  const isSaved = savedStore.get().includes(newsId);
  savedStore.set((current) =>
    isSaved ? current.filter((id) => id !== newsId) : [newsId, ...current],
  );
  return !isSaved;
}
