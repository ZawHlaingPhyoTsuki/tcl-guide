import { and, eq, ne } from "drizzle-orm";
import { revalidatePath, revalidateTag } from "next/cache";

import { db } from "@/lib/db";
import { areas, categories, places } from "@/lib/db/schema";

import { buildPlaceSlug } from "./places-slug";

export async function assertPlaceRelations(categoryId?: string, areaId?: string | null) {
  if (categoryId) {
    const [category] = await db
      .select({ id: categories.id })
      .from(categories)
      .where(eq(categories.id, categoryId));
    if (!category) throw new Error(`Category ${categoryId} does not exist`);
  }
  if (areaId) {
    const [area] = await db.select({ id: areas.id }).from(areas).where(eq(areas.id, areaId));
    if (!area) throw new Error(`Area ${areaId} does not exist`);
  }
}

export async function assertPlaceSlugFree(slug: string, exceptId?: string) {
  const conditions = [eq(places.slug, slug)];
  if (exceptId) conditions.push(ne(places.id, exceptId));
  const [taken] = await db
    .select({ id: places.id })
    .from(places)
    .where(and(...conditions));
  if (taken) throw new Error(`Slug "${slug}" is already used by another place`);
}

export async function generatePlaceSlug(nameEn?: string | null) {
  const rows = await db.select({ slug: places.slug }).from(places);
  return buildPlaceSlug({ nameEn, taken: new Set(rows.map(({ slug }) => slug)) });
}

export function revalidatePlacePages() {
  revalidateTag("places", { expire: 0 });
  revalidateTag("categories", { expire: 0 });
  revalidateTag("areas", { expire: 0 });
  revalidatePath("/");
  revalidatePath("/map");
  revalidatePath("/dashboard");
  revalidatePath("/dashboard/places");
  revalidatePath("/dashboard/categories");
  revalidatePath("/dashboard/areas");
  revalidatePath("/places/[id]", "page");
}
