import type { Metadata } from "next";
import type { Route } from "next";
import Link from "next/link";
import { MapPin } from "lucide-react";

import { PageHeader } from "@/components/page-header";
import { PublicFooter } from "@/components/public-footer";
import { buttonVariants } from "@/components/ui/button";
import { getDictionary } from "@/i18n/get-dictionary";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getDictionary();
  return { title: t.about.metaTitle, description: t.about.metaDescription };
}

export default async function AboutPage() {
  const t = await getDictionary();

  return (
    <>
      <PageHeader title={t.about.title} />

      <div className="mx-auto max-w-6xl px-4 py-12 sm:py-16">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-16">
          <div className="max-w-2xl space-y-6">
            <p className="text-xl leading-relaxed sm:text-2xl">{t.about.p1}</p>
            <p className="text-base leading-relaxed text-muted-foreground">{t.about.p2}</p>
          </div>

          <aside className="h-fit rounded-2xl border bg-card p-5">
            <p className="text-sm font-semibold">{t.landing.directoryTitle}</p>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              {t.landing.metaDescription}
            </p>
            <Link
              href={"/map" as Route}
              className={buttonVariants({ variant: "outline", className: "mt-4 h-9" })}
            >
              <MapPin aria-hidden />
              {t.landing.browseMap}
            </Link>
          </aside>
        </div>

        <div className="mt-12 flex flex-col gap-4 border-t pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="max-w-xl text-sm leading-relaxed text-muted-foreground">{t.about.ctaPre}</p>
          <Link
            href={"/contact" as Route}
            className={buttonVariants({ className: "h-9 sm:w-auto" })}
          >
            {t.about.ctaLink}
          </Link>
        </div>
      </div>

      <PublicFooter />
    </>
  );
}
