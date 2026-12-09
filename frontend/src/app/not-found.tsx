import Image from "next/image";
import Link from "next/link";

import { Button } from "@/shared/ui/shadcn/ui/button";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-md flex-col items-center justify-center gap-5 bg-background px-6 text-center">
      <Image
        src="/image/jijii.webp"
        alt=""
        width={96}
        height={96}
        className="size-24"
      />
      <div className="space-y-2">
        <h1 className="text-lg font-semibold">
          このページは見つからなかったヨ💦
        </h1>
        <p className="text-sm text-muted-foreground">
          記事が削除されたか、URLが間違っているかもしれません。
        </p>
      </div>
      <Button asChild className="w-full">
        <Link href="/">ホームへ戻る</Link>
      </Button>
    </main>
  );
}
