"use client";

import {
  Bookmark,
  Home,
  Search,
  Settings,
  type LucideIcon,
} from "lucide-react";

import type { HomeTab } from "@/page-components/home/model/types";
import { cn } from "@/shared/ui/shadcn/lib/utils";

const items: Array<{ tab: HomeTab; label: string; icon: LucideIcon }> = [
  { tab: "home", label: "ホーム", icon: Home },
  { tab: "search", label: "検索", icon: Search },
  { tab: "saved", label: "保存", icon: Bookmark },
  { tab: "settings", label: "設定", icon: Settings },
];

interface BottomNavigationProps {
  activeTab: HomeTab;
  onTabChange: (tab: HomeTab) => void;
}

export function BottomNavigation({
  activeTab,
  onTabChange,
}: BottomNavigationProps) {
  return (
    <nav
      aria-label="メインメニュー"
      className="fixed inset-x-0 bottom-0 z-30 mx-auto w-full max-w-md border-t bg-background/95 px-2 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] backdrop-blur"
    >
      <ul className="grid grid-cols-4 gap-1">
        {items.map(({ tab, label, icon: Icon }) => {
          const isActive = activeTab === tab;
          return (
            <li key={tab}>
              <button
                type="button"
                aria-current={isActive ? "page" : undefined}
                onClick={() => onTabChange(tab)}
                className={cn(
                  "flex h-12 w-full flex-col items-center justify-center gap-1 rounded-xl text-muted-foreground transition-colors hover:bg-muted/60",
                  isActive && "bg-muted font-semibold text-foreground",
                )}
              >
                <Icon className="size-5" aria-hidden="true" />
                <span className="text-[11px]">{label}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
