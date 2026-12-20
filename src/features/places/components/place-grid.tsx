"use client";

import type { Route } from "next";
import Link from "next/link";
import { MapPin, Search } from "lucide-react";

import { useDictionary, useLocale } from "@/i18n/dictionary-provider";
import { displayName } from "@/i18n/display-name";

import { formatPriceRange } from "../places-constants";
import type { Place } from "../types/place";

function PlaceCard({ place }: { place: Place }) {
  const t = useDictionary();
  const locale = useLocale();
  const name = displayName(place.nameMy, place.nameEn, locale);
  const secondary = displayName(place.nameEn, place.nameMy, locale);
  const categoryLabel = displayName(place.category.nameMy, place.category.nameEn, locale);
  const status = [place.hoursText, formatPriceRange(place.priceMin, place.priceMax)]
    .filter(Boolean)
    .join(" · ");
  const tags = place.tags.slice(0, 2).map((tag) => t.tagLabels[tag]);
  const categoryClassName =
    "max-w-[calc(100%-1.25rem)] truncate rounded-full bg-card/95 px-2.5 py-1 text-xs font-semibold text-primary shadow-sm backdrop-blur";

  return (
    <Link
      href={`/places/${place.id}` as Route}
      className="group flex flex-col overflow-hidden rounded-2xl border border-border/70 bg-card shadow-sm transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
    >
      {place.photos[0] ? (
        <div className="relative aspect-[16/10] w-full overflow-hidden bg-muted">
          {/* oxlint-disable-next-line nextjs/no-img-element -- external/storage URL */}
          <img
            src={place.photos[0]}
            alt=""
            loading="lazy"
            className="size-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
          <span className={`absolute top-2.5 left-2.5 ${categoryClassName}`}>{categoryLabel}</span>
        </div>
      ) : null}
      <div className="grid min-w-0 flex-1 content-start gap-1 p-3.5">
        {place.photos[0] ? null : (
          <span className={`mb-0.5 w-fit border border-border/70 ${categoryClassName}`}>
            {categoryLabel}
          </span>
        )}
        <h3 className="font-heading line-clamp-2 text-base leading-snug font-semibold">{name}</h3>
        {secondary && secondary !== name ? (
          <p className="text-muted-foreground truncate text-xs">{secondary}</p>
        ) : null}
        <div className="text-muted-foreground mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
          {place.area ? (
            <span className="inline-flex min-w-0 items-center gap-1">
              <MapPin className="size-3.5 shrink-0" aria-hidden />
              <span className="truncate">
                {displayName(place.area.nameMy, place.area.nameEn, locale)}
              </span>
            </span>
          ) : null}
          {status ? <span className="truncate">{status}</span> : null}
        </div>
        {tags.length > 0 ? (
          <div className="mt-1 flex flex-wrap gap-1.5">
            {tags.map((tag) => (
              <span
                key={tag}
                className="rounded-full border border-border/70 bg-background px-2 py-0.5 text-[11px] leading-normal text-muted-foreground"
              >
                {tag}
              </span>
            ))}
          </div>
        ) : null}
      </div>
    </Link>
  );
}

export function PlaceGrid({ places }: { places: Place[] }) {
  const t = useDictionary();

  if (places.length === 0) {
    return (
      <div className="col-span-full grid place-items-center gap-2 rounded-2xl border border-dashed border-border bg-card/50 px-4 py-12 text-center">
        <span className="grid size-11 place-items-center rounded-full bg-muted text-muted-foreground">
          <Search className="size-5" aria-hidden />
        </span>
        <p className="max-w-sm text-sm leading-relaxed text-muted-foreground">{t.list.empty}</p>
      </div>
    );
  }

  return (
    <ul className="grid list-none grid-cols-1 gap-3 p-0 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
      {places.map((place) => (
        <li key={place.id} className="list-none min-w-0">
          <PlaceCard place={place} />
        </li>
      ))}
    </ul>
  );
}
