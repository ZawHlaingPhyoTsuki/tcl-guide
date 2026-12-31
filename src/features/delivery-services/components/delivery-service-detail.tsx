import { Clock, ExternalLink, MapPin, Phone, Send, Truck, Wallet } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { displayName } from "@/i18n/display-name";
import { formatOperatingHours } from "../delivery-services-schema";
import type { DeliveryService } from "../types/delivery-service";

function pickServices(my: string[], en: string[], locale: "my" | "en") {
  const primary = locale === "my" ? my : en;
  const secondary = locale === "my" ? en : my;
  return primary.length > 0 ? primary : secondary;
}

function InfoRow({
  icon: Icon,
  label,
  children,
}: {
  icon: typeof Phone;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-start gap-3">
      <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-secondary text-primary">
        <Icon className="size-4" aria-hidden />
      </span>
      <div className="min-w-0 pt-0.5">
        <dt className="text-xs text-muted-foreground">{label}</dt>
        <dd className="leading-relaxed wrap-break-word whitespace-pre-line">{children}</dd>
      </div>
    </div>
  );
}

const linkClass = "underline-offset-4 hover:underline";
const externalLinkClass =
  "inline-flex max-w-full items-start gap-1 underline underline-offset-4 hover:text-muted-foreground";

export function DeliveryServiceDetail({
  service,
  locale,
  labels,
}: {
  service: DeliveryService;
  locale: "my" | "en";
  labels: {
    services: string;
    hours: string;
    phone: string;
    address: string;
    coverage: string;
    payment: string;
    telegram: string;
    telegramChannel: string;
    facebook: string;
    tiktok: string;
    googleMaps: string;
    call: string;
    openTelegram: string;
    openChannel: string;
  };
}) {
  const hours = formatOperatingHours(service.operatingHours);
  const description = displayName(service.descriptionMy, service.descriptionEn, locale);
  const services = pickServices(service.servicesMy, service.servicesEn, locale);
  const paymentInfo = displayName(service.paymentInfoMy, service.paymentInfoEn, locale);
  const hasInfo =
    hours ||
    (service.phoneNumbers && service.phoneNumbers.length > 0) ||
    service.address ||
    service.coverage ||
    paymentInfo ||
    service.telegramUrl ||
    service.telegramChannelUrl ||
    service.facebookUrl ||
    service.tiktokUrl ||
    service.googleMapsUrl;

  return (
    <article className="grid grid-cols-1 gap-x-8 gap-y-8 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start">
      <div className="min-w-0">
        <div className="overflow-hidden rounded-2xl border bg-muted">
          {service.imageUrl ? (
            // oxlint-disable-next-line nextjs/no-img-element -- external/storage URL
            <img
              src={service.imageUrl}
              alt={service.name}
              className="aspect-[4/3] w-full object-cover sm:aspect-video"
            />
          ) : (
            <div className="grid aspect-[4/3] place-items-center text-muted-foreground sm:aspect-video">
              <Truck className="size-10" aria-hidden />
              <span className="sr-only">{service.name}</span>
            </div>
          )}
        </div>

        <header className="mt-6 min-w-0">
          <div className="flex flex-wrap gap-2">
            <Badge>Delivery service</Badge>
            {service.coverage ? <Badge variant="secondary">{service.coverage}</Badge> : null}
          </div>
          <h1 className="mt-4 text-3xl leading-tight font-bold tracking-tight text-balance sm:text-5xl">
            {service.name}
          </h1>
          {description ? (
            <p className="mt-4 max-w-prose text-base leading-7 whitespace-pre-line text-muted-foreground">
              {description}
            </p>
          ) : null}
        </header>

        {services.length > 0 ? (
          <section className="mt-8">
            <h2 className="text-xl font-bold tracking-tight">{labels.services}</h2>
            <ul className="mt-4 flex flex-wrap gap-2">
              {services.map((item) => (
                <li key={item}>
                  <Badge variant="outline" className="px-3 py-1 text-sm font-medium">
                    {item}
                  </Badge>
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </div>

      <aside className="min-w-0 lg:sticky lg:top-20">
        <Card className="rounded-2xl border border-border shadow-sm ring-0">
          <CardContent className="grid gap-4 p-5">
            <div className="flex flex-col gap-2">
              {service.phoneNumbers?.[0] ? (
                <a
                  href={`tel:${service.phoneNumbers[0].replace(/[^\d+]/g, "")}`}
                  className={buttonVariants({ size: "lg", className: "h-11 text-base" })}
                >
                  <Phone aria-hidden />
                  {labels.call}
                </a>
              ) : null}
              {service.telegramUrl ? (
                <a
                  href={service.telegramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={buttonVariants({
                    variant: service.phoneNumbers?.[0] ? "outline" : "default",
                    size: "lg",
                    className: "h-11 text-base",
                  })}
                >
                  <Send aria-hidden />
                  {labels.openTelegram}
                </a>
              ) : null}
            </div>

            {hasInfo ? (
              <dl className="grid gap-4">
                {hours ? (
                  <InfoRow icon={Clock} label={labels.hours}>
                    {hours}
                  </InfoRow>
                ) : null}
                {service.phoneNumbers?.map((phone) => (
                  <InfoRow key={phone} icon={Phone} label={labels.phone}>
                    <a href={`tel:${phone.replace(/[^\d+]/g, "")}`} className={linkClass}>
                      {phone}
                    </a>
                  </InfoRow>
                ))}
                {service.address ? (
                  <InfoRow icon={MapPin} label={labels.address}>
                    {service.address}
                  </InfoRow>
                ) : null}
                {service.coverage ? (
                  <InfoRow icon={Truck} label={labels.coverage}>
                    {service.coverage}
                  </InfoRow>
                ) : null}
                {paymentInfo ? (
                  <InfoRow icon={Wallet} label={labels.payment}>
                    {paymentInfo}
                  </InfoRow>
                ) : null}
                {service.telegramUrl ? (
                  <InfoRow icon={Send} label={labels.telegram}>
                    <a
                      href={service.telegramUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={externalLinkClass}
                    >
                      <span className="break-all">{service.telegramUrl}</span>
                      <ExternalLink className="mt-1 size-3.5 shrink-0" aria-hidden />
                    </a>
                  </InfoRow>
                ) : null}
                {service.telegramChannelUrl ? (
                  <InfoRow icon={ExternalLink} label={labels.telegramChannel}>
                    <a
                      href={service.telegramChannelUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={externalLinkClass}
                    >
                      <span className="break-all">{service.telegramChannelUrl}</span>
                      <ExternalLink className="mt-1 size-3.5 shrink-0" aria-hidden />
                    </a>
                  </InfoRow>
                ) : null}
                {service.facebookUrl ? (
                  <InfoRow icon={ExternalLink} label={labels.facebook}>
                    <a
                      href={service.facebookUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={externalLinkClass}
                    >
                      <span className="break-all">{service.facebookUrl}</span>
                      <ExternalLink className="mt-1 size-3.5 shrink-0" aria-hidden />
                    </a>
                  </InfoRow>
                ) : null}
                {service.tiktokUrl ? (
                  <InfoRow icon={ExternalLink} label={labels.tiktok}>
                    <a
                      href={service.tiktokUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={externalLinkClass}
                    >
                      <span className="break-all">{service.tiktokUrl}</span>
                      <ExternalLink className="mt-1 size-3.5 shrink-0" aria-hidden />
                    </a>
                  </InfoRow>
                ) : null}
                {service.googleMapsUrl ? (
                  <InfoRow icon={MapPin} label={labels.googleMaps}>
                    <a
                      href={service.googleMapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={externalLinkClass}
                    >
                      <span className="break-all">{service.googleMapsUrl}</span>
                      <ExternalLink className="mt-1 size-3.5 shrink-0" aria-hidden />
                    </a>
                  </InfoRow>
                ) : null}
              </dl>
            ) : null}
          </CardContent>
        </Card>
      </aside>
    </article>
  );
}
