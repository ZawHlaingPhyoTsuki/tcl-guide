import type { ReactNode } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Clock,
  ExternalLink,
  MapPin,
  Music2,
  Navigation,
  Phone,
  Send,
  Wallet,
  type LucideIcon,
} from "lucide-react";

import { FacebookIcon } from "@/components/icons/facebook-icon";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { displayName } from "@/i18n/display-name";
import { getDictionary, type Dictionary } from "@/i18n/get-dictionary";
import { getLocale } from "@/i18n/get-locale";
import { ReportPlaceDialog } from "@/features/reports/components/report-place-dialog";

import { formatPriceRange } from "../places-constants";
import type { Place } from "../types/place";
import { formatRelativeUpdated } from "./relative-updated";
import { PlaceGallery } from "./place-gallery";
import { PlaceLocationMap } from "./place-location-map";
import { SharePlaceButton } from "./share-place-button";

type IconType = LucideIcon | typeof FacebookIcon;

function getDirectionsUrl(place: Place): string | null {
  if (place.googleMapsUrl) return place.googleMapsUrl;
  if (place.latitude !== null && place.longitude !== null) {
    return `https://www.google.com/maps/dir/?api=1&destination=${place.latitude},${place.longitude}`;
  }
  if (place.addressText) {
    return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(place.addressText)}`;
  }
  return null;
}

function Actions({
  place,
  t,
  className = "",
}: {
  place: Place;
  t: Dictionary;
  className?: string;
}) {
  const directionsUrl = getDirectionsUrl(place);
  if (!directionsUrl) return null;

  return (
    <div className={`flex gap-2 ${className}`}>
      <a
        href={directionsUrl}
        target="_blank"
        rel="noopener noreferrer"
        className={buttonVariants({ size: "lg", className: "h-11 flex-1 text-base" })}
      >
        <Navigation aria-hidden />
        {t.detail.directions}
      </a>
    </div>
  );
}

function InfoRow({
  icon: Icon,
  label,
  children,
}: {
  icon: IconType;
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="flex items-start gap-3">
      <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-secondary text-primary">
        <Icon className="size-4" aria-hidden />
      </span>
      <div className="min-w-0 pt-0.5">
        <dt className="text-xs text-muted-foreground">{label}</dt>
        <dd className="leading-relaxed wrap-break-word whitespace-pre-line">{children}</dd>
      </div>
    </div>
  );
}

const linkClass = "underline-offset-4 hover:underline";
const externalLinkClass =
  "inline-flex max-w-full items-start gap-1 underline underline-offset-4 hover:text-muted-foreground";

export async function PlaceDetail({
  place,
  nearbyPlaces,
}: {
  place: Place;
  nearbyPlaces: Place[];
}) {
  const [t, locale] = await Promise.all([getDictionary(), getLocale()]);
  const hasMap = place.latitude !== null && place.longitude !== null;
  const directionsUrl = getDirectionsUrl(place);
  const price = formatPriceRange(place.priceMin, place.priceMax);
  const hasInfo =
    place.addressText ||
    place.hoursText ||
    place.phone ||
    place.phoneSecondary ||
    place.facebookUrl ||
    place.tiktokUrl ||
    place.telegramHandle ||
    price;
  const showDesktopVisitCard = directionsUrl !== null || Boolean(hasInfo);
  const name = displayName(place.nameMy, place.nameEn, locale);
  const secondaryName = displayName(place.nameEn, place.nameMy, locale);
  const description = displayName(place.descriptionMy, place.descriptionEn, locale);

  return (
    <>
      <article
        className={`grid grid-cols-1 gap-x-8 gap-y-8 lg:items-start ${showDesktopVisitCard ? "lg:grid-cols-[minmax(0,1fr)_22rem]" : "lg:grid-cols-1"}`}
      >
        <div className="min-w-0">
          <PlaceGallery photos={place.photos} name={name} />

          <header className="mt-6 min-w-0">
            <div className="flex flex-wrap gap-2">
              <Badge>{displayName(place.category.nameMy, place.category.nameEn, locale)}</Badge>
              {place.area ? (
                <Badge variant="secondary">
                  {displayName(place.area.nameMy, place.area.nameEn, locale)}
                </Badge>
              ) : null}
              {price ? <Badge variant="outline">{price}</Badge> : null}
            </div>

            <h1 className="mt-4 text-3xl leading-tight font-bold tracking-tight text-balance sm:text-5xl">
              {name}
            </h1>
            {secondaryName && secondaryName !== name ? (
              <p className="mt-1.5 text-lg text-muted-foreground">{secondaryName}</p>
            ) : null}

            {place.tags.length > 0 ? (
              <ul className="mt-4 flex flex-wrap gap-2">
                {place.tags.map((tag) => (
                  <li key={tag}>
                    <Badge variant="secondary">{t.tagLabels[tag]}</Badge>
                  </li>
                ))}
              </ul>
            ) : null}

            <div className="mt-4 flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
              <span>{t.detail.updated(formatRelativeUpdated(place.updatedAt, locale))}</span>
              <SharePlaceButton title={name} label={t.detail.share} copiedLabel={t.detail.copied} />
            </div>
          </header>

          {description ? (
            <section className="mt-6">
              <h2 className="sr-only">{t.detail.about}</h2>
              <p className="max-w-prose text-base leading-7 whitespace-pre-line">{description}</p>
            </section>
          ) : null}

          {hasMap ? (
            <section className="mt-6" aria-label={t.detail.location}>
              <PlaceLocationMap place={place} />
            </section>
          ) : null}

          <ReportPlaceDialog
            placeId={place.id}
            placeName={name}
            className="group mt-6 flex items-center gap-3 rounded-2xl border border-dashed p-4 text-sm text-muted-foreground transition-colors hover:border-primary/40 hover:bg-muted/50 hover:text-foreground"
          />
        </div>

        {showDesktopVisitCard ? (
          <aside className={`min-w-0 lg:sticky lg:top-20 ${hasInfo ? "" : "hidden lg:block"}`}>
            <Card className="rounded-2xl border border-border shadow-sm ring-0">
              <CardContent className="grid gap-4 p-5">
                <Actions place={place} t={t} className="hidden lg:flex" />
                {hasInfo ? (
                  <dl className="grid gap-4">
                    {place.addressText ? (
                      <InfoRow icon={MapPin} label={t.detail.address}>
                        {place.addressText}
                      </InfoRow>
                    ) : null}
                    {place.hoursText ? (
                      <InfoRow icon={Clock} label={t.detail.hours}>
                        {place.hoursText}
                      </InfoRow>
                    ) : null}
                    {place.phone ? (
                      <InfoRow icon={Phone} label={t.detail.phone}>
                        <a href={`tel:${place.phone.replace(/[^\d+]/g, "")}`} className={linkClass}>
                          {place.phone}
                        </a>
                      </InfoRow>
                    ) : null}
                    {place.phoneSecondary ? (
                      <InfoRow icon={Phone} label={t.detail.phoneSecondary}>
                        <a
                          href={`tel:${place.phoneSecondary.replace(/[^\d+]/g, "")}`}
                          className={linkClass}
                        >
                          {place.phoneSecondary}
                        </a>
                      </InfoRow>
                    ) : null}
                    {price ? (
                      <InfoRow icon={Wallet} label={t.detail.price}>
                        {price}
                      </InfoRow>
                    ) : null}
                    {place.facebookUrl ? (
                      <InfoRow icon={FacebookIcon} label={t.detail.facebook}>
                        <a
                          href={place.facebookUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={externalLinkClass}
                        >
                          <span className="break-all">{place.facebookUrl}</span>
                          <ExternalLink className="mt-1 size-3.5 shrink-0" aria-hidden />
                        </a>
                      </InfoRow>
                    ) : null}
                    {place.tiktokUrl ? (
                      <InfoRow icon={Music2} label={t.detail.tiktok}>
                        <a
                          href={place.tiktokUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={externalLinkClass}
                        >
                          <span className="break-all">{place.tiktokUrl}</span>
                          <ExternalLink className="mt-1 size-3.5 shrink-0" aria-hidden />
                        </a>
                      </InfoRow>
                    ) : null}
                    {place.telegramHandle ? (
                      <InfoRow icon={Send} label={t.detail.telegram}>
                        <a
                          href={`https://t.me/${place.telegramHandle.replace(/^@/, "")}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={linkClass}
                        >
                          @{place.telegramHandle.replace(/^@/, "")}
                        </a>
                      </InfoRow>
                    ) : null}
                  </dl>
                ) : null}
              </CardContent>
            </Card>
          </aside>
        ) : null}
      </article>

      {nearbyPlaces.length > 0 ? (
        <section className="mt-12 grid gap-4 border-t pt-8">
          <h2 className="text-2xl font-bold tracking-tight">{t.detail.nearby}</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {nearbyPlaces.map((nearby) => {
              const nearbyName = displayName(nearby.nameMy, nearby.nameEn, locale);
              return (
                <Link
                  key={nearby.id}
                  href={`/places/${nearby.id}`}
                  className="group flex min-w-0 items-center gap-4 rounded-2xl border border-border bg-card p-3 text-sm transition-colors hover:border-primary/40 hover:bg-muted/40"
                >
                  {nearby.photos[0] ? (
                    <>
                      {/* oxlint-disable-next-line nextjs/no-img-element -- external/storage URL */}
                      <img
                        src={nearby.photos[0]}
                        alt=""
                        loading="lazy"
                        className="size-16 shrink-0 rounded-xl object-cover"
                      />
                    </>
                  ) : (
                    <span className="grid size-16 shrink-0 place-items-center rounded-xl bg-muted text-muted-foreground">
                      <MapPin className="size-5" aria-hidden />
                    </span>
                  )}
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-medium">{nearbyName}</span>
                    <span className="block truncate text-xs text-muted-foreground">
                      {displayName(nearby.category.nameMy, nearby.category.nameEn, locale)}
                    </span>
                  </span>
                  <ArrowRight
                    className="mr-1 size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5"
                    aria-hidden
                  />
                </Link>
              );
            })}
          </div>
        </section>
      ) : null}

      {/* Mobile: directions stay within thumb reach. */}
      {directionsUrl ? (
        <div className="fixed inset-x-0 bottom-0 z-40 border-t bg-card px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] lg:hidden">
          <Actions place={place} t={t} className="mx-auto max-w-3xl" />
        </div>
      ) : null}
    </>
  );
}

export async function PlaceDetailSkeleton() {
  const t = await getDictionary();
  return (
    <div
      className="grid gap-x-8 gap-y-8 lg:grid-cols-[minmax(0,1fr)_22rem]"
      aria-busy="true"
      aria-label={t.detail.loading}
    >
      <div className="grid gap-6">
        <Skeleton className="aspect-4/3 w-full rounded-2xl sm:aspect-video" />
        <div className="grid gap-3">
          <div className="flex gap-2">
            <Skeleton className="h-5 w-20" />
            <Skeleton className="h-5 w-24" />
          </div>
          <Skeleton className="h-10 w-2/3" />
          <Skeleton className="h-5 w-1/3" />
        </div>
      </div>
      <div className="grid gap-4 rounded-2xl border p-5">
        <Skeleton className="h-9 w-full rounded-2xl" />
        {[0, 1, 2].map((i) => (
          <Skeleton key={i} className="h-10 w-full" />
        ))}
      </div>
    </div>
  );
}
