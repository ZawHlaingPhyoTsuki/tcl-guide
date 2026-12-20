"use client";

import { LayoutGrid, UtensilsCrossed } from "lucide-react";

import type { Category } from "@/features/categories/types/category";
import { Button } from "@/components/ui/button";
import { cn } from "cn";
import { useDictionary, useLocale } from "@/i18n/dictionary-provider";
import { displayName } from "@/i18n/display-name";

import { useUrlParam } from "../hooks/use-url-param";

export function PlaceFilterChips({
  categories,
  className,
  buttonClassName,
}: {
  categories: Category[];
  className?: string;
  buttonClassName?: string;
}) {
  const [active, setActive] = useUrlParam("category");
  const t = useDictionary();
  const locale = useLocale();

  return (
    <fieldset
      className={cn(
        "m-0 flex gap-2 overflow-x-auto border-0 p-0 pb-1 scrollbar-none [&::-webkit-scrollbar]:hidden",
        className,
      )}
    >
      <legend className="sr-only">{t.chips.filterLabel}</legend>
      <Button
        size="sm"
        variant={active == null ? "default" : "outline"}
        aria-pressed={active == null}
        onClick={() => setActive(null, "push")}
        className={cn("shrink-0 shadow-sm", active == null ? undefined : buttonClassName)}
      >
        <LayoutGrid aria-hidden />
        {t.chips.all}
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
            className={cn("shrink-0 shadow-sm", isActive ? undefined : buttonClassName)}
          >
            {/* TODO: per-category icon */}
            <UtensilsCrossed aria-hidden />
            {displayName(category.nameMy, category.nameEn, locale)}
          </Button>
        );
      })}
    </fieldset>
  );
}
