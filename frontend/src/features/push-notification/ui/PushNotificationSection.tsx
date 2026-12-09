"use client";

import { useEffect, useState } from "react";
import { Bell, BellOff, Send, Share, SquarePlus } from "lucide-react";
import { toast } from "sonner";

import type { NewsCategory } from "@/entities/news/model/types";
import { Button } from "@/shared/ui/shadcn/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/shared/ui/shadcn/ui/card";

function urlBase64ToUint8Array(base64String: string) {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  const rawData = window.atob(base64);
  return Uint8Array.from(rawData, (char) => char.charCodeAt(0));
}

function getServiceWorkerRegistration() {
  return navigator.serviceWorker.register("/sw.js");
}

/** 購読中ならカテゴリ設定をサーバーにも保存する（通知の絞り込みに使う） */
export async function syncNotificationCategories(categories: NewsCategory[]) {
  if (!("serviceWorker" in navigator)) return;
  const registration = await navigator.serviceWorker.getRegistration("/sw.js");
  const subscription = await registration?.pushManager.getSubscription();
  if (!subscription) return;
  await fetch("/api/push/subscribe", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ subscription: subscription.toJSON(), categories }),
  });
}

type Environment =
  "checking" | "supported" | "ios-needs-install" | "unsupported";

function detectEnvironment(): Environment {
  const isIos =
    /iPhone|iPad|iPod/.test(navigator.userAgent) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const isStandalone =
    window.matchMedia("(display-mode: standalone)").matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true;
  const supported =
    "Notification" in window &&
    "serviceWorker" in navigator &&
    "PushManager" in window;

  if (isIos && !isStandalone) return "ios-needs-install";
  return supported ? "supported" : "unsupported";
}

const permissionLabel: Record<NotificationPermission, string> = {
  granted: "通知は許可されています",
  denied: "通知がブロックされています。端末の設定から許可してください",
  default: "まだ通知を許可していません",
};

interface PushNotificationSectionProps {
  categories: NewsCategory[];
  sampleArticleId?: string;
}

export function PushNotificationSection({
  categories,
  sampleArticleId,
}: PushNotificationSectionProps) {
  const [environment, setEnvironment] = useState<Environment>("checking");
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [permission, setPermission] =
    useState<NotificationPermission>("default");
  const [isBusy, setIsBusy] = useState(false);

  useEffect(() => {
    const env = detectEnvironment();

    setEnvironment(env);
    if (env !== "supported") return;

    setPermission(Notification.permission);
    void getServiceWorkerRegistration().then(async (registration) => {
      const subscription = await registration.pushManager.getSubscription();
      setIsSubscribed(Boolean(subscription));
    });
  }, []);

  const handleEnable = async () => {
    try {
      setIsBusy(true);
      const nextPermission = await Notification.requestPermission();
      setPermission(nextPermission);
      if (nextPermission !== "granted") {
        toast.error("通知が許可されませんでした");
        return;
      }

      const registration = await getServiceWorkerRegistration();
      const keyResponse = await fetch("/api/push/public-key");
      if (!keyResponse.ok) throw new Error("通知の準備に失敗しました。");
      const { publicKey } = (await keyResponse.json()) as { publicKey: string };

      const subscription =
        (await registration.pushManager.getSubscription()) ??
        (await registration.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: urlBase64ToUint8Array(publicKey),
        }));

      const response = await fetch("/api/push/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          subscription: subscription.toJSON(),
          categories,
        }),
      });
      if (!response.ok) throw new Error("通知の登録に失敗しました。");

      setIsSubscribed(true);
      toast.success("通知をONにしたヨ📣 毎朝8時に1本届くネ");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "通知の有効化に失敗しました。",
      );
    } finally {
      setIsBusy(false);
    }
  };

  const handleDisable = async () => {
    try {
      setIsBusy(true);
      const registration = await navigator.serviceWorker.ready;
      const subscription = await registration.pushManager.getSubscription();
      if (subscription) {
        await fetch("/api/push/unsubscribe", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ endpoint: subscription.endpoint }),
        });
        await subscription.unsubscribe();
      }
      setIsSubscribed(false);
      toast.info("このスマホの通知をOFFにしました");
    } catch {
      toast.error("通知の解除に失敗しました。");
    } finally {
      setIsBusy(false);
    }
  };

  const handleSendTest = async () => {
    try {
      setIsBusy(true);
      const registration = await navigator.serviceWorker.ready;
      const subscription = await registration.pushManager.getSubscription();
      if (!subscription) throw new Error("先に通知をONにしてください。");

      const response = await fetch("/api/push/test", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          subscription: subscription.toJSON(),
          articleId: sampleArticleId,
        }),
      });
      if (!response.ok) throw new Error("テスト通知の送信に失敗しました。");
      const { delaySeconds } = (await response.json()) as {
        delaySeconds: number;
      };

      toast.success(`${delaySeconds}秒後にテスト通知が届くヨ`, {
        description:
          "アプリを閉じて待ってみてネ。通知をタップすると記事が開きます。",
      });
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "テスト通知の送信に失敗しました。",
      );
    } finally {
      setIsBusy(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">スマホ通知</CardTitle>
        <p className="text-sm text-muted-foreground">
          毎朝8時に、おじさん構文でニュースを1本お知らせします。
        </p>
      </CardHeader>
      <CardContent className="space-y-3">
        {environment === "checking" ? (
          <div className="h-11 animate-pulse rounded-lg bg-muted" />
        ) : null}

        {environment === "unsupported" ? (
          <p className="rounded-lg border bg-muted/30 px-3 py-2 text-sm text-muted-foreground">
            このブラウザは通知に対応していません。スマホの Chrome や Safari
            で開いてみてください。
          </p>
        ) : null}

        {environment === "ios-needs-install" ? (
          <div className="space-y-2 rounded-lg border bg-sky-50 px-3 py-3 text-sm">
            <p className="font-semibold">
              iPhone では「ホーム画面に追加」が必要だヨ
            </p>
            <ol className="space-y-1.5 text-muted-foreground">
              <li className="flex items-center gap-1.5">
                1. Safari の
                <Share className="size-4 text-foreground" aria-label="共有" />
                ボタンをタップ
              </li>
              <li className="flex items-center gap-1.5">
                2.
                <SquarePlus
                  className="size-4 text-foreground"
                  aria-hidden="true"
                />
                「ホーム画面に追加」を選ぶ
              </li>
              <li>3. ホーム画面のアイコンから開いて、この画面で通知をON</li>
            </ol>
          </div>
        ) : null}

        {environment === "supported" ? (
          <>
            <p className="text-sm text-muted-foreground" aria-live="polite">
              {isSubscribed
                ? "このスマホで通知を受け取っています"
                : permissionLabel[permission]}
            </p>
            <div className="grid gap-2">
              <Button
                type="button"
                onClick={isSubscribed ? handleDisable : handleEnable}
                disabled={isBusy || permission === "denied"}
                variant={isSubscribed ? "outline" : "default"}
                className="h-11"
              >
                {isSubscribed ? (
                  <BellOff className="size-4" />
                ) : (
                  <Bell className="size-4" />
                )}
                {isSubscribed
                  ? "通知をOFFにする"
                  : "このスマホで通知を受け取る"}
              </Button>
              {isSubscribed ? (
                <Button
                  type="button"
                  variant="secondary"
                  onClick={handleSendTest}
                  disabled={isBusy}
                  className="h-11"
                >
                  <Send className="size-4" />
                  テスト通知を送る
                </Button>
              ) : null}
            </div>
          </>
        ) : null}
      </CardContent>
    </Card>
  );
}
