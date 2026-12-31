"use client";

import { useSearchParams } from "next/navigation";
import { useMemo } from "react";

import { Reveal } from "@/components/reveal";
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
      <Reveal>
        <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-2 border-b-2 border-foreground/15 pb-4">
          <h2
            id="places-heading"
            className="text-3xl leading-tight font-bold tracking-tight sm:text-4xl"
          >
            {t.landing.directoryTitle}
          </h2>
          <p className="text-sm font-medium text-muted-foreground tabular-nums" aria-live="polite">
            {t.landing.placeCount(filteredPlaces.length)}
          </p>
        </div>

        {/* Search and category filters stay together so neither can push past the viewport. */}
        <div className="mt-5 grid min-w-0 gap-3">
          <PlaceSearch className="max-w-xl" />
          <PlaceFilterChips categories={categories} places={places} />
        </div>
      </Reveal>

      <div className="mt-7">
        <PlaceGrid places={filteredPlaces} />
      </div>
    </>
  );
}
