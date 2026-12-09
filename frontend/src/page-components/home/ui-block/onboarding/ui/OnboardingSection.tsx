"use client";

import { Bell, Layers, MessageCircleQuestion, X } from "lucide-react";

import { finishOnboarding, useOnboardingDone } from "@/shared/lib/onboarding";
import { Button } from "@/shared/ui/shadcn/ui/button";

const steps = [
  { icon: Bell, text: "おじさん構文の通知が届く" },
  { icon: Layers, text: "3枚のカードでざっくり理解" },
  { icon: MessageCircleQuestion, text: "分からないことはじじいに質問" },
];

interface OnboardingSectionProps {
  onOpenSettings: () => void;
}

export function OnboardingSection({ onOpenSettings }: OnboardingSectionProps) {
  const done = useOnboardingDone();
  if (done) return null;

  return (
    <section
      aria-labelledby="onboarding-title"
      className="relative mx-4 mt-4 rounded-2xl border bg-sky-50 p-4"
    >
      <button
        type="button"
        onClick={finishOnboarding}
        aria-label="案内を閉じる"
        className="absolute top-2 right-2 flex size-8 items-center justify-center rounded-full text-muted-foreground hover:bg-black/5"
      >
        <X className="size-4" />
      </button>
      <h2 id="onboarding-title" className="pr-8 text-base font-bold">
        ニュース、1日1本からでいいんだヨ😎
      </h2>
      <ol className="mt-3 space-y-2">
        {steps.map(({ icon: Icon, text }, index) => (
          <li key={text} className="flex items-center gap-2 text-sm">
            <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-white text-xs font-bold text-sky-700">
              {index + 1}
            </span>
            <Icon className="size-4 text-sky-700" aria-hidden="true" />
            {text}
          </li>
        ))}
      </ol>
      <div className="mt-4 flex gap-2">
        <Button
          type="button"
          className="flex-1"
          onClick={() => {
            finishOnboarding();
            onOpenSettings();
          }}
        >
          <Bell className="size-4" />
          通知をONにする
        </Button>
        <Button
          type="button"
          variant="outline"
          className="bg-white"
          onClick={finishOnboarding}
        >
          あとで
        </Button>
      </div>
    </section>
  );
}
