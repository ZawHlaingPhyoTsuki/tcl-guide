import { Suspense } from "react";

import { getAreas } from "@/features/areas/areas-queries";
import { getCategories } from "@/features/categories/categories-queries";
import { AdminPlaces, AdminPlacesSkeleton } from "@/features/places/admin/components/admin-places";
import { AdminPlaceCreateButton } from "@/features/places/admin/components/admin-place-create-button";
import { AdminPlaceImportDialog } from "@/features/places/admin/components/admin-place-import-dialog";
import { getAdminPlaces } from "@/features/places/places-queries";
import { getDictionary } from "@/i18n/get-dictionary";
import type { Area } from "@/features/areas/types/area";
import type { Category } from "@/features/categories/types/category";

async function AdminPlacesContent({
  categories,
  areas,
}: {
  categories: Category[];
  areas: Area[];
}) {
  const places = await getAdminPlaces();
  return <AdminPlaces initialPlaces={places} categories={categories} areas={areas} />;
}

export default async function AdminPlacesPage() {
  const [t, categories, areas] = await Promise.all([getDictionary(), getCategories(), getAreas()]);
  return (
    <main className="container mx-auto max-w-4xl px-4 py-6">
      <div className="grid gap-5">
        <div className="flex flex-col gap-4 border-b pb-5 sm:flex-row sm:items-end sm:justify-between">
          <div className="grid gap-1">
            <p className="text-sm text-muted-foreground">{t.adminPlaces.kicker}</p>
            <h2 className="text-2xl font-semibold tracking-tight">{t.adminPlaces.title}</h2>
            <p className="text-sm text-muted-foreground">{t.adminPlaces.subtitle}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <AdminPlaceImportDialog />
            <AdminPlaceCreateButton categories={categories} areas={areas} />
          </div>
        </div>
        <Suspense fallback={<AdminPlacesSkeleton />}>
          <AdminPlacesContent categories={categories} areas={areas} />
        </Suspense>
      </div>
    </main>
  );
}
