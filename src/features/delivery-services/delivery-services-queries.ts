import "server-only";

import { and, asc, eq } from "drizzle-orm";
import { unstable_cache } from "next/cache";
import { notFound } from "next/navigation";

import { db } from "@/lib/db";
import { deliveryServices } from "@/lib/db/schema";

const cacheOptions = { tags: ["delivery-services"], revalidate: 300 };

const getCachedDeliveryServices = unstable_cache(
  () => listDeliveryServices(true),
  ["delivery-services", "list"],
  cacheOptions,
);

const getCachedAdminDeliveryServices = unstable_cache(
  () => listDeliveryServices(false),
  ["delivery-services", "admin-list"],
  cacheOptions,
);

const getCachedDeliveryServiceBySlug = unstable_cache(
  async (slug: string) => {
    const [row] = await db
      .select()
      .from(deliveryServices)
      .where(and(eq(deliveryServices.slug, slug), eq(deliveryServices.isActive, true)));
    return row ?? null;
  },
  ["delivery-services", "detail"],
  cacheOptions,
);

export async function getDeliveryServices() {
  return getCachedDeliveryServices();
}

export async function getAdminDeliveryServices() {
  return getCachedAdminDeliveryServices();
}

export async function getDeliveryServiceBySlug(slug: string) {
  const row = await getCachedDeliveryServiceBySlug(slug);
  if (!row) notFound();
  return row;
}

export async function getPublicDeliveryServiceById(id: string) {
  const [row] = await db
    .select()
    .from(deliveryServices)
    .where(and(eq(deliveryServices.id, id), eq(deliveryServices.isActive, true)));
  return row ?? null;
}

async function listDeliveryServices(activeOnly: boolean) {
  return db
    .select()
    .from(deliveryServices)
    .where(activeOnly ? eq(deliveryServices.isActive, true) : undefined)
    .orderBy(asc(deliveryServices.name));
}
