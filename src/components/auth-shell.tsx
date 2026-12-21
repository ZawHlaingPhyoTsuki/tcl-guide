"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { MapPin } from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useDictionary } from "@/i18n/dictionary-provider";

export function AuthShell({
  title,
  children,
  footer,
}: {
  title: string;
  children: ReactNode;
  footer: ReactNode;
}) {
  const t = useDictionary();
  return (
    <div className="grid min-h-svh place-items-center px-4 py-12">
      <div className="w-full max-w-sm">
        <Link
          href="/"
          className="mb-6 flex items-center justify-center gap-2 text-base font-semibold tracking-tight"
        >
          <span className="grid size-8 place-items-center rounded-lg bg-primary text-primary-foreground">
            <MapPin className="size-4" aria-hidden />
          </span>
          {t.brand}
        </Link>

        <Card>
          <CardHeader>
            <CardTitle className="text-center text-xl">{title}</CardTitle>
          </CardHeader>
          <CardContent>{children}</CardContent>
        </Card>

        <div className="mt-4 text-center">{footer}</div>
      </div>
    </div>
  );
}

export function FieldError({ errors }: { errors: Array<{ message?: string } | undefined> }) {
  return (
    <>
      {errors.map((error) =>
        error?.message ? (
          <p key={error.message} className="text-sm text-destructive">
            {error.message}
          </p>
        ) : null,
      )}
    </>
  );
}
