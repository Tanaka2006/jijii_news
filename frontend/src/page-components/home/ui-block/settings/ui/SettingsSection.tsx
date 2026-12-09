"use client";

import { useMemo } from "react";
import Image from "next/image";
import { toast } from "sonner";

import {
  NEWS_CATEGORIES,
  type NewsCategory,
  type NewsEntity,
} from "@/entities/news/model/types";
import {
  PushNotificationSection,
  syncNotificationCategories,
} from "@/features/push-notification/ui/PushNotificationSection";
import {
  setNotificationCategories,
  useNotificationCategories,
} from "@/shared/lib/notification-settings";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/shared/ui/shadcn/ui/card";
import { Switch } from "@/shared/ui/shadcn/ui/switch";

interface SettingsSectionProps {
  articles: NewsEntity[];
}

export function SettingsSection({ articles }: SettingsSectionProps) {
  const categories = useNotificationCategories();
  const sampleArticle = useMemo(
    () =>
      articles.find((article) => categories.includes(article.category)) ??
      articles[0],
    [articles, categories],
  );

  const handleToggle = (category: NewsCategory, checked: boolean) => {
    if (!checked && categories.length === 1) {
      toast.warning("通知カテゴリは最低1つ選んでネ");
      return;
    }
    const next = checked
      ? NEWS_CATEGORIES.filter((c) => c === category || categories.includes(c))
      : categories.filter((c) => c !== category);
    setNotificationCategories(next);
    void syncNotificationCategories(next).catch(() => {
      toast.error("通知設定をサーバーに保存できませんでした");
    });
  };

  return (
    <section className="flex flex-1 flex-col gap-4 px-4 pt-4 pb-28">
      <div
        aria-label="通知のプレビュー"
        className="rounded-2xl bg-zinc-900 p-4 text-white"
      >
        <p className="text-xs text-white/60">こんな通知が届くヨ</p>
        <div className="mt-2 flex gap-3 rounded-xl bg-white/10 p-3 backdrop-blur">
          <Image
            src="/icons/icon-192.png"
            alt=""
            width={36}
            height={36}
            className="size-9 shrink-0 rounded-lg"
          />
          <div className="min-w-0 text-sm">
            <p className="font-semibold">じじいにゅーす</p>
            <p className="mt-0.5 leading-relaxed text-white/85">
              {sampleArticle.notificationHook}
            </p>
          </div>
        </div>
      </div>

      <PushNotificationSection
        categories={categories}
        sampleArticleId={sampleArticle.id}
      />

      <Card>
        <CardHeader>
          <CardTitle className="text-base">通知するカテゴリー</CardTitle>
          <p className="text-sm text-muted-foreground">
            選んだカテゴリーのニュースだけ届きます
          </p>
        </CardHeader>
        <CardContent>
          <ul className="divide-y">
            {NEWS_CATEGORIES.map((category) => {
              const checked = categories.includes(category);
              const id = `notify-${category}`;
              return (
                <li
                  key={category}
                  className="flex items-center justify-between py-3"
                >
                  <label htmlFor={id} className="text-sm font-medium">
                    {category}
                  </label>
                  <Switch
                    id={id}
                    checked={checked}
                    onCheckedChange={(value) => handleToggle(category, value)}
                  />
                </li>
              );
            })}
          </ul>
        </CardContent>
      </Card>
    </section>
  );
}
