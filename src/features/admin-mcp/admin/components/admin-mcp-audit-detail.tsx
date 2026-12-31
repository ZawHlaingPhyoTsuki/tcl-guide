"use client";

import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useDictionary, useLocale } from "@/i18n/dictionary-provider";
import { displayName } from "@/i18n/display-name";

import type { McpAuditDetail } from "../../audit-queries";

function JsonBlock({ value }: { value: unknown }) {
  if (value === null || value === undefined) {
    return null;
  }
  return (
    <pre className="overflow-x-auto rounded-lg border bg-muted/30 p-3 text-xs leading-relaxed">
      {JSON.stringify(value, null, 2)}
    </pre>
  );
}

export function AdminMcpAuditDetail({ entry }: { entry: McpAuditDetail }) {
  const t = useDictionary();
  const locale = useLocale();
  const placeName = entry.placeId
    ? displayName(entry.placeNameMy, entry.placeNameEn, locale) || t.adminMcpAudit.unknownPlace
    : null;
  const deliveryServiceName =
    entry.deliveryServiceId && !entry.placeId
      ? entry.deliveryServiceName || t.adminMcpAudit.unknownDeliveryService
      : null;
  const actor = entry.userName || entry.userEmail || t.adminMcpAudit.unknownActor;
  const tool = (t.adminMcpAudit.tools as Record<string, string>)[entry.tool] ?? entry.tool;

  return (
    <div className="grid gap-5">
      <div className="flex flex-wrap items-center gap-3">
        <Button
          variant="outline"
          size="sm"
          nativeButton={false}
          render={<Link href="/dashboard/mcp-audit" />}
        >
          {t.adminMcpAudit.back}
        </Button>
      </div>

      <div className="rounded-xl border p-4">
        <dl className="grid gap-3 text-sm sm:grid-cols-2">
          <div className="grid gap-1">
            <dt className="text-muted-foreground">{t.adminMcpAudit.tool}</dt>
            <dd>
              <Badge variant="secondary">{tool}</Badge>
            </dd>
          </div>
          <div className="grid gap-1">
            <dt className="text-muted-foreground">{t.adminMcpAudit.date}</dt>
            <dd>{new Date(entry.createdAt).toLocaleString()}</dd>
          </div>
          <div className="grid gap-1">
            <dt className="text-muted-foreground">{t.adminMcpAudit.target}</dt>
            <dd>
              {entry.placeId ? (
                <Link href={`/places/${entry.placeId}`} className="underline underline-offset-4">
                  {placeName}
                </Link>
              ) : entry.deliveryServiceId ? (
                <Link
                  href={
                    entry.deliveryServiceSlug
                      ? `/delivery-services/${entry.deliveryServiceSlug}`
                      : "/dashboard/delivery-services"
                  }
                  className="underline underline-offset-4"
                >
                  {deliveryServiceName}
                </Link>
              ) : (
                t.adminMcpAudit.noValue
              )}
            </dd>
          </div>
          <div className="grid gap-1">
            <dt className="text-muted-foreground">{t.adminMcpAudit.actor}</dt>
            <dd>{actor}</dd>
          </div>
          <div className="grid gap-1 sm:col-span-2">
            <dt className="text-muted-foreground">{t.adminMcpAudit.client}</dt>
            <dd className="break-all">{entry.oauthClientId ?? t.adminMcpAudit.noValue}</dd>
          </div>
        </dl>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <section className="grid gap-2">
          <h3 className="text-sm font-medium">{t.adminMcpAudit.before}</h3>
          {entry.before === null || entry.before === undefined ? (
            <p className="text-sm text-muted-foreground">{t.adminMcpAudit.noValue}</p>
          ) : (
            <JsonBlock value={entry.before} />
          )}
        </section>
        <section className="grid gap-2">
          <h3 className="text-sm font-medium">{t.adminMcpAudit.after}</h3>
          {entry.after === null || entry.after === undefined ? (
            <p className="text-sm text-muted-foreground">{t.adminMcpAudit.noValue}</p>
          ) : (
            <JsonBlock value={entry.after} />
          )}
        </section>
      </div>
    </div>
  );
}
