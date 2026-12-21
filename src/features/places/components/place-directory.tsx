"use client";

import { useSearchParams } from "next/navigation";
import { useMemo } from "react";

import type { Category } from "@/features/categories/types/category";
import { useDictionary } from "@/i18n/dictionary-provider";

import { filterPlaces } from "../filter-places";
import type { Place } from "../types/place";
import { PlaceFilterChips } from "./place-filter-chips";
import { PlaceGrid } from "./place-grid";
import { PlaceSearch } from "./place-search";

export function PlaceDirectory({
  places,
  categories,
}: {
  places: Place[];
  categories: Category[];
}) {
  const t = useDictionary();
  const searchParams = useSearchParams();
  const category = searchParams.get("category") ?? undefined;
  const search = searchParams.get("search") ?? undefined;
  const filteredPlaces = useMemo(
    () => filterPlaces(places, { category, search }),
    [places, category, search],
  );

  return (
    <>
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 border-b pb-3">
        <h2
          id="places-heading"
          className="text-2xl leading-tight font-semibold tracking-tight sm:text-3xl"
        >
          {t.landing.directoryTitle}
        </h2>
        <p className="text-sm text-muted-foreground tabular-nums" aria-live="polite">
          {t.landing.placeCount(filteredPlaces.length)}
        </p>
      </div>

      {/* Search and category filters stay together so neither can push past the viewport. */}
      <div className="mt-4 grid min-w-0 gap-3 rounded-2xl border bg-card p-3">
        <PlaceSearch className="h-10" />
        <PlaceFilterChips categories={categories} />
      </div>

      <div className="mt-5">
        <PlaceGrid places={filteredPlaces} />
      </div>
    </>
  );
}
