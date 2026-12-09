import type { Metadata, Viewport } from "next";

import "./globals.css";
import { DesktopSidePanel } from "@/shared/ui/components/DesktopSidePanel";
import { NavigationTracker } from "@/shared/ui/components/NavigationTracker";
import { Toaster } from "@/shared/ui/shadcn/ui/sonner";

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "https://ai-hackathon-lemon.vercel.app");

const DESCRIPTION =
  "ニュースを“開けない”学生のための、最初の一歩をつくるアプリ。おじさん構文の通知から、3枚のカードでニュースをざっくり理解できます。";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "じじいにゅーす",
    template: "%s｜じじいにゅーす",
  },
  description: DESCRIPTION,
  applicationName: "じじいにゅーす",
  openGraph: {
    type: "website",
    siteName: "じじいにゅーす",
    title: "じじいにゅーす",
    description: DESCRIPTION,
    locale: "ja_JP",
  },
  twitter: {
    card: "summary_large_image",
    title: "じじいにゅーす",
    description: DESCRIPTION,
  },
  appleWebApp: {
    capable: true,
    title: "じじいにゅーす",
    statusBarStyle: "default",
  },
};

export const viewport: Viewport = {
  themeColor: "#ffffff",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja" className="h-full antialiased">
      <body className="flex min-h-full flex-col">
        <NavigationTracker />
        <DesktopSidePanel />
        {children}
        <Toaster position="top-center" richColors closeButton />
      </body>
    </html>
  );
}
