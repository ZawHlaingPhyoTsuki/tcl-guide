"use client";

import type { Route } from "next";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { ArrowUpRight } from "lucide-react";

import { cn } from "cn";

import { useDictionary, useLocale } from "@/i18n/dictionary-provider";
import { displayName } from "@/i18n/display-name";

import { formatPriceRange } from "../places-constants";
import type { Place } from "../types/place";

export function PlaceListItem({
  place,
  active,
  onSelect,
}: {
  place: Place;
  active: boolean;
  onSelect: (id: string) => void;
}) {
  const ref = useRef<HTMLButtonElement>(null);
  const t = useDictionary();
  const locale = useLocale();
  const name = displayName(place.nameMy, place.nameEn, locale);
  const secondary = displayName(place.nameEn, place.nameMy, locale);

  // Keep the selected row visible when selection comes from the map.
  useEffect(() => {
    if (active) ref.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [active]);

  const status = [place.hoursText, formatPriceRange(place.priceMin, place.priceMax)]
    .filter(Boolean)
    .join(" · ");

  return (
    <div
      className={cn(
        "flex w-full items-center gap-3 rounded-2xl border border-border bg-card p-3 text-sm transition-colors",
        "hover:border-primary/40 hover:bg-muted/40 focus-within:ring-3 focus-within:ring-ring/30 focus-within:outline-none",
        active && "border-highlight bg-accent/60 ring-1 ring-highlight/40",
      )}
    >
      <button
        ref={ref}
        type="button"
        onClick={() => onSelect(place.id)}
        aria-pressed={active}
        className="flex min-w-0 flex-1 items-center gap-3 rounded-lg text-left focus:outline-none"
      >
        {(place.logoUrl ?? place.photos[0]) ? (
          <>
            {/* oxlint-disable-next-line nextjs/no-img-element -- external/storage URL */}
            <img
              src={place.logoUrl ?? place.photos[0]}
              alt=""
              loading="lazy"
              className="size-16 shrink-0 rounded-xl object-cover"
            />
          </>
        ) : (
          <div
            aria-hidden
            className="flex size-16 shrink-0 items-center justify-center rounded-xl bg-muted text-xs text-muted-foreground"
          >
            {t.listItem.noPhoto}
          </div>
        )}
        <span className="grid min-w-0 flex-1 gap-0.5">
          <span className="truncate font-semibold">{name}</span>
          {secondary && secondary !== name ? (
            <span className="truncate text-xs text-muted-foreground">{secondary}</span>
          ) : null}
          <span className="flex flex-wrap gap-x-2 text-xs text-muted-foreground">
            <span className="truncate">
              {displayName(place.category.nameMy, place.category.nameEn, locale)}
            </span>
            {place.area ? (
              <span className="truncate">
                {displayName(place.area.nameMy, place.area.nameEn, locale)}
              </span>
            ) : null}
          </span>
          {status ? <span className="truncate text-xs">{status}</span> : null}
        </span>
      </button>
      <Link
        href={`/places/${place.id}` as Route}
        aria-label={t.listItem.viewDetails(name)}
        className="flex size-8 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
      >
        <ArrowUpRight className="size-4" aria-hidden />
      </Link>
    </div>
  );
}
