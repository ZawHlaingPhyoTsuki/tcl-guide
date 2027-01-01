"use client";

import Link from "next/link";
import { useMemo, useState, useTransition } from "react";
import { CheckIcon, ExternalLinkIcon, XIcon } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
  const [statusFilter, setStatusFilter] = useState("all");
  const [kindFilter, setKindFilter] = useState("all");

  const statusOptions = [
    { value: "all", label: t.adminReports.allStatuses },
    { value: "pending", label: t.adminReports.pending },
    { value: "resolved", label: t.adminReports.resolved },
    { value: "dismissed", label: t.adminReports.dismissed },
  ];
  const kindOptions = [
    { value: "all", label: t.adminReports.allKinds },
    { value: "place_issue", label: t.adminReports.kinds.place_issue },
    { value: "new_place", label: t.adminReports.kinds.new_place },
    { value: "new_delivery_service", label: t.adminReports.kinds.new_delivery_service },
    { value: "other", label: t.adminReports.kinds.other },
  ];

  const filtered = useMemo(
    () =>
      reports.filter(
        (report) =>
          (statusFilter === "all" || report.status === statusFilter) &&
          (kindFilter === "all" || report.kind === kindFilter),
      ),
    [reports, statusFilter, kindFilter],
  );

  return (
    <div className="grid gap-3">
      <div className="grid gap-3 sm:grid-cols-2">
        <Select
          items={statusOptions}
          value={statusFilter}
          onValueChange={(value) => setStatusFilter(value ?? "all")}
        >
          <SelectTrigger className="w-full" aria-label={t.adminReports.status}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent alignItemWithTrigger={false}>
            {statusOptions.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select
          items={kindOptions}
          value={kindFilter}
          onValueChange={(value) => setKindFilter(value ?? "all")}
        >
          <SelectTrigger className="w-full" aria-label={t.adminReports.allKinds}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent alignItemWithTrigger={false}>
            {kindOptions.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {reports.length === 0 ? (
        <p className="text-sm text-muted-foreground">{t.adminReports.empty}</p>
      ) : filtered.length === 0 ? (
        <p className="text-sm text-muted-foreground">{t.adminReports.noMatch}</p>
      ) : (
        filtered.map((report) => {
          const name =
            report.kind === "place_issue"
              ? displayName(report.placeNameMy, report.placeNameEn, locale)
              : report.placeName || t.adminReports.publicSubmission;
          const kindLabel =
            t.adminReports.kinds[report.kind as keyof typeof t.adminReports.kinds] ?? report.kind;
          const reasonLabel = report.reason
            ? (t.report.reasons[report.reason as keyof typeof t.report.reasons] ?? report.reason)
            : null;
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
                    <span className="text-xs text-muted-foreground">{kindLabel}</span>
                    {reasonLabel ? (
                      <span className="text-xs text-muted-foreground">{reasonLabel}</span>
                    ) : null}
                  </div>
                  <p className="text-sm whitespace-pre-line">{report.details}</p>
                  {report.contact ? (
                    <p className="text-xs text-muted-foreground">
                      {t.adminReports.contact}:{" "}
                      <span className="whitespace-pre-line">{report.contact}</span>
                    </p>
                  ) : null}
                  <p className="text-xs text-muted-foreground">
                    {new Date(report.createdAt).toLocaleString()}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {report.placeId ? (
                    <Button
                      variant="outline"
                      size="sm"
                      nativeButton={false}
                      render={<Link href={`/places/${report.placeId}`} target="_blank" />}
                    >
                      <ExternalLinkIcon className="size-3.5" aria-hidden />
                      {t.adminReports.viewPlace}
                    </Button>
                  ) : null}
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
