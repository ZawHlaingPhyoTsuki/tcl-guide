import Link from "next/link";
import { MapPin } from "lucide-react";

import { getDictionary } from "@/i18n/get-dictionary";

const linkClass = "text-muted-foreground transition-colors hover:text-foreground";

export async function PublicFooter() {
  const t = await getDictionary();
  return (
    <footer className="border-t bg-muted/20">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:grid-cols-[1fr_auto] sm:items-start">
        <div className="max-w-sm space-y-3">
          <Link href="/" className="inline-flex items-center gap-2 text-sm font-semibold">
            <span className="grid size-7 place-items-center rounded-lg bg-primary text-primary-foreground">
              <MapPin className="size-3.5" aria-hidden />
            </span>
            {t.brand}
          </Link>
          <p className="text-sm leading-relaxed text-muted-foreground">
            {t.landing.metaDescription}
          </p>
        </div>

        <nav className="flex flex-col gap-2 text-sm sm:items-end" aria-label={t.nav.footer}>
          <Link href="/map" className={linkClass}>
            {t.nav.map}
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
        <p className="mx-auto max-w-6xl px-4 py-4 text-xs text-muted-foreground">
          © {new Date().getFullYear()} {t.brand}
        </p>
      </div>
    </footer>
  );
}
