import type { Metadata } from "next";
import { Suspense } from "react";

import { getCategories } from "@/features/categories/categories-queries";
import { PlacesExplorer } from "@/features/places/components/places-explorer";
import { PlacesMapSkeleton } from "@/features/places/components/places-map/places-map";
import { PlaceListSkeleton } from "@/features/places/components/place-list";
import { getPlaces } from "@/features/places/places-queries";
import { getDictionary } from "@/i18n/get-dictionary";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getDictionary();
  return { title: t.mapPage.metaTitle, description: t.mapPage.metaDescription };
}

export default async function MapPage() {
  // Single fetch: search/filter happens client-side; map, list, popup, and sheet share this Place[].
  const [places, categories] = await Promise.all([getPlaces(), getCategories()]);

  return (
    <Suspense
      fallback={
        <div className="grid gap-2 p-4">
          <PlaceListSkeleton />
          <PlacesMapSkeleton />
        </div>
      }
    >
      <PlacesExplorer places={places} categories={categories} />
    </Suspense>
  );
}
