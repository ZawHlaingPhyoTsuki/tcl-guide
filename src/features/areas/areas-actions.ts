"use server";

import { count, eq, inArray, max } from "drizzle-orm";
import { revalidatePath, revalidateTag } from "next/cache";

import { requireAdmin } from "@/features/auth/admin-session";
import { db } from "@/lib/db";
import { areas, places } from "@/lib/db/schema";

import {
  areaIdsSchema,
  areaInputSchema,
  areaUpdateSchema,
  type AreaInput,
  type AreaUpdate,
} from "./areas-schema";

export async function createArea(input: AreaInput) {
  await requireAdmin();
  const data = areaInputSchema.parse(input);
  const [existing] = await db.select({ id: areas.id }).from(areas).where(eq(areas.slug, data.slug));
  if (existing) throw new Error(`Area "${data.slug}" already exists`);

  const [maxOrder] = await db.select({ value: max(areas.sortOrder) }).from(areas);
  const [created] = await db
    .insert(areas)
    .values({ ...data, sortOrder: data.sortOrder ?? (maxOrder?.value ?? 0) + 1 })
    .returning();
  revalidateAreaPages();
  return { ...created, placeCount: 0 };
}

export async function updateArea(id: string, input: AreaUpdate) {
  await requireAdmin();
  const data = areaUpdateSchema.parse(input);
  const [updated] = await db
    .update(areas)
    .set({ ...data, updatedAt: new Date() })
    .where(eq(areas.id, id))
    .returning();
  if (!updated) throw new Error(`Area ${id} not found`);

  const [placeCount] = await db
    .select({ value: count() })
    .from(places)
    .where(eq(places.areaId, id));
  revalidateAreaPages();
  return { ...updated, placeCount: Number(placeCount.value) };
}

export async function deleteArea(id: string) {
  await requireAdmin();
  const [area] = await db.select().from(areas).where(eq(areas.id, id));
  if (!area) throw new Error(`Area ${id} not found`);

  const [placeCount] = await db
    .select({ value: count() })
    .from(places)
    .where(eq(places.areaId, id));
  if (Number(placeCount.value) > 0) {
    throw new Error(
      `Area "${area.slug}" still has ${placeCount.value} places; move them to another area first`,
    );
  }

  await db.delete(areas).where(eq(areas.id, id));
  revalidateAreaPages();
  return { deleted: true as const };
}

export async function deleteAreas(ids: string[]) {
  await requireAdmin();
  const data = areaIdsSchema.parse(ids);

  const found = await db
    .select({ id: areas.id, slug: areas.slug })
    .from(areas)
    .where(inArray(areas.id, data));
  if (found.length !== data.length) {
    throw new Error("One or more selected areas were not found");
  }

  const withPlaces = await db
    .select({ slug: areas.slug, placeCount: count(places.id) })
    .from(areas)
    .innerJoin(places, eq(places.areaId, areas.id))
    .where(inArray(areas.id, data))
    .groupBy(areas.id, areas.slug);
  if (withPlaces.length > 0) {
    const names = withPlaces
      .map(({ slug, placeCount }) => `${slug} (${placeCount} places)`)
      .join(", ");
    throw new Error(`Cannot delete areas with places: ${names}; move them to another area first`);
  }

  const deleted = await db.delete(areas).where(inArray(areas.id, data)).returning({ id: areas.id });
  revalidateAreaPages();
  return { deletedIds: deleted.map(({ id }) => id) };
}

function revalidateAreaPages() {
  revalidateTag("areas", { expire: 0 });
  revalidateTag("places", { expire: 0 });
  revalidatePath("/");
  revalidatePath("/map");
  revalidatePath("/dashboard/areas");
  revalidatePath("/dashboard/places");
}
