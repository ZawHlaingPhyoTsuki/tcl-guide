import type { Metadata } from "next";
import type { Route } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";
import { PublicFooter } from "@/components/public-footer";
import { DeliveryServiceDetail } from "@/features/delivery-services/components/delivery-service-detail";
import { getDeliveryServiceBySlug } from "@/features/delivery-services/delivery-services-queries";
import { getDictionary } from "@/i18n/get-dictionary";
import { getLocale } from "@/i18n/get-locale";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: PageProps<"/delivery-services/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const service = await getDeliveryServiceBySlug(slug);
  return {
    title: `${service.name} · TCL Guide`,
    description: service.descriptionEn ?? service.descriptionMy ?? undefined,
    openGraph: service.imageUrl ? { images: [service.imageUrl] } : undefined,
  };
}

export default async function DeliveryServicePage({
  params,
}: PageProps<"/delivery-services/[slug]">) {
  const { slug } = await params;
  const [service, t, locale] = await Promise.all([
    getDeliveryServiceBySlug(slug),
    getDictionary(),
    getLocale(),
  ]);

  return (
    <>
      <div className="mx-auto max-w-6xl px-4 pt-4 pb-14 sm:pt-6">
        <Link
          href={"/delivery-services" as Route}
          className={buttonVariants({ variant: "outline", size: "sm", className: "h-9" })}
        >
          <ArrowLeft aria-hidden />
          {t.deliveryServices.backToList}
        </Link>
        <div className="mt-4">
          <DeliveryServiceDetail
            service={service}
            locale={locale}
            labels={{
              services: t.deliveryServices.services,
              hours: t.deliveryServices.hours,
              phone: t.deliveryServices.phone,
              address: t.deliveryServices.address,
              coverage: t.deliveryServices.coverage,
              payment: t.deliveryServices.payment,
              telegram: t.deliveryServices.telegram,
              telegramChannel: t.deliveryServices.telegramChannel,
              facebook: t.deliveryServices.facebook,
              tiktok: t.deliveryServices.tiktok,
              googleMaps: t.deliveryServices.googleMaps,
              call: t.deliveryServices.call,
              openTelegram: t.deliveryServices.openTelegram,
              openChannel: t.deliveryServices.openChannel,
            }}
          />
        </div>
      </div>
      <PublicFooter />
    </>
  );
}
