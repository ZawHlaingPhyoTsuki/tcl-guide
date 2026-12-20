"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useMemo, useState } from "react";
import { List as ListIcon, MapPin } from "lucide-react";

import { Button } from "@/components/ui/button";
import type { Category } from "@/features/categories/types/category";
import { LocaleToggle } from "@/i18n/locale-toggle";
import { useDictionary, useLocale } from "@/i18n/dictionary-provider";

import { filterPlaces } from "../filter-places";
import type { Place } from "../types/place";
import { isLocatedPlace } from "../hooks/use-map-camera";
import { PlacesMap } from "./places-map/places-map";
import { PlacesDrawer, DRAWER_SNAP_POINTS, type DrawerState } from "./places-drawer";
import { PlaceSearch } from "./place-search";
import { PlaceFilterChips } from "./place-filter-chips";

export function PlacesExplorer({
  places,
  categories,
}: {
  places: Place[];
  categories: Category[];
}) {
  const locale = useLocale();
  const t = useDictionary();
  const searchParams = useSearchParams();
  const category = searchParams.get("category") ?? undefined;
  const search = searchParams.get("search") ?? undefined;

  // Client state: selection + drawers. Filters live in URL (see PlaceSearch/Chips).
  const [selectedPlaceId, setSelectedPlaceId] = useState<string | null>(null);
  const [drawerState, setDrawerState] = useState<DrawerState>("peek");
  const [drawerOpen, setDrawerOpen] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const filteredPlaces = useMemo(
    () => filterPlaces(places, { category, search }),
    [places, category, search],
  );
  const selectableIds = useMemo(
    () => new Set(filteredPlaces.filter((p) => p.isActive && isLocatedPlace(p)).map((p) => p.id)),
    [filteredPlaces],
  );
  const effectiveSelected =
    selectedPlaceId != null && selectableIds.has(selectedPlaceId) ? selectedPlaceId : null;

  // Selecting from the mobile list collapses the sheet to peek so the marker + popup are visible.
  function handleMobileSelect(id: string) {
    setSelectedPlaceId(id);
    setDrawerOpen(true);
    setDrawerState("peek");
  }

  function handleMapSelect(id: string | null) {
    setSelectedPlaceId(id);
    if (id) setDrawerState("peek");
  }

  return (
    <div className="relative z-0 h-svh">
      <PlacesMap
        places={filteredPlaces}
        selectedPlaceId={effectiveSelected}
        onSelect={handleMapSelect}
        viewport={{
          sidebarOpen,
          drawerRatio: drawerOpen ? DRAWER_SNAP_POINTS[drawerState] : 0,
        }}
      />

      {/* Desktop: left panel with search, filters, and places list. */}
      <PlacesDrawer
        variant="side"
        places={filteredPlaces}
        categories={categories}
        selectedPlaceId={effectiveSelected}
        onSelect={setSelectedPlaceId}
        open={sidebarOpen}
        onOpenChange={setSidebarOpen}
      />

      {/* Mobile-only layer (hidden at md+): map controls, bottom sheet, reopen pill. */}
      <div className="md:hidden">
        {/* Mobile: floating top bar with home link, search, locale toggle, and filter chips. */}
        <div className="pointer-events-none absolute inset-x-0 top-0 z-20 grid grid-cols-1 gap-2 p-2">
          <div className="pointer-events-auto flex items-center gap-2">
            <Link
              href="/"
              aria-label={t.brand}
              className="grid size-11 shrink-0 place-items-center rounded-full border border-border/70 bg-card/95 text-primary shadow-md backdrop-blur"
            >
              <MapPin className="size-5" aria-hidden />
            </Link>
            <div className="min-w-0 flex-1">
              <Suspense
                fallback={
                  <div className="h-11 rounded-full border border-border/80 bg-card/95 shadow-md backdrop-blur" />
                }
              >
                {/* Mobile: search in the floating top bar. */}
                <PlaceSearch className="h-11 bg-card/95 shadow-md backdrop-blur" />
              </Suspense>
            </div>
            <div className="flex h-11 shrink-0 items-center rounded-full border border-border/70 bg-card/95 px-1 shadow-md backdrop-blur">
              <LocaleToggle locale={locale} className="border-none" />
            </div>
          </div>
          <Suspense fallback={<div className="h-9" />}>
            {/* Mobile: filter chips overlay below the search bar. */}
            <PlaceFilterChips
              categories={categories}
              className="pointer-events-auto w-full"
              buttonClassName="bg-card/95 shadow-md backdrop-blur dark:bg-card/95"
            />
          </Suspense>
        </div>

        {/* Mobile: draggable bottom sheet with places list. */}
        <PlacesDrawer
          variant="bottom"
          places={filteredPlaces}
          categories={categories}
          selectedPlaceId={effectiveSelected}
          onSelect={handleMobileSelect}
          open={drawerOpen}
          onOpenChange={setDrawerOpen}
          snapPoint={DRAWER_SNAP_POINTS[drawerState]}
          onSnapPointChange={(snap) =>
            setDrawerState(snap === DRAWER_SNAP_POINTS.expanded ? "expanded" : "peek")
          }
        />

        {drawerOpen ? null : (
          <Button
            type="button"
            size="lg"
            onClick={() => setDrawerOpen(true)}
            className="absolute bottom-4 left-1/2 z-20 h-11 -translate-x-1/2 gap-2 rounded-full px-5 shadow-lg shadow-primary/25"
          >
            <ListIcon className="size-4" aria-hidden />
            {t.drawer.count(filteredPlaces.length)}
          </Button>
        )}
      </div>
    </div>
  );
}
