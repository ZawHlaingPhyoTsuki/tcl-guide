import type { Route } from "next";
import Link from "next/link";

import { PublicBrandLink } from "@/components/public-brand-link";
import { getDictionary } from "@/i18n/get-dictionary";

const linkClass =
  "text-muted-foreground underline-offset-4 transition-colors hover:text-foreground hover:underline";

export async function PublicFooter() {
  const t = await getDictionary();
  return (
    <footer className="border-t bg-card">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:grid-cols-[1fr_auto] sm:items-start">
        <div className="max-w-sm space-y-4">
          <PublicBrandLink label={t.brand} />
          <p className="text-sm leading-relaxed text-muted-foreground">
            {t.landing.metaDescription}
          </p>
        </div>

        <nav
          className="flex flex-wrap gap-x-5 gap-y-2 text-sm sm:flex-col sm:items-end"
          aria-label={t.nav.footer}
        >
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
          <Link href="/about" className={linkClass}>
            {t.nav.about}
          </Link>
          <Link href="/contact" className={linkClass}>
            {t.nav.contact}
          </Link>
        </nav>
      </div>
      <div className="border-t">
        <div className="mx-auto flex max-w-6xl flex-col gap-1 px-4 py-4 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} {t.brand}
          </p>
          <p className="flex flex-wrap gap-x-3 tabular-nums">
            <span>Tachileik, Myanmar</span>
            <span>20.447°N, 99.882°E</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
