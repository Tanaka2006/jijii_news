import webpush from "web-push";

import { newsData } from "@/entities/news/model/data";
import {
  NEWS_CATEGORIES,
  isNewsCategory,
  type NewsCategory,
  type NewsEntity,
} from "@/entities/news/model/types";

export interface StoredPushSubscription {
  endpoint: string;
  expirationTime: number | null;
  keys: {
    auth: string;
    p256dh: string;
  };
}

/** 購読情報 + その端末で受け取りたいカテゴリ */
export interface StoredSubscriber {
  subscription: StoredPushSubscription;
  categories: NewsCategory[];
}

export interface PushPayload {
  title: string;
  body: string;
  url: string;
  tag?: string;
}

/**
 * 購読は Redis のハッシュ（endpoint → JSON）に1件ずつ保存する。
 * 以前は全員分を1つの JSON 配列で GET → SET していたため、同時に登録されると
 * 片方が消えることがあった。
 */
const SUBSCRIBERS_HASH_KEY = "push:subscribers";
const LEGACY_SUBSCRIPTIONS_KEY = "push:subscriptions";

/** KV が未設定のときだけ使う（開発用。サーバーレスでは再起動で消える） */
const inMemorySubscribers = new Map<string, StoredSubscriber>();

function getKvConfig() {
  const url = process.env.KV_REST_API_URL;
  const token = process.env.KV_REST_API_TOKEN;
  return url && token ? { url, token } : null;
}

async function runKvCommand(command: string[]): Promise<unknown> {
  const kv = getKvConfig();
  if (!kv) return null;

  const response = await fetch(kv.url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${kv.token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(command),
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(`KV request failed: ${response.status}`);
  }

  const data = (await response.json()) as { result?: unknown };
  return data.result ?? null;
}

export function validatePushSubscription(
  value: unknown,
): StoredPushSubscription | null {
  if (!value || typeof value !== "object") return null;

  const subscription = value as Record<string, unknown>;
  const keys =
    subscription.keys && typeof subscription.keys === "object"
      ? (subscription.keys as Record<string, unknown>)
      : null;

  if (
    typeof subscription.endpoint !== "string" ||
    !subscription.endpoint.startsWith("https://") ||
    typeof keys?.auth !== "string" ||
    typeof keys?.p256dh !== "string"
  ) {
    return null;
  }

  return {
    endpoint: subscription.endpoint,
    expirationTime:
      typeof subscription.expirationTime === "number"
        ? subscription.expirationTime
        : null,
    keys: { auth: keys.auth, p256dh: keys.p256dh },
  };
}

export function validateCategories(value: unknown): NewsCategory[] {
  if (!Array.isArray(value)) return NEWS_CATEGORIES;
  const categories = value.filter(isNewsCategory);
  return categories.length > 0 ? categories : NEWS_CATEGORIES;
}

function parseSubscriber(raw: unknown): StoredSubscriber | null {
  try {
    const value = typeof raw === "string" ? JSON.parse(raw) : raw;
    const subscription = validatePushSubscription(value?.subscription);
    if (!subscription) return null;
    return { subscription, categories: validateCategories(value?.categories) };
  } catch {
    return null;
  }
}

/** 旧形式（1つの JSON 配列）に残っている購読を新形式へ移す */
async function migrateLegacySubscriptions() {
  const legacy = await runKvCommand(["GET", LEGACY_SUBSCRIPTIONS_KEY]);
  if (typeof legacy !== "string") return;

  try {
    const parsed = JSON.parse(legacy) as unknown[];
    for (const item of parsed) {
      const subscription = validatePushSubscription(item);
      if (subscription) {
        await upsertSubscriber({ subscription, categories: NEWS_CATEGORIES });
      }
    }
  } finally {
    await runKvCommand(["DEL", LEGACY_SUBSCRIPTIONS_KEY]);
  }
}

export async function getSubscribers(): Promise<StoredSubscriber[]> {
  if (!getKvConfig()) return Array.from(inMemorySubscribers.values());

  await migrateLegacySubscriptions();
  const result = await runKvCommand(["HVALS", SUBSCRIBERS_HASH_KEY]);
  if (!Array.isArray(result)) return [];
  return result
    .map(parseSubscriber)
    .filter((item): item is StoredSubscriber => item !== null);
}

export async function upsertSubscriber(subscriber: StoredSubscriber) {
  if (!getKvConfig()) {
    inMemorySubscribers.set(subscriber.subscription.endpoint, subscriber);
    return;
  }
  await runKvCommand([
    "HSET",
    SUBSCRIBERS_HASH_KEY,
    subscriber.subscription.endpoint,
    JSON.stringify(subscriber),
  ]);
}

export async function removeSubscriber(endpoint: string) {
  if (!getKvConfig()) {
    inMemorySubscribers.delete(endpoint);
    return;
  }
  await runKvCommand(["HDEL", SUBSCRIBERS_HASH_KEY, endpoint]);
}

export function getPublicVapidKey() {
  return process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY ?? "";
}

export function getWebPushConfig() {
  const publicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
  const privateKey = process.env.VAPID_PRIVATE_KEY;
  const subject = process.env.VAPID_SUBJECT;
  if (!publicKey || !privateKey || !subject) return null;
  return { publicKey, privateKey, subject };
}

/** 管理用 API（/api/push/send, /api/push/daily）の認証 */
export function isAuthorizedAdminRequest(request: Request) {
  const header = request.headers.get("authorization");
  const secrets = [
    process.env.PUSH_ADMIN_SECRET,
    process.env.CRON_SECRET,
  ].filter((secret): secret is string => Boolean(secret));
  return secrets.some((secret) => header === `Bearer ${secret}`);
}

/** 記事から通知の中身をつくる。本文はおじさん構文、タップで記事へ直行。 */
export function buildArticlePayload(article: NewsEntity): PushPayload {
  return {
    title: "じじいにゅーす",
    body: article.notificationHook,
    url: `/news/${article.id}`,
    tag: `jijii-news-${article.id}`,
  };
}

/**
 * その日に配信する記事を選ぶ。
 * デモデータは固定なので、日付ごとに順番に回して毎日ちがう記事が届くようにする。
 */
export function pickArticleOfTheDay(
  categories: NewsCategory[],
  date: Date,
  articles: NewsEntity[] = newsData,
): NewsEntity | null {
  const candidates = articles.filter((a) => categories.includes(a.category));
  if (candidates.length === 0) return null;
  const dayNumber = Math.floor(date.getTime() / 86_400_000);
  return candidates[dayNumber % candidates.length];
}

export type SendResult = "sent" | "gone" | "failed";

export async function sendPush(
  subscription: StoredPushSubscription,
  payload: PushPayload,
): Promise<SendResult> {
  const config = getWebPushConfig();
  if (!config) throw new Error("Push env vars are not configured.");

  webpush.setVapidDetails(config.subject, config.publicKey, config.privateKey);

  try {
    await webpush.sendNotification(subscription, JSON.stringify(payload));
    return "sent";
  } catch (error) {
    const statusCode =
      typeof error === "object" && error !== null && "statusCode" in error
        ? (error as { statusCode?: number }).statusCode
        : undefined;
    if (statusCode === 404 || statusCode === 410) {
      // 端末側で通知が解除されている → 次から送らない
      await removeSubscriber(subscription.endpoint);
      return "gone";
    }
    console.error("Push send failed:", error);
    return "failed";
  }
}
