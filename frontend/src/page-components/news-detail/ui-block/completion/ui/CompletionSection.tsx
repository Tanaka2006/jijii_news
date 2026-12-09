"use client";

import Image from "next/image";
import Link from "next/link";
import {
  ExternalLink,
  Flame,
  MessageCircleQuestion,
  RotateCcw,
} from "lucide-react";

import type { NewsEntity } from "@/entities/news/model/types";
import { useReadingStats } from "@/shared/lib/reading-log";
import { Button } from "@/shared/ui/shadcn/ui/button";

interface CompletionSectionProps {
  article: NewsEntity;
  onReadAgain: () => void;
  onAskJijii: () => void;
}

export function CompletionSection({
  article,
  onReadAgain,
  onAskJijii,
}: CompletionSectionProps) {
  const { todayCount, streak } = useReadingStats();

  return (
    <section
      aria-labelledby="completion-title"
      className="animate-in fade-in slide-in-from-bottom-2 rounded-2xl border bg-emerald-50 p-5 duration-500 motion-reduce:animate-none"
    >
      <div className="flex items-center gap-3">
        <Image
          src="/image/jijii.webp"
          alt=""
          width={56}
          height={56}
          className="size-14"
        />
        <div>
          <h2 id="completion-title" className="text-lg font-bold">
            読了！おつかれさまだヨ👏
          </h2>
          <p className="text-sm text-emerald-800">
            今日{Math.max(todayCount, 1)}本目
            {streak > 1 ? (
              <span className="ml-2 inline-flex items-center gap-0.5 font-semibold text-orange-700">
                <Flame className="size-3.5" aria-hidden="true" />
                {streak}日連続
              </span>
            ) : null}
          </p>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2">
        <Button
          type="button"
          variant="outline"
          className="bg-white"
          onClick={onReadAgain}
        >
          <RotateCcw className="size-4" />
          もう一回読む
        </Button>
        <Button
          type="button"
          variant="outline"
          className="bg-white"
          onClick={onAskJijii}
        >
          <MessageCircleQuestion className="size-4" />
          じじいに質問
        </Button>
        <Button asChild className="col-span-2">
          <Link href="/">ホームへ戻る</Link>
        </Button>
      </div>

      {article.source ? (
        <a
          href={article.source.url}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 flex items-center gap-1 text-xs text-muted-foreground underline underline-offset-4"
        >
          出典：{article.source.name}
          <ExternalLink className="size-3" aria-hidden="true" />
        </a>
      ) : null}
    </section>
  );
}
