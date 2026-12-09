"use client";

import Image from "next/image";
import { Flame } from "lucide-react";

import { useReadingStats } from "@/shared/lib/reading-log";

export function HeroSection() {
  const { streak, todayCount } = useReadingStats();

  return (
    <header className="sticky top-0 z-20 border-b bg-background/95 px-4 py-3 backdrop-blur">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Image
            src="/image/jijii.webp"
            alt=""
            width={44}
            height={44}
            priority
            className="size-11"
          />
          <div>
            <h1 className="text-lg leading-tight font-bold tracking-tight">
              じじいにゅーす
            </h1>
            <p className="text-xs text-muted-foreground">
              {todayCount > 0
                ? `今日は${todayCount}本読んだネ👍`
                : "今日のニュース、3枚でざっくりいこう"}
            </p>
          </div>
        </div>
        {streak > 1 ? (
          <div
            className="flex items-center gap-1 rounded-full bg-orange-50 px-3 py-1 text-xs font-semibold text-orange-700"
            aria-label={`${streak}日連続で読んでいます`}
          >
            <Flame className="size-3.5" aria-hidden="true" />
            {streak}日連続
          </div>
        ) : null}
      </div>
    </header>
  );
}
