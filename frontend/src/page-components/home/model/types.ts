import type { NewsCategory } from "@/entities/news/model/types";

export const HOME_TABS = ["home", "search", "saved", "settings"] as const;
export type HomeTab = (typeof HOME_TABS)[number];

export type HomeCategory = "すべて" | NewsCategory;

export function parseHomeTab(value: unknown): HomeTab {
  return typeof value === "string" &&
    (HOME_TABS as readonly string[]).includes(value)
    ? (value as HomeTab)
    : "home";
}
