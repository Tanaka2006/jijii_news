"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import QRCode from "qrcode";

/**
 * PC で開いたときだけ表示する案内。じじいにゅーすはスマホ向けなので、
 * その場で QR コードを読み取ってスマホで開けるようにする。
 */
export function DesktopSidePanel() {
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(min-width: 1280px)");
    if (!mediaQuery.matches) return;
    QRCode.toDataURL(window.location.origin, { margin: 1, width: 320 })
      .then(setQrDataUrl)
      .catch(() => setQrDataUrl(null));
  }, []);

  return (
    <aside
      aria-label="スマホで開く"
      className="fixed top-1/2 right-[calc(50%+14rem+3rem)] hidden w-72 -translate-y-1/2 flex-col gap-5 xl:flex"
    >
      <Image
        src="/image/jijii.webp"
        alt=""
        width={96}
        height={96}
        className="size-24"
      />
      <div className="space-y-2">
        <p className="text-2xl font-bold tracking-tight">じじいにゅーす</p>
        <p className="text-sm leading-relaxed text-muted-foreground">
          ニュースを“開けない”学生のための、最初の一歩をつくるアプリ。
          おじさん構文の通知から、3枚のカードでざっくり理解できます。
        </p>
      </div>
      {qrDataUrl ? (
        <div className="w-fit rounded-2xl border bg-background p-3 shadow-sm">
          {/* eslint-disable-next-line @next/next/no-img-element -- data URL の QR コード */}
          <img
            src={qrDataUrl}
            alt="スマホで開くための QR コード"
            className="size-40"
          />
        </div>
      ) : null}
      <p className="text-sm font-medium">
        スマホのカメラで読み取ると、通知まで試せるヨ📱
      </p>
    </aside>
  );
}
