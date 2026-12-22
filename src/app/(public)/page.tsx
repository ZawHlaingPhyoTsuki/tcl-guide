import type { Metadata } from "next";
import type { Route } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { Map as MapIcon } from "lucide-react";

import { PublicFooter } from "@/components/public-footer";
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
      <section className="border-b bg-muted/30">
        <div className="mx-auto max-w-6xl px-4 py-10 sm:py-14">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl">
              <p className="text-sm font-medium text-muted-foreground">{t.landing.eyebrow}</p>
              <h1 className="mt-3 text-3xl font-semibold tracking-tight text-balance sm:text-4xl lg:text-5xl">
                {t.landing.title}
              </h1>
              <p className="mt-4 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
                {t.landing.subtitle}
              </p>
            </div>

            <Link href={"/map" as Route} className={buttonVariants({ size: "lg" })}>
              <MapIcon aria-hidden />
              {t.landing.browseMap}
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-10 sm:py-12" aria-labelledby="places-heading">
        <Suspense fallback={<div className="h-64 animate-pulse rounded-2xl bg-muted" />}>
          <PlaceDirectory places={places} categories={categories} />
        </Suspense>
      </section>

      <section className="border-t bg-muted/20">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-10 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-xl">
            <h2 className="text-xl font-semibold tracking-tight">{t.submission.ctaTitle}</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              {t.submission.ctaBody}
            </p>
          </div>
          <PublicSubmissionDialog />
        </div>
      </section>

      <PublicFooter />
    </>
  );
}
