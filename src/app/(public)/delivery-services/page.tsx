import type { Metadata } from "next";
import { Suspense } from "react";

import { PageHeader } from "@/components/page-header";
import { PublicFooter } from "@/components/public-footer";
import { DeliveryServicesDirectory } from "@/features/delivery-services/components/delivery-services-directory";
import { getDeliveryServices } from "@/features/delivery-services/delivery-services-queries";
import { getDictionary } from "@/i18n/get-dictionary";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getDictionary();
  return { title: t.deliveryServices.metaTitle, description: t.deliveryServices.metaDescription };
}

export default async function DeliveryServicesPage() {
  const [services, t] = await Promise.all([getDeliveryServices(), getDictionary()]);

  return (
    <>
      <PageHeader title={t.deliveryServices.title}>{t.deliveryServices.subtitle}</PageHeader>

      <section className="mx-auto max-w-6xl px-4 py-12 sm:py-16">
        <Suspense fallback={<div className="h-64 animate-pulse rounded-2xl bg-muted" />}>
          <DeliveryServicesDirectory services={services} />
        </Suspense>
      </section>

      <PublicFooter />
    </>
  );
}
