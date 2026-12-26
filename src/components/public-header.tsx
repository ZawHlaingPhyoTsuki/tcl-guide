import type { Route } from "next";
import Link from "next/link";
import { Map as MapIcon } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";
import { PublicBrandLink } from "@/components/public-brand-link";
import { ThemeToggle } from "@/components/theme-toggle";
import { getDictionary } from "@/i18n/get-dictionary";
import { getLocale } from "@/i18n/get-locale";
import { LocaleToggle } from "@/i18n/locale-toggle";
import { MobilePublicMenu } from "./mobile-public-menu";

const navLinkClass =
  "rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground";

export async function PublicHeader() {
  const [t, locale] = await Promise.all([getDictionary(), getLocale()]);
  return (
    <header className="sticky top-0 z-40 border-b bg-background">
      <nav className="mx-auto flex h-16 max-w-6xl items-center gap-2 px-4" aria-label={t.nav.main}>
        <PublicBrandLink label={t.brand} />

        <div className="ml-4 hidden items-center gap-1 sm:flex">
          <Link href="/" className={navLinkClass}>
            {t.nav.places}
          </Link>
          <Link href={"/delivery-services" as Route} className={navLinkClass}>
            {t.nav.deliveryServices}
          </Link>
          <Link href={"/connect" as Route} className={navLinkClass}>
            {t.nav.connect}
          </Link>
          <Link href="/about" className={navLinkClass}>
            {t.nav.about}
          </Link>
          <Link href="/contact" className={navLinkClass}>
            {t.nav.contact}
          </Link>
        </div>

        <div className="ml-auto flex shrink-0 items-center gap-1">
          <ThemeToggle />
          <LocaleToggle locale={locale} />
          <Link
            href="/map"
            aria-label={t.nav.map}
            className={buttonVariants({ size: "sm", className: "ml-1 h-9 px-3" })}
          >
            <MapIcon aria-hidden />
            <span className="hidden sm:inline">{t.nav.map}</span>
          </Link>
          <MobilePublicMenu />
        </div>
      </nav>
    </header>
  );
}
