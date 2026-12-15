import "server-only";

import { and, count, countDistinct, desc, eq, ilike, or, type SQL } from "drizzle-orm";
import { notFound } from "next/navigation";

import { db } from "@/lib/db";
import { areas, categories, places } from "@/lib/db/schema";

export async function getPlaces(filters?: { category?: string; area?: string; search?: string }) {
  return listPlaces(filters, true);
}

export async function getPlace(id: string) {
  const [row] = await db
    .select({ place: places, category: categories, area: areas })
    .from(places)
    .innerJoin(categories, eq(categories.id, places.categoryId))
    .leftJoin(areas, eq(areas.id, places.areaId))
    .where(and(eq(places.id, id), eq(places.isActive, true)));
  if (!row) notFound();
  return { ...row.place, category: row.category, area: row.area };
}

export async function getAdminPlaces(filters?: { category?: string; area?: string }) {
  return listPlaces(filters, false);
}

export async function getAdminPlaceSummary() {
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
}

async function listPlaces(
  filters: { category?: string; area?: string; search?: string } | undefined,
  activeOnly: boolean,
) {
  const conditions: SQL[] = [];
  if (activeOnly) conditions.push(eq(places.isActive, true));
  if (filters?.category) conditions.push(eq(categories.slug, filters.category));
  if (filters?.area) conditions.push(eq(areas.slug, filters.area));
  if (filters?.search) {
    const term = `%${filters.search}%`;
    const searchCondition = or(
      ilike(places.nameMy, term),
      ilike(places.nameEn, term),
      ilike(areas.nameMy, term),
      ilike(areas.nameEn, term),
      ilike(categories.nameMy, term),
      ilike(categories.nameEn, term),
      ilike(categories.slug, term),
    );
    if (searchCondition) conditions.push(searchCondition);
  }

  const rows = await db
    .select({ place: places, category: categories, area: areas })
    .from(places)
    .innerJoin(categories, eq(categories.id, places.categoryId))
    .leftJoin(areas, eq(areas.id, places.areaId))
    .where(conditions.length ? and(...conditions) : undefined)
    .orderBy(desc(places.updatedAt));
  return rows.map(({ place, category, area }) => ({ ...place, category, area }));
}
