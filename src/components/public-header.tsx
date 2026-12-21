import Link from "next/link";
import { Map as MapIcon } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";
import { PublicBrandLink } from "@/components/public-brand-link";
import { ThemeToggle } from "@/components/theme-toggle";
import { getDictionary } from "@/i18n/get-dictionary";
import { getLocale } from "@/i18n/get-locale";
import { LocaleToggle } from "@/i18n/locale-toggle";
import { MobilePublicMenu } from "./mobile-public-menu";

export async function PublicHeader() {
  const [t, locale] = await Promise.all([getDictionary(), getLocale()]);
  return (
    <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur">
      <nav className="mx-auto flex h-14 max-w-6xl items-center gap-2 px-4" aria-label={t.nav.main}>
        <PublicBrandLink label={t.brand} />

        <div className="hidden items-center gap-1 sm:flex">
          <Link
            href="/about"
            className={buttonVariants({
              variant: "ghost",
              size: "sm",
              className: "text-muted-foreground",
            })}
          >
            {t.nav.about}
          </Link>
          <Link
            href="/contact"
            className={buttonVariants({
              variant: "ghost",
              size: "sm",
              className: "text-muted-foreground",
            })}
          >
            {t.nav.contact}
          </Link>
        </div>

        <div className="ml-auto flex shrink-0 items-center gap-1">
          <ThemeToggle />
          <LocaleToggle locale={locale} />
          <Link href="/map" className={buttonVariants({ size: "sm", className: "ml-1" })}>
            <MapIcon aria-hidden />
            {t.nav.map}
          </Link>
          <MobilePublicMenu />
        </div>
      </nav>
    </header>
  );
}
