"use client";

import { useEffect, useRef, useState } from "react";
import { ExternalLink } from "lucide-react";

const WIDGETS_SRC = "https://platform.twitter.com/widgets.js";

interface TwttrWidgets {
  widgets: {
    createTweet: (
      id: string,
      target: HTMLElement,
      options?: Record<string, unknown>,
    ) => Promise<HTMLElement | undefined>;
  };
}

declare global {
  interface Window {
    twttr?: TwttrWidgets;
  }
}

let widgetsPromise: Promise<TwttrWidgets> | null = null;

/** X 公式の埋め込みスクリプトを1回だけ読み込む */
function loadWidgets(): Promise<TwttrWidgets> {
  if (window.twttr?.widgets) return Promise.resolve(window.twttr);
  if (widgetsPromise) return widgetsPromise;

  widgetsPromise = new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = WIDGETS_SRC;
    script.async = true;
    script.charset = "utf-8";
    script.onload = () =>
      window.twttr?.widgets
        ? resolve(window.twttr)
        : reject(new Error("twttr not found"));
    script.onerror = () => {
      widgetsPromise = null;
      reject(new Error("failed to load widgets.js"));
    };
    document.body.appendChild(script);
  });
  return widgetsPromise;
}

type Status = "idle" | "loading" | "ready" | "failed";

interface XPostEmbedProps {
  postId: string;
  postUrl: string;
  /** 埋め込みが読めずリンク表示になったとき、そのリンクが押されたら呼ぶ */
  onLinkClick?: () => void;
}

/**
 * X の投稿を公式の埋め込みで表示する。
 * - 画面に入ったときに初めてスクリプトを読み込む（表示を重くしない）
 * - dnt（トラッキングしない）を指定
 * - 読み込めないとき（広告ブロッカー、投稿削除など）は X へのリンクを出す
 */
export function XPostEmbed({ postId, postUrl, onLinkClick }: XPostEmbedProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState<Status>("idle");

  useEffect(() => {
    const wrapper = wrapperRef.current;
    const container = containerRef.current;
    if (!wrapper || !container) return;

    let cancelled = false;
    const render = async () => {
      setStatus("loading");
      try {
        const twttr = await loadWidgets();
        if (cancelled) return;
        container.replaceChildren();
        const element = await twttr.widgets.createTweet(postId, container, {
          lang: "ja",
          dnt: true,
          conversation: "none",
          align: "center",
        });
        if (!cancelled) setStatus(element ? "ready" : "failed");
      } catch {
        if (!cancelled) setStatus("failed");
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          observer.disconnect();
          void render();
        }
      },
      { rootMargin: "200px" },
    );
    observer.observe(wrapper);

    return () => {
      cancelled = true;
      observer.disconnect();
    };
  }, [postId]);

  return (
    <div ref={wrapperRef}>
      <div
        ref={containerRef}
        className={status === "failed" ? "hidden" : undefined}
      />
      {status === "idle" || status === "loading" ? (
        <div
          className="h-24 animate-pulse rounded-xl bg-muted"
          aria-label="X の投稿を読み込み中"
        />
      ) : null}
      {status === "failed" ? (
        <a
          href={postUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={onLinkClick}
          className="flex items-center justify-between gap-2 rounded-xl border px-4 py-3 text-sm hover:bg-muted"
        >
          X で元の投稿を見る
          <ExternalLink
            className="size-4 shrink-0 text-muted-foreground"
            aria-hidden="true"
          />
        </a>
      ) : null}
    </div>
  );
}
