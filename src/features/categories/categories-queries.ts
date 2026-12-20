import "server-only";

import { asc, count, eq } from "drizzle-orm";
import { unstable_cache } from "next/cache";

import { db } from "@/lib/db";
import { categories, places } from "@/lib/db/schema";

const cacheOptions = { tags: ["categories"], revalidate: 300 };

const getCachedCategories = unstable_cache(
  async () =>
    db
      .select({
        id: categories.id,
        slug: categories.slug,
        nameMy: categories.nameMy,
        nameEn: categories.nameEn,
      })
      .from(categories)
      .orderBy(asc(categories.nameEn), asc(categories.nameMy)),
  ["categories", "list"],
  cacheOptions,
);

const getCachedAdminCategories = unstable_cache(
  async () => {
    const rows = await db
      .select({ category: categories, placeCount: count(places.id) })
      .from(categories)
      .leftJoin(places, eq(places.categoryId, categories.id))
      .groupBy(categories.id)
      .orderBy(asc(categories.nameEn), asc(categories.nameMy));
    return rows.map(({ category, placeCount }) => ({
      ...category,
      placeCount: Number(placeCount),
    }));
  },
  ["categories", "admin-list"],
  cacheOptions,
);

export async function getCategories() {
  return getCachedCategories();
}

export async function getAdminCategories() {
  return getCachedAdminCategories();
}
