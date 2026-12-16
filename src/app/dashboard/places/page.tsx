import { Suspense } from "react";

import { getAreas } from "@/features/areas/areas-queries";
import { getCategories } from "@/features/categories/categories-queries";
import { AdminPlaces, AdminPlacesSkeleton } from "@/features/places/admin/components/admin-places";
import { getAdminPlaces } from "@/features/places/places-queries";
import { getDictionary } from "@/i18n/get-dictionary";

async function AdminPlacesContent() {
  const [places, categories, areas] = await Promise.all([
    getAdminPlaces(),
    getCategories(),
    getAreas(),
  ]);
  return <AdminPlaces initialPlaces={places} categories={categories} areas={areas} />;
}

export default async function AdminPlacesPage() {
  const t = await getDictionary();
  return (
    <main className="container mx-auto max-w-4xl px-4 py-6">
      <div className="grid gap-5">
        <div className="grid gap-1 border-b pb-5">
          <p className="text-sm text-muted-foreground">{t.adminPlaces.kicker}</p>
          <h2 className="text-2xl font-semibold tracking-tight">{t.adminPlaces.title}</h2>
          <p className="text-sm text-muted-foreground">{t.adminPlaces.subtitle}</p>
        </div>
        <Suspense fallback={<AdminPlacesSkeleton />}>
          <AdminPlacesContent />
        </Suspense>
      </div>
    </main>
  );
}
