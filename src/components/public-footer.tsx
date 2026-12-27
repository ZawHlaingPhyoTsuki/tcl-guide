import type { Route } from "next";
import Link from "next/link";
import { MapPin } from "lucide-react";

import { PublicBrandLink } from "@/components/public-brand-link";
import { getDictionary } from "@/i18n/get-dictionary";

const linkClass =
  "inline-flex items-center rounded-md py-1.5 text-sm text-secondary-foreground/75 underline-offset-4 hover:text-secondary-foreground hover:underline focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none";

const groupTitleClass =
  "mb-2 text-xs font-bold tracking-[0.14em] text-secondary-foreground uppercase dark:text-highlight";

export async function PublicFooter() {
  const t = await getDictionary();

  return (
    <footer className="border-t bg-secondary text-secondary-foreground">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:grid-cols-2 sm:py-14 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)_minmax(0,1fr)]">
        <div className="max-w-sm space-y-4">
          <PublicBrandLink label={t.brand} />
          <p className="text-sm leading-relaxed text-secondary-foreground/75">
            {t.landing.metaDescription}
          </p>
          <p className="inline-flex items-center gap-1.5 text-xs font-medium text-secondary-foreground/75">
            <MapPin className="size-3.5 shrink-0" aria-hidden />
            {t.landing.eyebrow}
          </p>
        </div>

        <nav className="flex flex-col items-start gap-1 text-sm" aria-label={t.footer.explore}>
          <p className={groupTitleClass}>{t.footer.explore}</p>
          <Link href="/" className={linkClass}>
            {t.nav.places}
          </Link>
          <Link href="/map" className={linkClass}>
            {t.nav.map}
          </Link>
          <Link href={"/delivery-services" as Route} className={linkClass}>
            {t.nav.deliveryServices}
          </Link>
          <Link href={"/connect" as Route} className={linkClass}>
            {t.nav.connect}
          </Link>
        </nav>

        <nav className="flex flex-col items-start gap-1 text-sm" aria-label={t.footer.info}>
          <p className={groupTitleClass}>{t.footer.info}</p>
          <Link href="/about" className={linkClass}>
            {t.nav.about}
          </Link>
          <Link href="/contact" className={linkClass}>
            {t.nav.contact}
          </Link>
        </nav>
      </div>

      <div className="border-t border-secondary-foreground/15">
        <div className="mx-auto flex max-w-6xl flex-col gap-1 px-4 py-4 text-xs text-secondary-foreground/75 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} {t.brand}
          </p>
          <p className="tabular-nums">20.447°N, 99.882°E</p>
        </div>
      </div>
    </footer>
  );
}
