"use client";

import { Fragment, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Hand } from "lucide-react";

import type { GlossaryTermEntity } from "@/entities/glossary-term/model/types";
import { newsCategoryTheme } from "@/entities/news/model/category-theme";
import { formatNewsDate } from "@/entities/news/lib/format";
import { getInteractiveSegments } from "@/entities/news/lib/glossary";
import type { NewsEntity } from "@/entities/news/model/types";
import { Badge } from "@/shared/ui/shadcn/ui/badge";
import { cn } from "@/shared/ui/shadcn/lib/utils";

const SWIPE_THRESHOLD = 80;
const FLY_OUT_MS = 180;

interface StoryCardsSectionProps {
  article: NewsEntity;
  onSelectTerm: (term: GlossaryTermEntity) => void;
  onComplete: () => void;
}

export function StoryCardsSection({
  article,
  onSelectTerm,
  onComplete,
}: StoryCardsSectionProps) {
  const [index, setIndex] = useState(0);
  const [dragX, setDragX] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const startXRef = useRef<number | null>(null);
  const sectionRef = useRef<HTMLElement>(null);

  const total = article.cards.length;
  const isFirst = index === 0;
  const isLast = index === total - 1;
  const theme = newsCategoryTheme[article.category];
  const visibleCards = article.cards.slice(index, index + 3);

  const flyOut = (direction: "left" | "right", then: () => void) => {
    setIsDragging(false);
    setDragX(direction === "left" ? -420 : 420);
    window.setTimeout(() => {
      then();
      setDragX(0);
    }, FLY_OUT_MS);
  };

  const goNext = () => {
    if (isLast) {
      flyOut("left", onComplete);
    } else {
      flyOut("left", () =>
        setIndex((current) => Math.min(current + 1, total - 1)),
      );
    }
  };

  const goPrev = () => {
    if (isFirst) {
      setDragX(0);
      return;
    }
    setDragX(0);
    setIndex((current) => Math.max(current - 1, 0));
  };

  // キーボードの ← → でもめくれるようにする
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target?.closest("input, textarea, [role='dialog']")) return;
      if (event.key === "ArrowRight") goNext();
      if (event.key === "ArrowLeft") goPrev();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  });

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if ((event.target as HTMLElement).closest("[data-term-trigger='true']"))
      return;
    startXRef.current = event.clientX;
    setIsDragging(true);
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (startXRef.current === null) return;
    const delta = event.clientX - startXRef.current;
    // 1枚目で右へ引っ張ったときは少しだけ動かす（戻れないことを伝える）
    setDragX(isFirst && delta > 0 ? delta / 4 : delta);
  };

  const handlePointerUp = () => {
    if (startXRef.current === null) return;
    startXRef.current = null;
    setIsDragging(false);
    if (dragX < -SWIPE_THRESHOLD) goNext();
    else if (dragX > SWIPE_THRESHOLD && !isFirst) goPrev();
    else setDragX(0);
  };

  const renderText = (text: string, terms: GlossaryTermEntity[] | undefined) =>
    getInteractiveSegments(text, terms).map((segment, i) =>
      typeof segment === "string" ? (
        <Fragment key={i}>{segment}</Fragment>
      ) : (
        <button
          key={i}
          type="button"
          data-term-trigger="true"
          onClick={() => onSelectTerm(segment)}
          aria-label={`${segment.term}の意味を見る`}
          className="rounded-md bg-amber-100 px-1 font-semibold text-foreground underline decoration-amber-500 decoration-dotted decoration-2 underline-offset-4 transition-colors hover:bg-amber-200"
        >
          {segment.term}
        </button>
      ),
    );

  const hasTerms = article.cards.some(
    (card) =>
      card.highlightedTerms?.length || card.headlineHighlightedTerms?.length,
  );

  return (
    <section
      ref={sectionRef}
      aria-roledescription="カルーセル"
      aria-label="3枚でわかるニュース"
      className="mt-4 flex flex-1 flex-col gap-4"
    >
      <div className="flex gap-2" aria-hidden="true">
        {article.cards.map((card, i) => (
          <div
            key={card.label + i}
            className="h-1 flex-1 overflow-hidden rounded-full bg-muted"
          >
            <div
              className={cn(
                "h-full transition-all",
                i <= index ? theme.lineClassName : "bg-foreground/10",
              )}
            />
          </div>
        ))}
      </div>

      <div className="flex items-center justify-between gap-3">
        <Badge variant="outline" className={theme.badgeClassName}>
          {article.category}
        </Badge>
        <span className="text-xs text-muted-foreground">
          {formatNewsDate(article.timestamp)}
        </span>
      </div>

      <div className="relative mx-auto h-[clamp(300px,calc(100svh-360px),480px)] w-full">
        {visibleCards
          .map((card, stackIndex) => {
            const isTop = stackIndex === 0;
            const cardIndex = index + stackIndex;
            return (
              <div
                key={`${card.label}-${cardIndex}`}
                role={isTop ? "group" : undefined}
                aria-roledescription={isTop ? "スライド" : undefined}
                aria-label={
                  isTop
                    ? `${cardIndex + 1}枚目 / ${total}枚：${card.label}`
                    : undefined
                }
                aria-hidden={!isTop}
                className={cn(
                  "absolute inset-0 flex flex-col overflow-hidden rounded-3xl border bg-card shadow-[0_12px_32px_rgba(0,0,0,0.12)]",
                  isTop
                    ? "cursor-grab touch-pan-y select-none active:cursor-grabbing"
                    : "pointer-events-none",
                )}
                style={{
                  zIndex: 30 - stackIndex,
                  transform: isTop
                    ? `translate3d(${dragX}px, 0, 0) rotate(${dragX / 24}deg)`
                    : `translate3d(0, ${stackIndex * 10}px, 0) scale(${1 - stackIndex * 0.04})`,
                  opacity: isTop ? 1 : 1 - stackIndex * 0.25,
                  transition: isDragging
                    ? "none"
                    : `transform ${FLY_OUT_MS}ms ease, opacity ${FLY_OUT_MS}ms ease`,
                }}
                onPointerDown={isTop ? handlePointerDown : undefined}
                onPointerMove={isTop ? handlePointerMove : undefined}
                onPointerUp={isTop ? handlePointerUp : undefined}
                onPointerCancel={isTop ? handlePointerUp : undefined}
              >
                <div
                  className={cn("h-1.5 w-full shrink-0", theme.lineClassName)}
                  aria-hidden="true"
                />
                {/* 後ろに重なっているカードは中身を描かない（はみ出して透けて見えるのを防ぐ） */}
                {isTop ? (
                  <div className="flex flex-1 flex-col gap-4 overflow-y-auto overscroll-contain px-6 pt-5 pb-6">
                    <p className="text-sm font-semibold text-muted-foreground">
                      {card.label}
                    </p>
                    <h2 className="text-[1.6rem] leading-snug font-bold">
                      {renderText(card.headline, card.headlineHighlightedTerms)}
                    </h2>
                    <p className="text-[1.0625rem] leading-8 text-foreground/80">
                      {renderText(card.body, card.highlightedTerms)}
                    </p>
                  </div>
                ) : null}
              </div>
            );
          })
          .reverse()}
      </div>

      <p className="flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
        <Hand className="size-3.5" aria-hidden="true" />
        {isLast ? "左にスワイプで読了" : "左にスワイプで次へ"}
        {hasTerms ? "・黄色い言葉はタップで解説" : ""}
      </p>

      <div className="flex items-center justify-center gap-6">
        <button
          type="button"
          onClick={goPrev}
          disabled={isFirst}
          aria-label="前のカード"
          className="flex size-11 items-center justify-center rounded-full border transition-opacity hover:bg-muted disabled:opacity-30"
        >
          <ChevronLeft className="size-5" />
        </button>
        <p
          className="text-sm text-muted-foreground tabular-nums"
          aria-live="polite"
        >
          {index + 1} / {total}
        </p>
        <button
          type="button"
          onClick={goNext}
          aria-label={isLast ? "読み終える" : "次のカード"}
          className={cn(
            "flex h-11 items-center justify-center gap-1 rounded-full px-4 text-sm font-semibold transition-colors",
            isLast
              ? "bg-foreground text-background hover:bg-foreground/90"
              : "border hover:bg-muted",
          )}
        >
          {isLast ? "読了" : null}
          <ChevronRight className="size-5" aria-hidden="true" />
        </button>
      </div>
    </section>
  );
}
