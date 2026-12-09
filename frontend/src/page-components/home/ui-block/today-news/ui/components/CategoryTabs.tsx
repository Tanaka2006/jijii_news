"use client";

import { useEffect, useRef } from "react";

import { newsCategoryTheme } from "@/entities/news/model/category-theme";
import { NEWS_CATEGORIES } from "@/entities/news/model/types";
import type { HomeCategory } from "@/page-components/home/model/types";
import { cn } from "@/shared/ui/shadcn/lib/utils";

const categories: HomeCategory[] = ["すべて", ...NEWS_CATEGORIES];

interface CategoryTabsProps {
  selectedCategory: HomeCategory;
  onSelectCategory: (category: HomeCategory) => void;
}

export function CategoryTabs({
  selectedCategory,
  onSelectCategory,
}: CategoryTabsProps) {
  const selectedRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    selectedRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "nearest",
      inline: "center",
    });
  }, [selectedCategory]);

  return (
    <div
      role="group"
      aria-label="カテゴリで絞り込む"
      className="flex gap-2 overflow-x-auto px-4 py-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
    >
      {categories.map((category) => {
        const isSelected = category === selectedCategory;
        const selectedClassName =
          category === "すべて"
            ? "border-foreground bg-foreground text-background"
            : newsCategoryTheme[category].badgeClassName;

        return (
          <button
            key={category}
            type="button"
            ref={isSelected ? selectedRef : null}
            aria-pressed={isSelected}
            onClick={() => onSelectCategory(category)}
            className={cn(
              "shrink-0 rounded-full border px-3 py-1.5 text-sm transition-colors",
              isSelected
                ? cn(selectedClassName, "font-semibold")
                : "border-border bg-background text-muted-foreground hover:text-foreground",
            )}
          >
            {category}
          </button>
        );
      })}
    </div>
  );
}
