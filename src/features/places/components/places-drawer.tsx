"use client";

import { Suspense } from "react";
import { ChevronDown, ChevronUp, PanelLeftClose, PanelLeftOpen } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Drawer, DrawerContent, DrawerTitle, DrawerTrigger } from "@/components/ui/drawer";
import type { Category } from "@/features/categories/types/category";
import { useDictionary } from "@/i18n/dictionary-provider";

import type { Place } from "../types/place";
import { PlaceFilterChips } from "./place-filter-chips";
import { PlaceList } from "./place-list";
import { PlaceSearch } from "./place-search";

export type DrawerState = "peek" | "expanded";

export const DRAWER_SNAP_POINTS = { peek: 0.3, expanded: 0.85 } as const;

const VARIANT_CLASSES = {
  bottom: {
    content: "h-[85dvh] md:hidden",
    list: "min-h-0 flex-1 overflow-y-auto px-3 pb-4",
  },
  side: {
    trigger: "absolute top-4 left-4 z-20 hidden shadow-sm md:flex",
    triggerIcon: "size-5",
    content: "max-md:hidden",
    chips: "shrink-0 px-4 pt-3",
    list: "min-h-0 flex-1 overflow-y-auto p-4",
  },
} as const;

export function PlacesDrawer({
  places,
  categories,
  allPlaces,
  selectedPlaceId,
  onSelect,
  open,
  onOpenChange,
  variant,
  snapPoint,
  onSnapPointChange,
}: {
  places: Place[];
  categories: Category[];
  allPlaces?: Place[];
  selectedPlaceId: string | null;
  onSelect: (id: string) => void;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** bottom = mobile sheet, side = desktop panel */
  variant: "bottom" | "side";
  snapPoint?: number | string | null;
  onSnapPointChange?: (snapPoint: number | string | null) => void;
}) {
  const t = useDictionary();

  // Mobile: bottom sheet with peek/expanded snap points.
  if (variant === "bottom") {
    const classes = VARIANT_CLASSES.bottom;
    const expanded = snapPoint === DRAWER_SNAP_POINTS.expanded;

    return (
      <Drawer
        open={open}
        onOpenChange={onOpenChange}
        modal={false}
        disablePointerDismissal
        showSwipeHandle
        swipeDirection="down"
        snapPoints={[DRAWER_SNAP_POINTS.peek, DRAWER_SNAP_POINTS.expanded]}
        snapPoint={snapPoint}
        onSnapPointChange={onSnapPointChange}
      >
        <DrawerContent initialFocus={false} className={classes.content}>
          <DrawerTitle className="sr-only">{t.drawer.title}</DrawerTitle>
          <div className="flex shrink-0 items-center justify-between gap-2 px-4 pb-2">
            <p className="text-sm font-medium tabular-nums" aria-live="polite">
              {t.drawer.count(places.length)}
            </p>
            <Button
              type="button"
              size="sm"
              variant="ghost"
              className="gap-1"
              aria-label={expanded ? t.drawer.collapse : t.drawer.expand}
              onClick={() =>
                onSnapPointChange?.(
                  expanded ? DRAWER_SNAP_POINTS.peek : DRAWER_SNAP_POINTS.expanded,
                )
              }
            >
              {expanded ? (
                <ChevronDown className="size-4" aria-hidden />
              ) : (
                <ChevronUp className="size-4" aria-hidden />
              )}
              {expanded ? t.drawer.collapse : t.drawer.expand}
            </Button>
          </div>
          <div
            className={classes.list}
            style={{
              // keeps the scroll area inside the visible part of the drawer
              marginBottom: expanded
                ? 0
                : `${(DRAWER_SNAP_POINTS.expanded - DRAWER_SNAP_POINTS.peek) * 100}dvh`,
            }}
          >
            <PlaceList places={places} selectedPlaceId={selectedPlaceId} onSelect={onSelect} />
          </div>
        </DrawerContent>
      </Drawer>
    );
  }

  // Desktop: left side panel.
  const classes = VARIANT_CLASSES.side;

  return (
    <Drawer
      open={open}
      onOpenChange={onOpenChange}
      modal={false}
      disablePointerDismissal
      swipeDirection="left"
    >
      <DrawerTrigger
        render={
          <Button
            type="button"
            size="icon"
            variant="outline"
            aria-label={t.drawer.toggle}
            className={classes.trigger}
          />
        }
      >
        <PanelLeftOpen className={classes.triggerIcon} aria-hidden />
      </DrawerTrigger>
      <DrawerContent initialFocus={false} className={classes.content}>
        <div className="grid gap-3 border-b bg-card p-4">
          <div className="flex items-center justify-between gap-2">
            <DrawerTitle className="text-base leading-none font-bold tracking-tight">
              {t.drawer.title}
            </DrawerTitle>
            <div className="flex items-center gap-2">
              <span className="text-xs font-medium text-muted-foreground tabular-nums">
                {t.drawer.count(places.length)}
              </span>
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                aria-label={t.drawer.close}
                onClick={() => onOpenChange(false)}
              >
                <PanelLeftClose className="size-4" aria-hidden />
              </Button>
            </div>
          </div>
          <Suspense fallback={<div className="h-11 rounded-xl bg-input/50" />}>
            <PlaceSearch />
          </Suspense>
        </div>
        <div className={classes.chips}>
          <PlaceFilterChips categories={categories} places={allPlaces ?? places} />
        </div>
        <div className={classes.list}>
          <PlaceList places={places} selectedPlaceId={selectedPlaceId} onSelect={onSelect} />
        </div>
      </DrawerContent>
    </Drawer>
  );
}
