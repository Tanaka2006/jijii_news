"use client";

import { useEffect, useMemo, useState } from "react";

import { getLatestEdition } from "@/entities/news/lib/edition";
import { newsData } from "@/entities/news/model/data";
import {
  parseHomeTab,
  type HomeCategory,
  type HomeTab,
} from "@/page-components/home/model/types";
import { isNewsCategory } from "@/entities/news/model/types";
import { HeroSection } from "@/page-components/home/ui-block/hero/ui/HeroSection";
import { OnboardingSection } from "@/page-components/home/ui-block/onboarding/ui/OnboardingSection";
import { SavedSection } from "@/page-components/home/ui-block/saved/ui/SavedSection";
import { SearchSection } from "@/page-components/home/ui-block/search/ui/SearchSection";
import { SettingsSection } from "@/page-components/home/ui-block/settings/ui/SettingsSection";
import { TodayNewsSection } from "@/page-components/home/ui-block/today-news/ui/TodayNewsSection";
import { BottomNavigation } from "@/widgets/bottom-navigation/ui/BottomNavigation";

interface HomeContainerProps {
  initialTab: HomeTab;
  initialQuery: string;
  initialCategory: HomeCategory;
}

function buildUrl(tab: HomeTab, query: string, category: HomeCategory) {
  const params = new URLSearchParams();
  if (tab !== "home") params.set("tab", tab);
  if (tab === "search" && query) params.set("q", query);
  if (tab === "home" && category !== "すべて") params.set("cat", category);
  const qs = params.toString();
  return qs ? `/?${qs}` : "/";
}

export function HomeContainer({
  initialTab,
  initialQuery,
  initialCategory,
}: HomeContainerProps) {
  const [activeTab, setActiveTab] = useState<HomeTab>(initialTab);
  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [selectedCategory, setSelectedCategory] =
    useState<HomeCategory>(initialCategory);

  // URL → 画面の状態。ブラウザの「戻る」や、記事から戻ってきたときに使う
  useEffect(() => {
    const syncFromUrl = () => {
      const params = new URLSearchParams(window.location.search);
      setActiveTab(parseHomeTab(params.get("tab")));
      setSearchQuery(params.get("q") ?? "");
      const cat = params.get("cat");
      setSelectedCategory(isNewsCategory(cat) ? cat : "すべて");
    };
    syncFromUrl();
    window.addEventListener("popstate", syncFromUrl);
    return () => window.removeEventListener("popstate", syncFromUrl);
  }, []);

  // 検索ワードやカテゴリは「履歴を増やさず」URLに反映（戻ってきた時に同じ状態を復元するため）
  useEffect(() => {
    const url = buildUrl(activeTab, searchQuery, selectedCategory);
    if (url !== `${window.location.pathname}${window.location.search}`) {
      window.history.replaceState(null, "", url);
    }
  }, [activeTab, searchQuery, selectedCategory]);

  const handleTabChange = (tab: HomeTab) => {
    if (tab === activeTab) {
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    window.history.pushState(
      null,
      "",
      buildUrl(tab, searchQuery, selectedCategory),
    );
    setActiveTab(tab);
    window.scrollTo({ top: 0 });
  };

  const edition = useMemo(() => getLatestEdition(newsData), []);
  const backNumbers = useMemo(() => {
    const editionIds = new Set(edition?.articles.map((a) => a.id));
    return newsData.filter(
      (article) =>
        !editionIds.has(article.id) &&
        (selectedCategory === "すべて" ||
          article.category === selectedCategory),
    );
  }, [edition, selectedCategory]);

  return (
    <div className="min-h-screen bg-muted/30">
      <div className="mx-auto flex min-h-screen max-w-md flex-col bg-background shadow-sm">
        <HeroSection />
        <main className="flex flex-1 flex-col">
          {activeTab === "home" && (
            <>
              <OnboardingSection
                onOpenSettings={() => handleTabChange("settings")}
              />
              <TodayNewsSection
                edition={edition}
                selectedCategory={selectedCategory}
                backNumbers={backNumbers}
                onSelectCategory={setSelectedCategory}
              />
            </>
          )}
          {activeTab === "search" && (
            <SearchSection
              articles={newsData}
              query={searchQuery}
              onQueryChange={setSearchQuery}
            />
          )}
          {activeTab === "saved" && (
            <SavedSection
              articles={newsData}
              onGoHome={() => handleTabChange("home")}
            />
          )}
          {activeTab === "settings" && <SettingsSection articles={newsData} />}
        </main>
        <BottomNavigation activeTab={activeTab} onTabChange={handleTabChange} />
      </div>
    </div>
  );
}
