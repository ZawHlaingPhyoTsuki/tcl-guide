import { Suspense } from "react";

import { AdminAreas, AdminAreasSkeleton } from "@/features/areas/admin/components/admin-areas";
import { AdminAreaCreateButton } from "@/features/areas/admin/components/admin-area-create-button";
import { AdminAreaImportDialog } from "@/features/areas/admin/components/admin-area-import-dialog";
import { getAdminAreas } from "@/features/areas/areas-queries";
import { getDictionary } from "@/i18n/get-dictionary";

async function AdminAreasContent() {
  const areas = await getAdminAreas();
  return <AdminAreas initialAreas={areas} />;
}

export default async function AdminAreasPage() {
  const t = await getDictionary();
  return (
    <main className="container mx-auto max-w-4xl px-4 py-6">
      <div className="grid gap-5">
        <div className="flex flex-col gap-4 border-b pb-5 sm:flex-row sm:items-end sm:justify-between">
          <div className="grid gap-1">
            <p className="text-sm text-muted-foreground">{t.adminAreas.kicker}</p>
            <h2 className="text-2xl font-semibold tracking-tight">{t.adminAreas.title}</h2>
            <p className="text-sm text-muted-foreground">{t.adminAreas.subtitle}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <AdminAreaImportDialog />
            <AdminAreaCreateButton />
          </div>
        </div>
        <Suspense fallback={<AdminAreasSkeleton />}>
          <AdminAreasContent />
        </Suspense>
      </div>
    </main>
  );
}
