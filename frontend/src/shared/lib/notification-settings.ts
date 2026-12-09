"use client";

import {
  NEWS_CATEGORIES,
  type NewsCategory,
} from "@/entities/news/model/types";
import { createLocalStore } from "./local-store";

const categoryStore = createLocalStore<NewsCategory[]>(
  "jijii:notification-categories",
  NEWS_CATEGORIES,
);

export const useNotificationCategories = categoryStore.useValue;
export const setNotificationCategories = categoryStore.set;
export const getNotificationCategories = categoryStore.get;
