"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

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

import type { McpAuditRow } from "../../audit-queries";

function toolLabel(tool: string, labels: Record<string, string>): string {
  return labels[tool] ?? tool;
}

export function AdminMcpAudit({ entries }: { entries: McpAuditRow[] }) {
  const t = useDictionary();
  const locale = useLocale();
  const [toolFilter, setToolFilter] = useState("all");

  const toolOptions = [
    { value: "all", label: t.adminMcpAudit.allTools },
    ...Object.entries(t.adminMcpAudit.tools).map(([value, label]) => ({ value, label })),
  ];

  const filtered = useMemo(
    () => (toolFilter === "all" ? entries : entries.filter((e) => e.tool === toolFilter)),
    [entries, toolFilter],
  );

  return (
    <div className="grid gap-3">
      <Select
        items={toolOptions}
        value={toolFilter}
        onValueChange={(value) => setToolFilter(value ?? "all")}
      >
        <SelectTrigger className="w-full sm:max-w-xs" aria-label={t.adminMcpAudit.tool}>
          <SelectValue />
        </SelectTrigger>
        <SelectContent alignItemWithTrigger={false}>
          {toolOptions.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {entries.length === 0 ? (
        <p className="text-sm text-muted-foreground">{t.adminMcpAudit.empty}</p>
      ) : filtered.length === 0 ? (
        <p className="text-sm text-muted-foreground">{t.adminMcpAudit.noMatch}</p>
      ) : (
        filtered.map((entry) => {
          const target = entry.placeId
            ? displayName(entry.placeNameMy, entry.placeNameEn, locale) ||
              t.adminMcpAudit.unknownPlace
            : entry.deliveryServiceId
              ? entry.deliveryServiceName || t.adminMcpAudit.unknownDeliveryService
              : t.adminMcpAudit.noValue;
          const actor = entry.userName || entry.userEmail || t.adminMcpAudit.unknownActor;
          return (
            <div key={entry.id} className="rounded-xl border p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="grid gap-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="secondary">
                      {toolLabel(entry.tool, t.adminMcpAudit.tools as Record<string, string>)}
                    </Badge>
                    <span className="text-sm font-medium">{target}</span>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {t.adminMcpAudit.actor}: {actor}
                    {entry.oauthClientId
                      ? ` · ${t.adminMcpAudit.client}: ${entry.oauthClientId}`
                      : ""}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {new Date(entry.createdAt).toLocaleString()}
                  </p>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  nativeButton={false}
                  render={<Link href={`/dashboard/mcp-audit/${entry.id}`} />}
                >
                  {t.adminMcpAudit.view}
                </Button>
              </div>
            </div>
          );
        })
      )}
    </div>
  );
}

export function AdminMcpAuditSkeleton() {
  const t = useDictionary();
  return (
    <div className="grid gap-3" aria-busy="true" aria-label={t.adminMcpAudit.loading}>
      {[0, 1, 2].map((item) => (
        <Skeleton key={item} className="h-20 w-full rounded-xl" />
      ))}
    </div>
  );
}
