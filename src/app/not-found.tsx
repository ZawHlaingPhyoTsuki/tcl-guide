import Link from "next/link";
import { MapPin } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";
import { getDictionary } from "@/i18n/get-dictionary";

export default async function NotFound() {
  const t = await getDictionary();
  return (
    <main className="grid min-h-svh place-items-center px-4">
      <div className="grid max-w-md justify-items-center gap-3 text-center">
        <Link href="/" className="font-heading text-2xl font-semibold tracking-tight">
          {t.brand}
        </Link>
        <p className="text-6xl font-semibold text-primary">404</p>
        <h1 className="text-2xl font-semibold tracking-tight">{t.errors.notFoundTitle}</h1>
        <p className="text-sm leading-relaxed text-muted-foreground">{t.errors.notFoundBody}</p>
        <Link href="/" className={buttonVariants({ className: "mt-2 rounded-full" })}>
          <MapPin className="size-4" aria-hidden />
          {t.errors.backHome}
        </Link>
      </div>
    </main>
  );
}
