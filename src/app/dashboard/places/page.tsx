import { Suspense } from "react";

import { getAreas } from "@/features/areas/areas-queries";
import { getCategories } from "@/features/categories/categories-queries";
import { AdminPlaces, AdminPlacesSkeleton } from "@/features/places/admin/components/admin-places";
import { getAdminPlaces } from "@/features/places/places-queries";

async function AdminPlacesContent() {
  const [places, categories, areas] = await Promise.all([
    getAdminPlaces(),
    getCategories(),
    getAreas(),
  ]);
  return <AdminPlaces initialPlaces={places} categories={categories} areas={areas} />;
}

export default function AdminPlacesPage() {
  return (
    <main className="container mx-auto max-w-4xl px-4 py-6">
      <Suspense fallback={<AdminPlacesSkeleton />}>
        <AdminPlacesContent />
      </Suspense>
    </main>
  );
}
