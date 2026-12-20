"use client";

import { useSearchParams } from "next/navigation";
import { useMemo } from "react";

import type { Category } from "@/features/categories/types/category";
import { useDictionary } from "@/i18n/dictionary-provider";

import { filterPlaces } from "../filter-places";
import type { Place } from "../types/place";
import { PlaceFilterChips } from "./place-filter-chips";
import { PlaceGrid } from "./place-grid";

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
      <div className="flex flex-wrap items-end justify-between gap-x-3 gap-y-1">
        <h2
          id="places-heading"
          className="font-heading text-2xl leading-tight font-semibold tracking-tight sm:text-3xl"
        >
          {t.landing.directoryTitle}
        </h2>
        <p className="text-sm text-muted-foreground tabular-nums" aria-live="polite">
          {t.landing.placeCount(filteredPlaces.length)}
        </p>
      </div>

      {/* Responsive: home directory filters (all breakpoints). */}
      <div className="mt-4">
        <PlaceFilterChips categories={categories} />
      </div>

      <div className="mt-4 sm:mt-5">
        <PlaceGrid places={filteredPlaces} />
      </div>
    </>
  );
}
