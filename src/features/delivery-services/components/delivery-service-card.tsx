import type { Route } from "next";
import Link from "next/link";
import { Clock, Phone, Truck } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { useLocale } from "@/i18n/dictionary-provider";
import { displayName } from "@/i18n/display-name";
import { formatOperatingHours } from "../delivery-services-schema";
import type { DeliveryService } from "../types/delivery-service";

function pickServices(my: string[], en: string[], locale: "my" | "en") {
  const primary = locale === "my" ? my : en;
  const secondary = locale === "my" ? en : my;
  return primary.length > 0 ? primary : secondary;
}

export function DeliveryServiceCard({ service }: { service: DeliveryService }) {
  const locale = useLocale();
  const hours = formatOperatingHours(service.operatingHours);
  const description = displayName(service.descriptionMy, service.descriptionEn, locale);
  const services = pickServices(service.servicesMy, service.servicesEn, locale);

  return (
    <Link
      href={`/delivery-services/${service.slug}` as Route}
      className="group block rounded-2xl text-sm text-card-foreground focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
    >
      <Card
        size="sm"
        className="h-full gap-0 rounded-2xl border border-border bg-card py-0 ring-0 transition-[border-color,box-shadow] duration-200 group-hover:border-primary/40 group-hover:shadow-md motion-reduce:transition-none"
      >
        <div className="relative aspect-[4/3] w-full overflow-hidden bg-muted">
          {service.imageUrl ? (
            // oxlint-disable-next-line nextjs/no-img-element -- external/storage URL
            <img
              src={service.imageUrl}
              alt=""
              loading="lazy"
              className="size-full object-cover transition-transform duration-300 group-hover:scale-[1.02] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
            />
          ) : (
            <div className="grid size-full place-items-center text-muted-foreground">
              <Truck className="size-8" aria-hidden />
            </div>
          )}
        </div>
        <CardContent className="grid min-w-0 flex-1 content-start gap-2 p-4">
          <div className="grid gap-1">
            <h3 className="line-clamp-2 text-base leading-snug font-semibold">{service.name}</h3>
            {description ? (
              <p className="line-clamp-2 text-sm leading-relaxed text-muted-foreground">
                {description}
              </p>
            ) : null}
          </div>

          {services.length > 0 ? (
            <div className="flex flex-wrap gap-1.5">
              {services.slice(0, 4).map((item) => (
                <Badge key={item} variant="secondary" className="font-medium">
                  {item}
                </Badge>
              ))}
              {services.length > 4 ? (
                <Badge variant="outline" className="text-muted-foreground">
                  +{services.length - 4}
                </Badge>
              ) : null}
            </div>
          ) : null}

          <div className="mt-auto flex flex-wrap items-center gap-x-3 gap-y-1 pt-1 text-xs text-muted-foreground">
            {hours ? (
              <span className="inline-flex items-center gap-1">
                <Clock className="size-3.5 shrink-0" aria-hidden />
                <span className="truncate">{hours}</span>
              </span>
            ) : null}
            {service.phoneNumbers?.[0] ? (
              <span className="inline-flex items-center gap-1">
                <Phone className="size-3.5 shrink-0" aria-hidden />
                <span className="truncate">{service.phoneNumbers[0]}</span>
              </span>
            ) : null}
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
