import "server-only";

import { asc, count, eq } from "drizzle-orm";
import { unstable_cache } from "next/cache";

import { db } from "@/lib/db";
import { areas, places } from "@/lib/db/schema";

const cacheOptions = { tags: ["areas"], revalidate: 300 };

const getCachedAdminAreas = unstable_cache(
  async () => {
    const rows = await db
      .select({ area: areas, placeCount: count(places.id) })
      .from(areas)
      .leftJoin(places, eq(places.areaId, areas.id))
      .groupBy(areas.id)
      .orderBy(asc(areas.sortOrder), asc(areas.nameMy));
    return rows.map(({ area, placeCount }) => ({ ...area, placeCount: Number(placeCount) }));
  },
  ["areas", "admin-list"],
  cacheOptions,
);

export async function getAreas() {
  return db
    .select({
      id: areas.id,
      slug: areas.slug,
      nameMy: areas.nameMy,
      nameEn: areas.nameEn,
      sortOrder: areas.sortOrder,
    })
    .from(areas)
    .orderBy(asc(areas.sortOrder), asc(areas.nameMy));
}

export async function getAdminAreas() {
  return getCachedAdminAreas();
}
