"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

export default function SkipTarget() {
  const pathname = usePathname();

  useEffect(() => {
    if (document.getElementById("content")) return;
    const main = document.querySelector("main");
    if (main) main.id = "content";
  }, [pathname]);

  return null;
}
