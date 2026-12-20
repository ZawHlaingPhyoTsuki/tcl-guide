"use client";

// Uses the History API on purpose. router.push/replace would trigger RSC fetches on every change.

import { useSearchParams } from "next/navigation";
import { useCallback } from "react";

export function useUrlParam(key: string) {
  const searchParams = useSearchParams();
  const value = searchParams.get(key);

  const setValue = useCallback(
    (next: string | null, mode: "push" | "replace") => {
      const params = new URLSearchParams(window.location.search);
      const trimmed = next?.trim() ?? "";
      if (trimmed) params.set(key, trimmed);
      else params.delete(key);
      const query = params.toString();
      const url = query ? `${window.location.pathname}?${query}` : window.location.pathname;
      if (mode === "push") window.history.pushState(null, "", url);
      else window.history.replaceState(null, "", url);
    },
    [key],
  );

  return [value, setValue] as const;
}
