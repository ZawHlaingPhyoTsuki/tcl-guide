"use client";

import type { Route } from "next";
import Link from "next/link";
import { MapPin, Search } from "lucide-react";

import { Reveal } from "@/components/reveal";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Empty, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { useDictionary, useLocale } from "@/i18n/dictionary-provider";
import { displayName } from "@/i18n/display-name";

import { formatPriceRange } from "../places-constants";
import type { Place } from "../types/place";

const linkClass =
  "group block rounded-2xl text-sm text-card-foreground focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none";

function PlaceCard({ place }: { place: Place }) {
  const t = useDictionary();
  const locale = useLocale();
  const name = displayName(place.nameMy, place.nameEn, locale);
  const secondary = displayName(place.nameEn, place.nameMy, locale);
  const categoryLabel = displayName(place.category.nameMy, place.category.nameEn, locale);
  const status = [place.hoursText, formatPriceRange(place.priceMin, place.priceMax)].filter(
    (value): value is string => Boolean(value),
  );
  const tags = place.tags.slice(0, 2).map((tag) => t.tagLabels[tag]);

  return (
    <Link href={`/places/${place.id}` as Route} className={linkClass}>
      <Card
        size="sm"
        className="gap-0 rounded-2xl border border-border bg-card py-0 ring-0 transition-[border-color,box-shadow,transform] duration-[var(--motion-duration-hover)] ease-[var(--motion-ease-out)] group-hover:-translate-y-0.5 group-hover:border-primary/40 group-hover:shadow-md motion-reduce:transition-none motion-reduce:group-hover:translate-y-0"
      >
        <div className="relative aspect-4/3 w-full overflow-hidden bg-muted">
          {(place.logoUrl ?? place.photos[0]) ? (
            // oxlint-disable-next-line nextjs/no-img-element -- external/storage URL
            <img
              src={place.logoUrl ?? place.photos[0]}
              alt=""
              loading="lazy"
              className="size-full object-cover transition-transform duration-[var(--motion-duration-image)] ease-[var(--motion-ease-out)] group-hover:scale-[1.02] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
            />
          ) : (
            <div className="grid size-full place-items-center text-muted-foreground">
              <MapPin className="size-6" aria-hidden />
            </div>
          )}
          <Badge
            variant="secondary"
            className="absolute top-3 left-3 border border-border bg-card text-card-foreground shadow-sm"
          >
            {categoryLabel}
          </Badge>
        </div>
        <CardContent className="grid min-w-0 flex-1 content-start gap-1 p-4">
          <h3 className="line-clamp-2 text-base leading-snug font-semibold">{name}</h3>
          {secondary && secondary !== name ? (
            <p className="truncate text-xs text-muted-foreground">{secondary}</p>
          ) : null}
          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
            {place.area ? (
              <span className="inline-flex min-w-0 items-center gap-1">
                <MapPin className="size-3.5 shrink-0" aria-hidden />
                <span className="truncate">
                  {displayName(place.area.nameMy, place.area.nameEn, locale)}
                </span>
              </span>
            ) : null}
            {status.map((value) => (
              <span key={value} className="truncate">
                {value}
              </span>
            ))}
          </div>
          {tags.length > 0 ? (
            <div className="mt-3 flex flex-wrap gap-1.5">
              {tags.map((tag) => (
                <Badge
                  key={tag}
                  variant="outline"
                  className="border-border/80 text-muted-foreground"
                >
                  {tag}
                </Badge>
              ))}
            </div>
          ) : null}
        </CardContent>
      </Card>
    </Link>
  );
}

export function PlaceGrid({ places }: { places: Place[] }) {
  const t = useDictionary();

  if (places.length === 0) {
    return (
      <Empty className="rounded-2xl border border-dashed">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <Search />
          </EmptyMedia>
          <EmptyTitle>{t.list.empty}</EmptyTitle>
        </EmptyHeader>
      </Empty>
    );
  }

  return (
    <ul className="block list-none columns-2 gap-3 p-0 sm:gap-5 lg:columns-3">
      {places.map((place, index) => (
        <li key={place.id} className="mb-3 min-w-0 list-none break-inside-avoid sm:mb-5 sm:w-full">
          <Reveal delay={(index % 3) * 40}>
            <PlaceCard place={place} />
          </Reveal>
        </li>
      ))}
    </ul>
  );
}
