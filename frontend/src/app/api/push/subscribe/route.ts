import { NextResponse } from "next/server";

import {
  upsertSubscriber,
  validateCategories,
  validatePushSubscription,
} from "@/lib/push";

export const runtime = "nodejs";

/** 購読の登録。通知カテゴリの変更もここで上書き保存する。 */
export async function POST(request: Request) {
  const body = (await request.json().catch(() => ({}))) as {
    subscription?: unknown;
    categories?: unknown;
  };
  const subscription = validatePushSubscription(body.subscription);

  if (!subscription) {
    return NextResponse.json(
      { error: "Invalid push subscription." },
      { status: 400 },
    );
  }

  await upsertSubscriber({
    subscription,
    categories: validateCategories(body.categories),
  });

  return NextResponse.json({ ok: true });
}
