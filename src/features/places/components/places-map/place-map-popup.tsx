"use client";

import type { Route } from "next";
import Link from "next/link";
import { ArrowRight, Navigation } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";
import { MapPopup } from "@/components/ui/map";
import { useDictionary, useLocale } from "@/i18n/dictionary-provider";
import { displayName } from "@/i18n/display-name";

import { formatPriceRange } from "../../places-constants";
import type { Place } from "../../types/place";

const PLACE_TIME_ZONE = "Asia/Yangon";

function getDirectionsUrl(place: Place & { latitude: number; longitude: number }): string {
  if (place.googleMapsUrl) return place.googleMapsUrl;
  return `https://www.google.com/maps/dir/?api=1&destination=${place.latitude},${place.longitude}`;
}

function parseDailyHours(value: string): { open: number; close: number } | null {
  const match = value.match(/^(\d{1,2}):(\d{2})\s*[-–]\s*(\d{1,2}):(\d{2})$/);
  if (!match) return null;
  const [openHour, openMin, closeHour, closeMin] = match.slice(1).map(Number);
  if ([openHour, openMin, closeHour, closeMin].some((n) => Number.isNaN(n))) return null;
  if (openHour > 23 || closeHour > 23 || openMin > 59 || closeMin > 59) return null;
  return { open: openHour * 60 + openMin, close: closeHour * 60 + closeMin };
}

function minutesNow(): number {
  const [hour, minute] = new Intl.DateTimeFormat("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
    timeZone: PLACE_TIME_ZONE,
  })
    .format(new Date())
    .split(":")
    .map(Number);
  return hour * 60 + minute;
}

function hoursLabel(
  hoursText: string | null,
  t: { openNow: string; closedNow: string },
): string | null {
  if (!hoursText) return null;
  const range = parseDailyHours(hoursText.trim());
  if (!range) return hoursText;
  const mins = minutesNow();
  const isOpen =
    range.close > range.open
      ? mins >= range.open && mins < range.close
      : mins >= range.open || mins < range.close;
  return isOpen ? t.openNow : t.closedNow;
}

export function PlaceMapPopup({
  place,
  onClose,
}: {
  place: Place & { latitude: number; longitude: number };
  onClose: () => void;
}) {
  const t = useDictionary();
  const locale = useLocale();
  const name = displayName(place.nameMy, place.nameEn, locale);
  const description =
    locale === "en"
      ? place.descriptionEn || place.descriptionMy
      : place.descriptionMy || place.descriptionEn;
  const meta = [
    hoursLabel(place.hoursText, t.detail),
    formatPriceRange(place.priceMin, place.priceMax),
  ]
    .filter(Boolean)
    .join(" · ");
  const directionsUrl = getDirectionsUrl(place);

  return (
    <MapPopup
      longitude={place.longitude}
      latitude={place.latitude}
      onClose={onClose}
      closeOnClick={false}
      closeButton
      className="w-72 max-w-[calc(100vw-3rem)] overflow-hidden rounded-2xl border-border bg-card p-4 shadow-lg"
    >
      <div className="grid w-full grid-cols-[minmax(0,1fr)] gap-3">
        <div className="grid min-w-0 gap-1.5">
          <span className="w-fit max-w-full truncate rounded-md bg-secondary px-2 py-0.5 text-xs font-semibold text-secondary-foreground">
            {displayName(place.category.nameMy, place.category.nameEn, locale)}
          </span>
          <p className="leading-snug font-semibold wrap-break-word">{name}</p>
          {meta ? (
            <p className="text-xs leading-relaxed wrap-break-word text-muted-foreground">{meta}</p>
          ) : null}
          {description ? (
            <p className="line-clamp-1 text-xs leading-relaxed wrap-break-word text-muted-foreground">
              {description}
            </p>
          ) : null}
        </div>
        <div className="grid grid-cols-2 gap-2">
          <Link
            href={`/places/${place.id}` as Route}
            className={buttonVariants({ size: "sm", className: "h-9 w-full" })}
          >
            {t.popup.viewPlace}
            <ArrowRight className="size-4" aria-hidden />
          </Link>
          <a
            href={directionsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={buttonVariants({
              variant: "secondary",
              size: "sm",
              className: "h-9 w-full",
            })}
          >
            <Navigation className="size-4" aria-hidden />
            {t.detail.directions}
          </a>
        </div>
      </div>
    </MapPopup>
  );
}
