"use client";

import { MessageCircleQuestion } from "lucide-react";

import type { GlossaryTermEntity } from "@/entities/glossary-term/model/types";
import { Button } from "@/shared/ui/shadcn/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/shared/ui/shadcn/ui/sheet";

interface GlossaryPopoverSectionProps {
  term: GlossaryTermEntity | null;
  onClose: () => void;
  onAskJijii: (term: GlossaryTermEntity) => void;
}

export function GlossaryPopoverSection({
  term,
  onClose,
  onAskJijii,
}: GlossaryPopoverSectionProps) {
  return (
    <Sheet open={term !== null} onOpenChange={(open) => !open && onClose()}>
      <SheetContent
        side="bottom"
        className="mx-auto max-w-md rounded-t-3xl pb-[max(1.5rem,env(safe-area-inset-bottom))]"
      >
        <SheetHeader className="pt-6">
          <SheetTitle className="text-xl">
            {term?.term}
            {term ? (
              <span className="ml-2 text-sm font-normal text-muted-foreground">
                （{term.reading}）
              </span>
            ) : null}
          </SheetTitle>
          <SheetDescription className="text-base leading-7 break-words text-foreground/80">
            {term?.description}
          </SheetDescription>
        </SheetHeader>
        {term ? (
          <div className="px-4">
            <Button
              type="button"
              variant="outline"
              className="h-11 w-full"
              onClick={() => onAskJijii(term)}
            >
              <MessageCircleQuestion className="size-4" />
              じじいにもっと詳しく聞く
            </Button>
          </div>
        ) : null}
      </SheetContent>
    </Sheet>
  );
}
