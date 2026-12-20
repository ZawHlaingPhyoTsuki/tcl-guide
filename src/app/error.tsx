"use client";

import { useEffect } from "react";
import Link from "next/link";
import { MapPin } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useDictionary } from "@/i18n/dictionary-provider";

export default function Error({ error, retry }: { error: unknown; retry: () => void }) {
  const t = useDictionary();

  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="grid min-h-svh place-items-center px-4">
      <div className="grid max-w-md justify-items-center gap-3 text-center">
        <Link href="/" className="font-heading text-2xl font-semibold tracking-tight">
          {t.brand}
        </Link>
        <h1 className="text-2xl font-semibold tracking-tight">{t.errors.title}</h1>
        <p className="text-sm leading-relaxed text-muted-foreground">{t.errors.body}</p>
        <div className="mt-2 flex items-center gap-2">
          <Button onClick={retry} className="rounded-full">
            {t.errors.retry}
          </Button>
          <Link
            href="/"
            className="inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            <MapPin className="size-4" aria-hidden />
            {t.errors.backHome}
          </Link>
        </div>
      </div>
    </main>
  );
}
