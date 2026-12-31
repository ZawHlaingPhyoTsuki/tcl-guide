"use client";

import { useMemo } from "react";
import { LayoutGrid } from "lucide-react";

import type { Category } from "@/features/categories/types/category";
import { Button } from "@/components/ui/button";
import { cn } from "cn";
import { useDictionary, useLocale } from "@/i18n/dictionary-provider";
import { displayName } from "@/i18n/display-name";

import { useUrlParam } from "../hooks/use-url-param";
import type { Place } from "../types/place";

export function PlaceFilterChips({
  categories,
  places,
  className,
}: {
  categories: Category[];
  places?: Pick<Place, "categoryId">[];
  className?: string;
}) {
  const [active, setActive] = useUrlParam("category");
  const t = useDictionary();
  const locale = useLocale();
  const counts = useMemo(() => {
    if (!places) return null;
    const map = new Map<string, number>();
    for (const p of places) map.set(p.categoryId, (map.get(p.categoryId) ?? 0) + 1);
    return map;
  }, [places]);

  return (
    <fieldset
      className={cn(
        "m-0 flex w-full min-w-0 max-w-full gap-2 overflow-x-auto border-0 p-0 pb-1 [min-inline-size:0] scrollbar-none [&::-webkit-scrollbar]:hidden",
        className,
      )}
    >
      <legend className="sr-only">{t.chips.filterLabel}</legend>
      <Button
        size="sm"
        variant={active == null ? "default" : "outline"}
        aria-pressed={active == null}
        onClick={() => setActive(null, "push")}
        className="h-9 shrink-0 px-3.5"
      >
        <LayoutGrid aria-hidden />
        {t.chips.all}
        {counts ? ` (${places?.length ?? 0})` : null}
      </Button>
      {categories.map((category) => {
        const isActive = active === category.slug;
        return (
          <Button
            key={category.id}
            size="sm"
            variant={isActive ? "default" : "outline"}
            aria-pressed={isActive}
            onClick={() => setActive(isActive ? null : category.slug, "push")}
            className="h-9 shrink-0 px-3.5"
          >
            {displayName(category.nameMy, category.nameEn, locale)}
            {counts ? ` (${counts.get(category.id) ?? 0})` : null}
          </Button>
        );
      })}
    </fieldset>
  );
}
