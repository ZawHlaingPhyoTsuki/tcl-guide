import type { Metadata } from "next";
import type { Route } from "next";
import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { Map as MapIcon } from "lucide-react";

import heroImage from "@/assets/tachileik-dusk.png";
import { PublicFooter } from "@/components/public-footer";
import { Reveal } from "@/components/reveal";
import { buttonVariants } from "@/components/ui/button";
import { getCategories } from "@/features/categories/categories-queries";
import { PlaceDirectory } from "@/features/places/components/place-directory";
import { getPlaces } from "@/features/places/places-queries";
import { PublicSubmissionDialog } from "@/features/reports/components/public-submission-dialog";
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
      <section className="relative isolate overflow-hidden bg-foreground">
        <Image
          src={heroImage}
          alt={t.landing.heroImageAlt}
          fill
          className="object-cover object-center"
          sizes="100vw"
          preload
        />
        <div
          aria-hidden
          className="absolute inset-0 bg-linear-to-t from-black/90 via-black/55 to-black/25"
        />

        <div className="relative mx-auto flex min-h-[30rem] max-w-6xl flex-col justify-end px-4 pt-16 pb-6 text-white sm:min-h-[36rem] sm:pb-10">
          <p className="text-sm font-semibold text-highlight">{t.landing.eyebrow}</p>
          <h1 className="mt-3 max-w-3xl text-4xl leading-[1.05] font-bold tracking-tight text-balance sm:text-5xl lg:text-6xl">
            {t.landing.title}
          </h1>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-white/85 sm:text-lg">
            {t.landing.subtitle}
          </p>
          <div className="mt-7">
            <Link
              href={"/map" as Route}
              className={buttonVariants({
                size: "lg",
                className:
                  "h-11 gap-2 bg-highlight px-5 text-base text-highlight-foreground hover:bg-highlight/90",
              })}
            >
              <MapIcon aria-hidden />
              {t.landing.browseMap}
            </Link>
          </div>
          <div className="mt-10 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-t border-white/25 pt-4 text-xs text-white/75">
            <p className="font-medium tabular-nums">{t.landing.placeCount(places.length)}</p>
            <p className="tabular-nums">20.447°N, 99.882°E</p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-12 sm:py-16" aria-labelledby="places-heading">
        <Suspense fallback={<div className="h-64 animate-pulse rounded-2xl bg-muted" />}>
          <PlaceDirectory places={places} categories={categories} />
        </Suspense>
      </section>

      <section className="border-y bg-accent text-accent-foreground">
        <Reveal className="mx-auto grid max-w-6xl gap-6 px-4 py-12 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center sm:gap-10 sm:py-14">
          <div>
            <h2 className="max-w-xl text-2xl font-bold tracking-tight text-balance sm:text-3xl">
              {t.submission.ctaTitle}
            </h2>
            <p className="mt-3 max-w-xl text-base leading-relaxed text-accent-foreground/80">
              {t.submission.ctaBody}
            </p>
          </div>
          <PublicSubmissionDialog />
        </Reveal>
      </section>

      <PublicFooter />
    </>
  );
}
