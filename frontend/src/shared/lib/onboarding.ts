"use client";

import { createLocalStore } from "./local-store";

const onboardingStore = createLocalStore<boolean>(
  "jijii:onboarding-done",
  false,
  // サーバーでは表示しない（2回目以降の人に一瞬だけ見えてしまうのを防ぐ）
  true,
);

export const useOnboardingDone = onboardingStore.useValue;
export function finishOnboarding() {
  onboardingStore.set(true);
}
