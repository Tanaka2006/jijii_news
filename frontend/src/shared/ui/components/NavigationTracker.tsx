"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

import { markPageVisit } from "@/shared/lib/navigation-history";

export function NavigationTracker() {
  const pathname = usePathname();

  useEffect(() => {
    markPageVisit(pathname);
  }, [pathname]);

  return null;
}
