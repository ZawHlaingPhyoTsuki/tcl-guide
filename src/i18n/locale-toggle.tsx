"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";

import { cn } from "cn";

import { setLocale } from "./set-locale";
import { useDictionary } from "./dictionary-provider";
import type { Locale } from "./locale";

export function LocaleToggle({ locale, className }: { locale: Locale; className?: string }) {
  const router = useRouter();
  const t = useDictionary();
  const [pending, startTransition] = useTransition();

  return (
    <fieldset
      className={cn(
        "m-0 inline-flex h-9 items-center rounded-xl bg-muted p-0.5 text-xs",
        className,
      )}
    >
      <legend className="sr-only">{t.localeToggle.label}</legend>
      {(
        [
          { value: "my", label: t.localeToggle.myanmar },
          { value: "en", label: t.localeToggle.english },
        ] as const
      ).map((option) => (
        <button
          key={option.value}
          type="button"
          disabled={pending}
          aria-pressed={locale === option.value}
          onClick={() =>
            startTransition(async () => {
              await setLocale(option.value);
              router.refresh();
            })
          }
          className={cn(
            "h-8 cursor-pointer rounded-lg px-2.5 font-medium transition-colors disabled:opacity-50",
            locale === option.value
              ? "bg-background text-foreground shadow-sm"
              : "text-muted-foreground hover:text-foreground",
          )}
        >
          {option.label}
        </button>
      ))}
    </fieldset>
  );
}
