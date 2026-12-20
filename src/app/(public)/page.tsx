import type { Metadata } from "next";
import type { Route } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { ArrowRight, Map as MapIcon, MapPin } from "lucide-react";

import { PublicFooter } from "@/components/public-footer";
import { buttonVariants } from "@/components/ui/button";
import { getCategories } from "@/features/categories/categories-queries";
import { PlaceDirectory } from "@/features/places/components/place-directory";
import { PlaceSearch } from "@/features/places/components/place-search";
import { getPlaces } from "@/features/places/places-queries";
import { getDictionary } from "@/i18n/get-dictionary";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getDictionary();
  return { title: t.landing.metaTitle, description: t.landing.metaDescription };
}

export default async function LandingPage() {
  const [categories, places, t] = await Promise.all([
    getCategories(),
    getPlaces(),
    getDictionary(),
  ]);

  return (
    <>
      <section className="relative overflow-hidden border-b border-border/60 bg-linear-to-b from-primary/10 via-primary/5 to-transparent">
        <div className="mx-auto grid max-w-6xl gap-6 px-4 pt-8 pb-8 sm:pt-12 sm:pb-11 lg:grid-cols-[minmax(0,1fr)_minmax(0,24rem)] lg:items-end lg:gap-12">
          <div className="grid min-w-0 gap-3 sm:gap-4">
            <p className="inline-flex w-fit items-center gap-1.5 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-semibold text-primary sm:text-sm">
              <MapPin className="size-3.5" aria-hidden />
              {t.landing.eyebrow}
            </p>
            <h1 className="font-heading text-3xl leading-[1.2] font-semibold tracking-tight text-balance sm:text-5xl lg:text-[3.4rem]">
              {t.landing.title}
            </h1>
            <p className="max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
              {t.landing.subtitle}
            </p>
          </div>

          <div className="grid gap-2.5">
            <Suspense
              fallback={
                <div className="h-12 rounded-full border border-border/80 bg-card shadow-sm" />
              }
            >
              <PlaceSearch className="h-12 rounded-full border-border/80 bg-card text-base shadow-sm" />
            </Suspense>
            <Link
              href={"/map" as Route}
              className={buttonVariants({
                variant: "outline",
                size: "lg",
                className:
                  "h-11 w-full justify-between rounded-full bg-card/70 px-4 font-semibold shadow-sm",
              })}
            >
              <span className="inline-flex items-center gap-2">
                <MapIcon className="size-4" aria-hidden />
                {t.landing.browseMap}
              </span>
              <ArrowRight className="size-4" aria-hidden />
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-6 sm:py-10" aria-labelledby="places-heading">
        <Suspense fallback={<div className="h-64 animate-pulse rounded-2xl bg-muted/40" />}>
          <PlaceDirectory places={places} categories={categories} />
        </Suspense>
      </section>

      <PublicFooter />
    </>
  );
}
