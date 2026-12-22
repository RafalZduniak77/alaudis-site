"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { installMediaGuard } from "@/lib/media-guard";

export default function MediaGuard() {
  const pathname = usePathname();
  useEffect(() => installMediaGuard(document, pathname), [pathname]);
  return null;
}
