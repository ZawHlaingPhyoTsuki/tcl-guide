import "server-only";

import { and, asc, count, countDistinct, desc, eq, ilike, or, type SQL } from "drizzle-orm";
import { unstable_cache } from "next/cache";
import { notFound } from "next/navigation";

import { db } from "@/lib/db";
import { areas, categories, places } from "@/lib/db/schema";

type PlaceFilters = { category?: string; area?: string; search?: string };

const cacheOptions = { tags: ["places"], revalidate: 300 };

const getCachedPlaces = unstable_cache(
  (filters: PlaceFilters | undefined) => listPlaces(filters, true),
  ["places", "list"],
  cacheOptions,
);

const getCachedAdminPlaces = unstable_cache(
  (filters: PlaceFilters | undefined) => listPlaces(filters, false),
  ["places", "admin-list"],
  cacheOptions,
);

const getCachedPlace = unstable_cache(
  async (id: string) => {
    const [row] = await db
      .select({ place: places, category: categories, area: areas })
      .from(places)
      .innerJoin(categories, eq(categories.id, places.categoryId))
      .leftJoin(areas, eq(areas.id, places.areaId))
      .where(and(eq(places.id, id), eq(places.isActive, true)));
    return row;
  },
  ["places", "detail"],
  cacheOptions,
);

const getCachedAdminPlaceSummary = unstable_cache(
  async () => {
    const [allPlaces] = await db.select({ value: count() }).from(places);
    const [publishedPlaces] = await db
      .select({ value: count() })
      .from(places)
      .where(eq(places.isActive, true));
    const [areasCovered] = await db
      .select({ value: countDistinct(areas.id) })
      .from(areas)
      .innerJoin(places, eq(places.areaId, areas.id))
      .where(eq(places.isActive, true));

    const all = Number(allPlaces.value);
    const published = Number(publishedPlaces.value);
    return {
      allPlaces: all,
      publishedPlaces: published,
      hiddenPlaces: all - published,
      areasCovered: Number(areasCovered.value),
    };
  },
  ["places", "summary"],
  cacheOptions,
);

export async function getPlaces(filters?: PlaceFilters) {
  return getCachedPlaces(filters);
}

export async function getPublicPlaceById(id: string) {
  const row = await getCachedPlace(id);
  if (!row) return null;
  return { ...row.place, category: row.category, area: row.area };
}

export async function getPlace(id: string) {
  const row = await getPublicPlaceById(id);
  if (!row) notFound();
  return row;
}

export async function getAdminPlaces(filters?: PlaceFilters) {
  return getCachedAdminPlaces(filters);
}

export async function getAdminPlaceSummary() {
  return getCachedAdminPlaceSummary();
}

export function buildPlaceConditions(
  filters: PlaceFilters | undefined,
  activeOnly: boolean,
): SQL | undefined {
  const conditions: SQL[] = [];
  if (activeOnly) conditions.push(eq(places.isActive, true));
  if (filters?.category) conditions.push(eq(categories.slug, filters.category));
  if (filters?.area) conditions.push(eq(areas.slug, filters.area));
  if (filters?.search) {
    const term = `%${filters.search}%`;
    const searchCondition = or(
      ilike(places.nameMy, term),
      ilike(places.nameEn, term),
      ilike(places.descriptionMy, term),
      ilike(places.descriptionEn, term),
      ilike(areas.nameMy, term),
      ilike(areas.nameEn, term),
      ilike(categories.nameMy, term),
      ilike(categories.nameEn, term),
      ilike(categories.slug, term),
    );
    if (searchCondition) conditions.push(searchCondition);
  }
  return conditions.length ? and(...conditions) : undefined;
}

async function listPlaces(filters: PlaceFilters | undefined, activeOnly: boolean) {
  const rows = await db
    .select({ place: places, category: categories, area: areas })
    .from(places)
    .innerJoin(categories, eq(categories.id, places.categoryId))
    .leftJoin(areas, eq(areas.id, places.areaId))
    .where(buildPlaceConditions(filters, activeOnly))
    .orderBy(desc(places.updatedAt), asc(places.id));
  return rows.map(({ place, category, area }) => ({ ...place, category, area }));
}

export async function searchPublicPlaces(filters: {
  category?: string;
  area?: string;
  search?: string;
  limit: number;
  offset: number;
}) {
  const where = buildPlaceConditions(filters, true);
  const [rows, totalRow] = await Promise.all([
    db
      .select({ place: places, category: categories, area: areas })
      .from(places)
      .innerJoin(categories, eq(categories.id, places.categoryId))
      .leftJoin(areas, eq(areas.id, places.areaId))
      .where(where)
      .orderBy(desc(places.updatedAt), asc(places.id))
      .limit(filters.limit)
      .offset(filters.offset),
    db
      .select({ value: count() })
      .from(places)
      .innerJoin(categories, eq(categories.id, places.categoryId))
      .leftJoin(areas, eq(areas.id, places.areaId))
      .where(where),
  ]);

  return {
    items: rows.map(({ place, category, area }) => ({ ...place, category, area })),
    total: Number(totalRow[0]?.value ?? 0),
    limit: filters.limit,
    offset: filters.offset,
  };
}
