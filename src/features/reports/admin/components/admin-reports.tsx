"use client";

import Link from "next/link";
import { useTransition } from "react";
import { CheckIcon, ExternalLinkIcon, XIcon } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useDictionary, useLocale } from "@/i18n/dictionary-provider";
import { displayName } from "@/i18n/display-name";

import { dismissPlaceReport, resolvePlaceReport } from "../../reports-actions";
import type { PlaceReportRow } from "../../reports-queries";

function statusVariant(status: string): "default" | "secondary" | "outline" {
  if (status === "resolved") return "secondary";
  if (status === "dismissed") return "outline";
  return "default";
}

export function AdminReports({ reports }: { reports: PlaceReportRow[] }) {
  const t = useDictionary();
  const locale = useLocale();
  const [isPending, startTransition] = useTransition();

  return (
    <div className="grid gap-3">
      {reports.length === 0 ? (
        <p className="text-sm text-muted-foreground">{t.adminReports.empty}</p>
      ) : (
        reports.map((report) => {
          const name = displayName(report.placeNameMy, report.placeNameEn, locale);
          const reasonLabel =
            t.report.reasons[report.reason as keyof typeof t.report.reasons] ?? report.reason;
          const statusLabel =
            report.status === "resolved"
              ? t.adminReports.resolved
              : report.status === "dismissed"
                ? t.adminReports.dismissed
                : t.adminReports.pending;
          return (
            <div key={report.id} className="rounded-xl border p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="grid gap-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-medium">{name}</p>
                    <Badge variant={statusVariant(report.status)}>{statusLabel}</Badge>
                    <span className="text-xs text-muted-foreground">{reasonLabel}</span>
                  </div>
                  <p className="text-sm whitespace-pre-line">{report.details}</p>
                  {report.contact ? (
                    <p className="text-xs text-muted-foreground">
                      {t.adminReports.contact}: {report.contact}
                    </p>
                  ) : null}
                  <p className="text-xs text-muted-foreground">
                    {new Date(report.createdAt).toLocaleString()}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    nativeButton={false}
                    render={<Link href={`/places/${report.placeId}`} target="_blank" />}
                  >
                    <ExternalLinkIcon className="size-3.5" aria-hidden />
                    {t.adminReports.viewPlace}
                  </Button>
                  {report.status === "pending" ? (
                    <>
                      <Button
                        variant="secondary"
                        size="sm"
                        disabled={isPending}
                        onClick={() =>
                          startTransition(async () => {
                            await resolvePlaceReport(report.id);
                          })
                        }
                      >
                        <CheckIcon className="size-3.5" aria-hidden />
                        {t.adminReports.resolve}
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        disabled={isPending}
                        onClick={() =>
                          startTransition(async () => {
                            await dismissPlaceReport(report.id);
                          })
                        }
                      >
                        <XIcon className="size-3.5" aria-hidden />
                        {t.adminReports.dismiss}
                      </Button>
                    </>
                  ) : null}
                </div>
              </div>
            </div>
          );
        })
      )}
    </div>
  );
}

export function AdminReportsSkeleton() {
  const t = useDictionary();
  return (
    <div className="grid gap-3" aria-busy="true" aria-label={t.adminReports.loading}>
      {[0, 1, 2].map((item) => (
        <Skeleton key={item} className="h-24 w-full rounded-xl" />
      ))}
    </div>
  );
}
