import type { ReactNode } from "react";
import Link from "next/link";
import { cn } from "cn";
import {
  ChevronRight,
  Clock,
  MapPin,
  Music2,
  Navigation,
  Phone,
  Send,
  Wallet,
  type LucideIcon,
} from "lucide-react";

import { FacebookIcon } from "@/components/icons/facebook-icon";
import { buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { displayName } from "@/i18n/display-name";
import { getDictionary } from "@/i18n/get-dictionary";
import { getLocale } from "@/i18n/get-locale";
import { ReportPlaceDialog } from "@/features/reports/components/report-place-dialog";

import { formatPriceRange } from "../places-constants";
import type { Place } from "../types/place";
import { PlaceGallery } from "./place-gallery";
import { PlaceLocationMap } from "./place-location-map";
import { PlaceProfileTabs } from "./place-profile-tabs";
import { formatRelativeUpdated } from "./relative-updated";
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

function InfoRow({
  icon: Icon,
  label,
  href,
  children,
}: {
  icon: IconType;
  label: string;
  href?: string;
  children: ReactNode;
}) {
  return (
    <div className="flex items-start gap-4 py-3">
      <dt className="pt-1">
        <Icon className="size-5 text-muted-foreground" aria-hidden />
        <span className="sr-only">{label}</span>
      </dt>
      <dd className="min-w-0 leading-relaxed wrap-break-word whitespace-pre-line">
        {href ? (
          <a
            href={href}
            target={href.startsWith("tel:") ? undefined : "_blank"}
            rel="noopener noreferrer"
            className="break-all underline underline-offset-4"
          >
            {children}
          </a>
        ) : (
          children
        )}
      </dd>
    </div>
  );
}

const tel = (phone: string) => `tel:${phone.replace(/[^\d+]/g, "")}`;

export async function PlaceDetail({
  place,
  nearbyPlaces,
}: {
  place: Place;
  nearbyPlaces: Place[];
}) {
  const [t, locale] = await Promise.all([getDictionary(), getLocale()]);
  const directionsUrl = getDirectionsUrl(place);
  const price = formatPriceRange(place.priceMin, place.priceMax);
  const name = displayName(place.nameMy, place.nameEn, locale);
  const secondaryName = displayName(place.nameEn, place.nameMy, locale);
  const description = displayName(place.descriptionMy, place.descriptionEn, locale);
  const telegram = place.telegramHandle?.replace(/^@/, "");
  const avatar = place.logoUrl ?? place.photos[0];
  const meta = [
    displayName(place.category.nameMy, place.category.nameEn, locale),
    place.area ? displayName(place.area.nameMy, place.area.nameEn, locale) : null,
    price,
  ].filter(Boolean);

  const info = (
    <div>
      <dl>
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
          <InfoRow icon={Phone} label={t.detail.phone} href={tel(place.phone)}>
            {place.phone}
          </InfoRow>
        ) : null}
        {place.phoneSecondary ? (
          <InfoRow icon={Phone} label={t.detail.phoneSecondary} href={tel(place.phoneSecondary)}>
            {place.phoneSecondary}
          </InfoRow>
        ) : null}
        {price ? (
          <InfoRow icon={Wallet} label={t.detail.price}>
            {price}
          </InfoRow>
        ) : null}
        {place.facebookUrl ? (
          <InfoRow icon={FacebookIcon} label={t.detail.facebook} href={place.facebookUrl}>
            {place.facebookUrl}
          </InfoRow>
        ) : null}
        {place.tiktokUrl ? (
          <InfoRow icon={Music2} label={t.detail.tiktok} href={place.tiktokUrl}>
            {place.tiktokUrl}
          </InfoRow>
        ) : null}
        {telegram ? (
          <InfoRow icon={Send} label={t.detail.telegram} href={`https://t.me/${telegram}`}>
            @{telegram}
          </InfoRow>
        ) : null}
      </dl>
      <p className="mt-4 text-xs text-muted-foreground">
        {t.detail.updated(formatRelativeUpdated(place.updatedAt, locale))}
      </p>
    </div>
  );

  const tabs = [
    {
      id: "photos" as const,
      label: t.detail.photos,
      content: (
        <div className="-mx-4 sm:mx-0">
          <PlaceGallery photos={place.photos.filter((p) => p !== place.logoUrl)} name={name} />
        </div>
      ),
    },
    ...(place.latitude !== null && place.longitude !== null
      ? [
          {
            id: "map" as const,
            label: t.detail.location,
            content: (
              <div className="grid gap-3">
                <PlaceLocationMap place={place} />
                {place.addressText ? (
                  <p className="text-sm leading-relaxed whitespace-pre-line">{place.addressText}</p>
                ) : null}
              </div>
            ),
          },
        ]
      : []),
    { id: "info" as const, label: t.detail.about, content: info },
  ];

  return (
    <article className="mx-auto max-w-2xl">
      <header>
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0 flex-1">
            <h1 className="text-2xl leading-snug font-bold wrap-break-word sm:text-3xl">{name}</h1>
            {secondaryName && secondaryName !== name ? (
              <p className="mt-1 text-sm text-muted-foreground">{secondaryName}</p>
            ) : null}
            <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm font-semibold">
              {meta.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>

          <div className="grid size-24 shrink-0 place-items-center overflow-hidden rounded-full border bg-card sm:size-28">
            {avatar ? (
              // oxlint-disable-next-line nextjs/no-img-element -- external/storage URL
              <img
                src={avatar}
                alt=""
                className={`size-full ${place.logoUrl ? "object-contain p-2.5" : "object-cover"}`}
              />
            ) : (
              <MapPin className="size-8 text-muted-foreground" aria-hidden />
            )}
          </div>
        </div>

        <div className="mt-4 flex items-center gap-2">
          {directionsUrl ? (
            <a
              href={directionsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={cn(buttonVariants(), "h-11 min-w-0 flex-1 rounded-full")}
            >
              <Navigation aria-hidden />
              {t.detail.directions}
            </a>
          ) : null}
          {place.phone ? (
            <a
              href={tel(place.phone)}
              aria-label={t.detail.phone}
              className={cn(buttonVariants({ variant: "outline" }), "h-11 w-11 rounded-full p-0")}
            >
              <Phone aria-hidden />
            </a>
          ) : null}
          <SharePlaceButton
            variant="secondary"
            title={name}
            label={t.detail.share}
            copiedLabel={t.detail.copied}
          />
          {/* text-[0px] hides the dialog trigger's label visually; screen readers still read it. */}
          <ReportPlaceDialog
            placeId={place.id}
            placeName={name}
            className={cn(
              buttonVariants({ variant: "secondary" }),
              "h-11 w-11 shrink-0 gap-0 rounded-full p-0 [&>span]:sr-only [&_svg]:size-4",
            )}
          />
        </div>

        {description ? (
          <p className="mt-4 max-w-prose text-sm leading-7 whitespace-pre-line">{description}</p>
        ) : null}
        {place.tags.length > 0 ? (
          <p className="mt-1 flex flex-wrap gap-x-3 text-sm text-muted-foreground">
            {place.tags.map((tag) => (
              <span key={tag}>#{t.tagLabels[tag]}</span>
            ))}
          </p>
        ) : null}
      </header>

      <div className="mt-6">
        <PlaceProfileTabs tabs={tabs} />
      </div>

      {nearbyPlaces.length > 0 ? (
        <section className="mt-10">
          <h2 className="text-lg font-bold">{t.detail.nearby}</h2>
          <ul className="mt-2">
            {nearbyPlaces.map((nearby) => {
              const image = nearby.logoUrl ?? nearby.photos[0];
              return (
                <li key={nearby.id}>
                  <Link
                    href={`/places/${nearby.id}`}
                    className="flex min-w-0 items-center gap-3 py-2.5"
                  >
                    <span className="grid size-14 shrink-0 place-items-center overflow-hidden rounded-full border bg-card">
                      {image ? (
                        // oxlint-disable-next-line nextjs/no-img-element -- external/storage URL
                        <img src={image} alt="" loading="lazy" className="size-full object-cover" />
                      ) : (
                        <MapPin className="size-5 text-muted-foreground" aria-hidden />
                      )}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-semibold">
                        {displayName(nearby.nameMy, nearby.nameEn, locale)}
                      </span>
                      <span className="block truncate text-xs text-muted-foreground">
                        {displayName(nearby.category.nameMy, nearby.category.nameEn, locale)}
                      </span>
                    </span>
                    <ChevronRight className="size-4 shrink-0 text-muted-foreground" aria-hidden />
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      ) : null}
    </article>
  );
}

export async function PlaceDetailSkeleton() {
  const t = await getDictionary();
  return (
    <div className="mx-auto max-w-2xl" aria-busy="true" aria-label={t.detail.loading}>
      <div className="flex justify-between gap-4">
        <div className="grid flex-1 content-start gap-3">
          <Skeleton className="h-8 w-2/3" />
          <Skeleton className="h-4 w-1/2" />
        </div>
        <Skeleton className="size-24 shrink-0 rounded-full sm:size-28" />
      </div>
      <Skeleton className="mt-4 h-11 w-full rounded-full" />
      <div className="mt-6 grid grid-cols-3 gap-0.5">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <Skeleton key={i} className="aspect-3/4 rounded-none" />
        ))}
      </div>
    </div>
  );
}
