"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { ArrowLeft, Bookmark } from "lucide-react";

import type { GlossaryTermEntity } from "@/entities/glossary-term/model/types";
import type { NewsEntity } from "@/entities/news/model/types";
import { AiChatFab } from "@/features/ai-chat/ui/AiChatFab";
import { AiChatModal } from "@/features/ai-chat/ui/AiChatModal";
import { useChat } from "@/features/ai-chat/hooks/useChat";
import { CompletionSection } from "@/page-components/news-detail/ui-block/completion/ui/CompletionSection";
import { GlossaryPopoverSection } from "@/page-components/news-detail/ui-block/glossary-popover/ui/GlossaryPopoverSection";
import { RecommendationSection } from "@/page-components/news-detail/ui-block/recommendation/ui/RecommendationSection";
import { StoryCardsSection } from "@/page-components/news-detail/ui-block/story-cards/ui/StoryCardsSection";
import { hasInAppHistory } from "@/shared/lib/navigation-history";
import { recordRead } from "@/shared/lib/reading-log";
import { toggleSavedNews, useSavedNewsIds } from "@/shared/lib/saved-news";
import { cn } from "@/shared/ui/shadcn/lib/utils";

interface NewsDetailContainerProps {
  article: NewsEntity;
  relatedArticles: NewsEntity[];
}

export function NewsDetailContainer({
  article,
  relatedArticles,
}: NewsDetailContainerProps) {
  const router = useRouter();
  const savedIds = useSavedNewsIds();
  const isSaved = savedIds.includes(article.id);

  const [selectedTerm, setSelectedTerm] = useState<GlossaryTermEntity | null>(
    null,
  );
  const [isReadingComplete, setIsReadingComplete] = useState(false);
  const [storyKey, setStoryKey] = useState(0);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const chat = useChat(article.id);

  // ?completed=true で開かれたら読了画面から表示（共有リンクや再読み込み用）
  useEffect(() => {
    if (
      new URLSearchParams(window.location.search).get("completed") === "true"
    ) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- URL はブラウザでしか読めないため
      setIsReadingComplete(true);
    }
  }, []);

  const handleBack = () => {
    // 通知や直リンクから来た場合は、アプリの外へ戻らずホームへ
    if (hasInAppHistory()) {
      router.back();
    } else {
      router.push("/");
    }
  };

  const handleComplete = useCallback(() => {
    recordRead(article.id);
    setIsReadingComplete(true);
    window.history.replaceState(null, "", `/news/${article.id}?completed=true`);
    window.scrollTo({ top: 0 });
  }, [article.id]);

  const handleReadAgain = () => {
    setIsReadingComplete(false);
    setStoryKey((key) => key + 1);
    window.history.replaceState(null, "", `/news/${article.id}`);
  };

  const askAboutTerm = (term: GlossaryTermEntity) => {
    setSelectedTerm(null);
    setIsChatOpen(true);
    void chat.sendMessage(`「${term.term}」について、もっと詳しく教えて！`);
  };

  return (
    <div className="min-h-screen bg-muted/30">
      <div className="relative mx-auto flex min-h-svh max-w-md flex-col bg-background px-4 pt-3 pb-28">
        <header className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={handleBack}
            className="-ml-2 flex h-10 items-center gap-1 rounded-full px-2 text-sm font-medium hover:bg-muted"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            戻る
          </button>
          <button
            type="button"
            aria-pressed={isSaved}
            aria-label={isSaved ? "保存を取り消す" : "あとで読むために保存"}
            onClick={() => toggleSavedNews(article.id)}
            className="flex size-10 items-center justify-center rounded-full hover:bg-muted"
          >
            <Bookmark
              className={cn(
                "size-5",
                isSaved
                  ? "fill-blue-600 text-blue-600"
                  : "text-muted-foreground",
              )}
              aria-hidden="true"
            />
          </button>
        </header>

        <div className="mt-2 flex items-center gap-3">
          {article.thumbnail.imageUrl ? (
            <Image
              src={article.thumbnail.imageUrl}
              alt=""
              width={56}
              height={56}
              className="size-14 shrink-0 rounded-xl object-cover"
            />
          ) : null}
          <h1 className="line-clamp-2 text-sm leading-snug font-semibold">
            {article.headline}
          </h1>
        </div>

        {isReadingComplete ? (
          <div className="mt-6 flex flex-col gap-8">
            <CompletionSection
              article={article}
              onReadAgain={handleReadAgain}
              onAskJijii={() => setIsChatOpen(true)}
            />
            <RecommendationSection articles={relatedArticles} />
          </div>
        ) : (
          <StoryCardsSection
            key={storyKey}
            article={article}
            onSelectTerm={setSelectedTerm}
            onComplete={handleComplete}
          />
        )}

        {!isChatOpen && selectedTerm === null ? (
          <AiChatFab onClick={() => setIsChatOpen(true)} />
        ) : null}
        <AiChatModal
          open={isChatOpen}
          onClose={() => setIsChatOpen(false)}
          article={article}
          messages={chat.messages}
          isLoading={chat.isLoading}
          onSendMessage={chat.sendMessage}
        />
      </div>
      <GlossaryPopoverSection
        term={selectedTerm}
        onClose={() => setSelectedTerm(null)}
        onAskJijii={askAboutTerm}
      />
    </div>
  );
}
