import Link from "next/link";
import { Map as MapIcon } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";
import { PublicBrandLink } from "@/components/public-brand-link";
import { PublicNavLinks } from "@/components/public-nav-links";
import { ThemeToggle } from "@/components/theme-toggle";
import { getDictionary } from "@/i18n/get-dictionary";
import { getLocale } from "@/i18n/get-locale";
import { LocaleToggle } from "@/i18n/locale-toggle";
import { MobilePublicMenu } from "./mobile-public-menu";

export async function PublicHeader() {
  const [t, locale] = await Promise.all([getDictionary(), getLocale()]);
  return (
    <header className="sticky top-0 z-40 border-b bg-background">
      <nav className="mx-auto flex h-16 max-w-6xl items-center gap-2 px-4" aria-label={t.nav.main}>
        <PublicBrandLink label={t.brand} />

        <PublicNavLinks />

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
