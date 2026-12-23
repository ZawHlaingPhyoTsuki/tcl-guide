import "server-only";

import { and, asc, eq, ilike } from "drizzle-orm";
import { unstable_cache } from "next/cache";
import { notFound } from "next/navigation";

import { db } from "@/lib/db";
import { deliveryServices } from "@/lib/db/schema";

type DeliveryServiceFilters = { search?: string };

const cacheOptions = { tags: ["delivery-services"], revalidate: 300 };

const getCachedDeliveryServices = unstable_cache(
  (filters: DeliveryServiceFilters | undefined) => listDeliveryServices(filters, true),
  ["delivery-services", "list"],
  cacheOptions,
);

const getCachedAdminDeliveryServices = unstable_cache(
  () => listDeliveryServices(undefined, false),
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

export async function getDeliveryServices(filters?: DeliveryServiceFilters) {
  return getCachedDeliveryServices(filters);
}

export async function getAdminDeliveryServices() {
  return getCachedAdminDeliveryServices();
}

export async function getDeliveryServiceBySlug(slug: string) {
  const row = await getCachedDeliveryServiceBySlug(slug);
  if (!row) notFound();
  return row;
}

async function listDeliveryServices(
  filters: DeliveryServiceFilters | undefined,
  activeOnly: boolean,
) {
  const conditions = [];
  if (activeOnly) conditions.push(eq(deliveryServices.isActive, true));
  if (filters?.search) conditions.push(ilike(deliveryServices.name, `%${filters.search}%`));

  return db
    .select()
    .from(deliveryServices)
    .where(conditions.length ? and(...conditions) : undefined)
    .orderBy(asc(deliveryServices.name));
}
