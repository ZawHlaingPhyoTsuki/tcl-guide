import { Suspense } from "react";

import { AdminDeliveryServiceCreateButton } from "@/features/delivery-services/admin/components/admin-delivery-service-create-button";
import { AdminDeliveryServiceImportDialog } from "@/features/delivery-services/admin/components/admin-delivery-service-import-dialog";
import {
  AdminDeliveryServices,
  AdminDeliveryServicesSkeleton,
} from "@/features/delivery-services/admin/components/admin-delivery-services";
import { getAdminDeliveryServices } from "@/features/delivery-services/delivery-services-queries";
import { getDictionary } from "@/i18n/get-dictionary";

async function AdminDeliveryServicesContent() {
  const services = await getAdminDeliveryServices();
  return <AdminDeliveryServices initialServices={services} />;
}

export default async function AdminDeliveryServicesPage() {
  const t = await getDictionary();
  return (
    <main className="container mx-auto max-w-4xl px-4 py-6">
      <div className="grid gap-5">
        <div className="flex flex-col gap-4 border-b pb-5 sm:flex-row sm:items-end sm:justify-between">
          <div className="grid gap-1">
            <p className="text-sm text-muted-foreground">{t.adminDeliveryServices.kicker}</p>
            <h2 className="text-2xl font-semibold tracking-tight">
              {t.adminDeliveryServices.title}
            </h2>
            <p className="text-sm text-muted-foreground">{t.adminDeliveryServices.subtitle}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <AdminDeliveryServiceImportDialog />
            <AdminDeliveryServiceCreateButton />
          </div>
        </div>
        <Suspense fallback={<AdminDeliveryServicesSkeleton />}>
          <AdminDeliveryServicesContent />
        </Suspense>
      </div>
    </main>
  );
}
