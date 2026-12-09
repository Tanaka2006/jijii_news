"use client";

import Image from "next/image";

interface AiChatFabProps {
  onClick: () => void;
}

export function AiChatFab({ onClick }: AiChatFabProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="じじいに質問する"
      className="fixed right-[max(1rem,calc(50%-14rem+1rem))] bottom-[max(1.25rem,env(safe-area-inset-bottom))] z-40 flex items-center gap-2 rounded-full bg-zinc-900 py-1.5 pr-4 pl-1.5 text-sm font-semibold text-white shadow-lg transition-transform hover:scale-105 active:scale-95 motion-reduce:transition-none"
    >
      <Image
        src="/image/ai_icon.webp"
        alt=""
        width={40}
        height={40}
        className="size-10 rounded-full"
      />
      質問する
    </button>
  );
}
