import { randomUUID } from "node:crypto";
import { McpServer } from "@modelcontextprotocol/server";
import { and, asc, count, eq, max, ne } from "drizzle-orm";
import { revalidatePath, revalidateTag } from "next/cache";
import { z } from "zod";

import { getAreas } from "@/features/areas/areas-queries";
import { areaInputSchema, areaUpdateSchema } from "@/features/areas/areas-schema";
import { getCategories } from "@/features/categories/categories-queries";
import { categoryInputSchema, categoryUpdateSchema } from "@/features/categories/categories-schema";
import { buildPlaceConditions } from "@/features/places/places-queries";
import { placeInputSchema, placeUpdateSchema } from "@/features/places/places-schema";
import {
  assertPlaceRelations,
  assertPlaceSlugFree,
  generatePlaceSlug,
  revalidatePlacePages,
} from "@/features/places/places-mutation-helpers";
import { buildDeliveryServiceSlug } from "@/features/delivery-services/delivery-services-slug";
import {
  deliveryServiceInputSchema,
  deliveryServiceUpdateSchema,
  resolveDeliveryServiceServices,
} from "@/features/delivery-services/delivery-services-schema";
import { getAdminEmail } from "@/lib/auth";
import { db } from "@/lib/db";
import {
  adminMcpAuditLog,
  areas,
  categories,
  deliveryServices,
  places,
  user,
} from "@/lib/db/schema";
import { isAdminMcpSubject } from "./guard";

type AuditActor = { userId: string; oauthClientId: string | null };

export function actorFromClaims(claims: Record<string, unknown>): AuditActor {
  const userId = typeof claims.sub === "string" ? claims.sub : "";
  const oauthClientId =
    typeof claims.client_id === "string"
      ? claims.client_id
      : typeof claims.azp === "string"
        ? claims.azp
        : null;
  return { userId, oauthClientId };
}

export async function isAdminClaims(claims: Record<string, unknown>) {
  const sub = typeof claims.sub === "string" ? claims.sub : undefined;
  if (!sub) return false;
  const [row] = await db.select({ email: user.email }).from(user).where(eq(user.id, sub));
  return isAdminMcpSubject(claims, row?.email, getAdminEmail());
}

function json(content: unknown) {
  return { content: [{ type: "text" as const, text: JSON.stringify(content) }] };
}

function err(message: string) {
  return { content: [{ type: "text" as const, text: message }], isError: true };
}

async function findPlace(id: string) {
  const [row] = await db
    .select({ place: places, category: categories, area: areas })
    .from(places)
    .innerJoin(categories, eq(categories.id, places.categoryId))
    .leftJoin(areas, eq(areas.id, places.areaId))
    .where(eq(places.id, id));
  if (!row) return null;
  return { ...row.place, category: row.category, area: row.area };
}

function formatPlace(place: NonNullable<Awaited<ReturnType<typeof findPlace>>>) {
  return {
    id: place.id,
    slug: place.slug,
    nameMy: place.nameMy,
    nameEn: place.nameEn,
    descriptionMy: place.descriptionMy,
    descriptionEn: place.descriptionEn,
    category: {
      id: place.category.id,
      slug: place.category.slug,
      nameMy: place.category.nameMy,
      nameEn: place.category.nameEn,
    },
    area: place.area
      ? {
          id: place.area.id,
          slug: place.area.slug,
          nameMy: place.area.nameMy,
          nameEn: place.area.nameEn,
        }
      : null,
    addressText: place.addressText,
    phone: place.phone,
    phoneSecondary: place.phoneSecondary,
    facebookUrl: place.facebookUrl,
    tiktokUrl: place.tiktokUrl,
    googleMapsUrl: place.googleMapsUrl,
    telegramHandle: place.telegramHandle,
    hoursText: place.hoursText,
    priceMin: place.priceMin,
    priceMax: place.priceMax,
    tags: place.tags,
    latitude: place.latitude,
    longitude: place.longitude,
    logoUrl: place.logoUrl,
    isActive: place.isActive,
    photos: place.photos,
    createdAt: place.createdAt,
    updatedAt: place.updatedAt,
  };
}

function snapshotPlace(place: NonNullable<Awaited<ReturnType<typeof findPlace>>>) {
  return {
    id: place.id,
    slug: place.slug,
    nameMy: place.nameMy,
    nameEn: place.nameEn,
    descriptionMy: place.descriptionMy,
    descriptionEn: place.descriptionEn,
    categoryId: place.categoryId,
    areaId: place.areaId,
    addressText: place.addressText,
    phone: place.phone,
    phoneSecondary: place.phoneSecondary,
    facebookUrl: place.facebookUrl,
    tiktokUrl: place.tiktokUrl,
    googleMapsUrl: place.googleMapsUrl,
    telegramHandle: place.telegramHandle,
    hoursText: place.hoursText,
    priceMin: place.priceMin,
    priceMax: place.priceMax,
    tags: place.tags,
    latitude: place.latitude,
    longitude: place.longitude,
    logoUrl: place.logoUrl,
    isActive: place.isActive,
    photos: place.photos,
    createdAt: place.createdAt,
    updatedAt: place.updatedAt,
  };
}

function auditEntry(
  actor: AuditActor,
  tool: string,
  target: { placeId?: string; deliveryServiceId?: string },
  before: unknown,
  after: unknown,
) {
  return {
    ...actor,
    tool,
    placeId: target.placeId ?? null,
    deliveryServiceId: target.deliveryServiceId ?? null,
    before,
    after,
  };
}

async function findDeliveryService(id: string) {
  const [row] = await db.select().from(deliveryServices).where(eq(deliveryServices.id, id));
  return row ?? null;
}

function formatDeliveryService(row: NonNullable<Awaited<ReturnType<typeof findDeliveryService>>>) {
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    descriptionMy: row.descriptionMy,
    descriptionEn: row.descriptionEn,
    servicesMy: row.servicesMy,
    servicesEn: row.servicesEn,
    phoneNumbers: row.phoneNumbers,
    address: row.address,
    operatingHours: row.operatingHours,
    telegramUrl: row.telegramUrl,
    facebookUrl: row.facebookUrl,
    tiktokUrl: row.tiktokUrl,
    googleMapsUrl: row.googleMapsUrl,
    paymentInfoMy: row.paymentInfoMy,
    paymentInfoEn: row.paymentInfoEn,
    coverage: row.coverage,
    imageUrl: row.imageUrl,
    isActive: row.isActive,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

function snapshotDeliveryService(
  row: NonNullable<Awaited<ReturnType<typeof findDeliveryService>>>,
) {
  return formatDeliveryService(row);
}

async function assertDeliveryServiceSlugFree(slug: string, exceptId?: string) {
  const conditions = [eq(deliveryServices.slug, slug)];
  if (exceptId) conditions.push(ne(deliveryServices.id, exceptId));
  const [taken] = await db
    .select({ id: deliveryServices.id })
    .from(deliveryServices)
    .where(and(...conditions));
  if (taken) throw new Error(`Slug "${slug}" is already used by another delivery service`);
}

async function generateDeliveryServiceSlug(name: string) {
  const rows = await db.select({ slug: deliveryServices.slug }).from(deliveryServices);
  return buildDeliveryServiceSlug({ name, taken: new Set(rows.map(({ slug }) => slug)) });
}

function revalidateDeliveryServicePages() {
  revalidateTag("delivery-services", { expire: 0 });
  revalidatePath("/delivery-services");
  revalidatePath("/delivery-services/[slug]", "page");
  revalidatePath("/dashboard/delivery-services");
  revalidatePath("/sitemap.xml");
}

function revalidateCategoryPages() {
  revalidateTag("categories", { expire: 0 });
  revalidateTag("places", { expire: 0 });
  revalidatePath("/");
  revalidatePath("/map");
  revalidatePath("/dashboard/categories");
  revalidatePath("/dashboard/places");
}

function revalidateAreaPages() {
  revalidateTag("areas", { expire: 0 });
  revalidateTag("places", { expire: 0 });
  revalidatePath("/");
  revalidatePath("/map");
  revalidatePath("/dashboard/areas");
  revalidatePath("/dashboard/places");
}

export function createAdminMcpServer(actor: AuditActor) {
  const server = new McpServer({ name: "tcl-guide-admin", version: "1.0.0" });

  server.registerTool(
    "list_places",
    {
      description: "List places for admin, including hidden places by default.",
      inputSchema: z.object({
        category: z.string().optional().describe("Category slug"),
        area: z.string().optional().describe("Area slug"),
        search: z.string().optional().describe("Search term"),
        includeHidden: z.boolean().optional().default(true).describe("Include hidden places"),
      }),
      annotations: { readOnlyHint: true },
    },
    async (filters) => {
      const rows = await db
        .select({ place: places, category: categories, area: areas })
        .from(places)
        .innerJoin(categories, eq(categories.id, places.categoryId))
        .leftJoin(areas, eq(areas.id, places.areaId))
        .where(
          buildPlaceConditions(
            { category: filters.category, area: filters.area, search: filters.search },
            !filters.includeHidden,
          ),
        )
        .orderBy(asc(places.nameEn), asc(places.nameMy));
      return json({
        items: rows.map((r) => formatPlace({ ...r.place, category: r.category, area: r.area })),
        total: rows.length,
      });
    },
  );

  server.registerTool(
    "get_place",
    {
      description: "Get a single place by ID, including hidden places.",
      inputSchema: z.object({ id: z.string().uuid() }),
      annotations: { readOnlyHint: true },
    },
    async ({ id }) => {
      const place = await findPlace(id);
      if (!place) return err(`Place ${id} not found`);
      return json(formatPlace(place));
    },
  );

  server.registerTool(
    "create_place",
    {
      description: "Create a new place. New places always start hidden (isActive=false).",
      inputSchema: placeInputSchema,
    },
    async (input) => {
      const data = placeInputSchema.parse({ ...input, isActive: false });
      await assertPlaceRelations(data.categoryId, data.areaId);
      const slug = data.slug ?? (await generatePlaceSlug(data.nameEn));
      await assertPlaceSlugFree(slug);
      const id = randomUUID();
      const after = {
        ...data,
        id,
        slug,
        isActive: false,
        tags: data.tags ?? [],
        photos: data.photos ?? [],
      };
      await db.batch([
        db.insert(places).values({ ...data, id, slug, isActive: false }),
        db
          .insert(adminMcpAuditLog)
          .values(auditEntry(actor, "create_place", { placeId: id }, null, after)),
      ]);
      revalidatePlacePages();
      const place = await findPlace(id);
      return json(formatPlace(place!));
    },
  );

  server.registerTool(
    "update_place",
    {
      description: "Update an existing place by ID.",
      inputSchema: placeUpdateSchema.extend({ id: z.string().uuid() }),
    },
    async ({ id, ...input }) => {
      const data = placeUpdateSchema.parse(input);
      const existing = await findPlace(id);
      if (!existing) return err(`Place ${id} not found`);
      await assertPlaceRelations(data.categoryId, data.areaId);
      if (data.slug) await assertPlaceSlugFree(data.slug, id);
      const before = snapshotPlace(existing);
      const updatedAt = new Date();
      const after = { ...before, ...data, updatedAt };
      await db.batch([
        db
          .update(places)
          .set({ ...data, updatedAt })
          .where(eq(places.id, id)),
        db
          .insert(adminMcpAuditLog)
          .values(auditEntry(actor, "update_place", { placeId: id }, before, after)),
      ]);
      revalidatePlacePages();
      const place = await findPlace(id);
      return json(formatPlace(place!));
    },
  );

  server.registerTool(
    "set_place_visibility",
    {
      description: "Show or hide a place.",
      inputSchema: z.object({ id: z.string().uuid(), isActive: z.boolean() }),
    },
    async ({ id, isActive }) => {
      const existing = await findPlace(id);
      if (!existing) return err(`Place ${id} not found`);
      const before = snapshotPlace(existing);
      const updatedAt = new Date();
      const after = { ...before, isActive, updatedAt };
      await db.batch([
        db.update(places).set({ isActive, updatedAt }).where(eq(places.id, id)),
        db
          .insert(adminMcpAuditLog)
          .values(auditEntry(actor, "set_place_visibility", { placeId: id }, before, after)),
      ]);
      revalidatePlacePages();
      const place = await findPlace(id);
      return json(formatPlace(place!));
    },
  );

  server.registerTool(
    "list_delivery_services",
    {
      description: "List delivery services for admin, including hidden ones by default.",
      inputSchema: z.object({
        includeHidden: z.boolean().optional().default(true).describe("Include hidden services"),
      }),
      annotations: { readOnlyHint: true },
    },
    async ({ includeHidden }) => {
      const rows = await db
        .select()
        .from(deliveryServices)
        .where(includeHidden ? undefined : eq(deliveryServices.isActive, true))
        .orderBy(asc(deliveryServices.name));
      return json({ items: rows.map(formatDeliveryService), total: rows.length });
    },
  );

  server.registerTool(
    "get_delivery_service",
    {
      description: "Get a single delivery service by ID, including hidden ones.",
      inputSchema: z.object({ id: z.string().uuid() }),
      annotations: { readOnlyHint: true },
    },
    async ({ id }) => {
      const row = await findDeliveryService(id);
      if (!row) return err(`Delivery service ${id} not found`);
      return json(formatDeliveryService(row));
    },
  );

  server.registerTool(
    "create_delivery_service",
    {
      description:
        "Create a new delivery service. New services always start hidden (isActive=false).",
      inputSchema: deliveryServiceInputSchema,
    },
    async (input) => {
      const data = deliveryServiceInputSchema.parse({ ...input, isActive: false });
      const slug = data.slug ?? (await generateDeliveryServiceSlug(data.name));
      await assertDeliveryServiceSlugFree(slug);
      const id = randomUUID();
      const after = {
        ...data,
        id,
        slug,
        isActive: false,
        servicesMy: data.servicesMy ?? [],
        servicesEn: data.servicesEn ?? [],
      };
      await db.batch([
        db.insert(deliveryServices).values({ ...data, id, slug, isActive: false }),
        db
          .insert(adminMcpAuditLog)
          .values(
            auditEntry(actor, "create_delivery_service", { deliveryServiceId: id }, null, after),
          ),
      ]);
      revalidateDeliveryServicePages();
      const row = await findDeliveryService(id);
      return json(formatDeliveryService(row!));
    },
  );

  server.registerTool(
    "update_delivery_service",
    {
      description: "Update an existing delivery service by ID.",
      inputSchema: deliveryServiceUpdateSchema.extend({ id: z.string().uuid() }),
    },
    async ({ id, ...input }) => {
      const data = deliveryServiceUpdateSchema.parse(input);
      const existing = await findDeliveryService(id);
      if (!existing) return err(`Delivery service ${id} not found`);
      if (data.servicesMy !== undefined || data.servicesEn !== undefined) {
        const next = resolveDeliveryServiceServices(existing, data);
        if (next.servicesMy.length === 0 && next.servicesEn.length === 0) {
          return err("Add at least one service");
        }
      }
      if (data.slug) await assertDeliveryServiceSlugFree(data.slug, id);
      const before = snapshotDeliveryService(existing);
      const updatedAt = new Date();
      const after = { ...before, ...data, updatedAt };
      await db.batch([
        db
          .update(deliveryServices)
          .set({ ...data, updatedAt })
          .where(eq(deliveryServices.id, id)),
        db
          .insert(adminMcpAuditLog)
          .values(
            auditEntry(actor, "update_delivery_service", { deliveryServiceId: id }, before, after),
          ),
      ]);
      revalidateDeliveryServicePages();
      const row = await findDeliveryService(id);
      return json(formatDeliveryService(row!));
    },
  );

  server.registerTool(
    "set_delivery_service_visibility",
    {
      description: "Show or hide a delivery service.",
      inputSchema: z.object({ id: z.string().uuid(), isActive: z.boolean() }),
    },
    async ({ id, isActive }) => {
      const existing = await findDeliveryService(id);
      if (!existing) return err(`Delivery service ${id} not found`);
      const before = snapshotDeliveryService(existing);
      const updatedAt = new Date();
      const after = { ...before, isActive, updatedAt };
      await db.batch([
        db.update(deliveryServices).set({ isActive, updatedAt }).where(eq(deliveryServices.id, id)),
        db
          .insert(adminMcpAuditLog)
          .values(
            auditEntry(
              actor,
              "set_delivery_service_visibility",
              { deliveryServiceId: id },
              before,
              after,
            ),
          ),
      ]);
      revalidateDeliveryServicePages();
      const row = await findDeliveryService(id);
      return json(formatDeliveryService(row!));
    },
  );

  server.registerTool(
    "list_categories",
    {
      description: "List all categories.",
      inputSchema: z.object({}),
      annotations: { readOnlyHint: true },
    },
    async () => {
      return json(await getCategories());
    },
  );

  server.registerTool(
    "list_areas",
    {
      description: "List all areas.",
      inputSchema: z.object({}),
      annotations: { readOnlyHint: true },
    },
    async () => {
      return json(await getAreas());
    },
  );

  server.registerTool(
    "get_category",
    {
      description: "Get a single category by ID.",
      inputSchema: z.object({ id: z.string().uuid() }),
      annotations: { readOnlyHint: true },
    },
    async ({ id }) => {
      const [row] = await db.select().from(categories).where(eq(categories.id, id));
      if (!row) return err(`Category ${id} not found`);
      const [placeCount] = await db
        .select({ value: count() })
        .from(places)
        .where(eq(places.categoryId, id));
      return json({ ...row, placeCount: Number(placeCount.value) });
    },
  );

  server.registerTool(
    "create_category",
    {
      description: "Create a new category.",
      inputSchema: categoryInputSchema,
    },
    async (input) => {
      const data = categoryInputSchema.parse(input);
      const [created] = await db
        .insert(categories)
        .values(data)
        .onConflictDoNothing({ target: categories.slug })
        .returning();
      if (!created) return err(`Category "${data.slug}" already exists`);
      revalidateCategoryPages();
      return json({ ...created, placeCount: 0 });
    },
  );

  server.registerTool(
    "update_category",
    {
      description: "Update a category by ID. Slug cannot be changed.",
      inputSchema: categoryUpdateSchema.extend({ id: z.string().uuid() }),
    },
    async ({ id, ...input }) => {
      const data = categoryUpdateSchema.parse(input);
      const [updated] = await db
        .update(categories)
        .set({ ...data, updatedAt: new Date() })
        .where(eq(categories.id, id))
        .returning();
      if (!updated) return err(`Category ${id} not found`);
      const [placeCount] = await db
        .select({ value: count() })
        .from(places)
        .where(eq(places.categoryId, id));
      revalidateCategoryPages();
      return json({ ...updated, placeCount: Number(placeCount.value) });
    },
  );

  server.registerTool(
    "delete_category",
    {
      description: "Delete a category by ID. Fails if places still use it.",
      inputSchema: z.object({ id: z.string().uuid() }),
    },
    async ({ id }) => {
      const [category] = await db.select().from(categories).where(eq(categories.id, id));
      if (!category) return err(`Category ${id} not found`);
      const [placeCount] = await db
        .select({ value: count() })
        .from(places)
        .where(eq(places.categoryId, id));
      if (Number(placeCount.value) > 0) {
        return err(
          `Category "${category.slug}" still has ${placeCount.value} places; move them to another category first`,
        );
      }
      await db.delete(categories).where(eq(categories.id, id));
      revalidateCategoryPages();
      return json({ deleted: true, id });
    },
  );

  server.registerTool(
    "get_area",
    {
      description: "Get a single area by ID.",
      inputSchema: z.object({ id: z.string().uuid() }),
      annotations: { readOnlyHint: true },
    },
    async ({ id }) => {
      const [row] = await db.select().from(areas).where(eq(areas.id, id));
      if (!row) return err(`Area ${id} not found`);
      const [placeCount] = await db
        .select({ value: count() })
        .from(places)
        .where(eq(places.areaId, id));
      return json({ ...row, placeCount: Number(placeCount.value) });
    },
  );

  server.registerTool(
    "create_area",
    {
      description: "Create a new area.",
      inputSchema: areaInputSchema,
    },
    async (input) => {
      const data = areaInputSchema.parse(input);
      const [existing] = await db
        .select({ id: areas.id })
        .from(areas)
        .where(eq(areas.slug, data.slug));
      if (existing) return err(`Area "${data.slug}" already exists`);
      const [maxOrder] = await db.select({ value: max(areas.sortOrder) }).from(areas);
      const [created] = await db
        .insert(areas)
        .values({ ...data, sortOrder: data.sortOrder ?? (maxOrder?.value ?? 0) + 1 })
        .returning();
      revalidateAreaPages();
      return json({ ...created, placeCount: 0 });
    },
  );

  server.registerTool(
    "update_area",
    {
      description: "Update an area by ID. Slug cannot be changed.",
      inputSchema: areaUpdateSchema.extend({ id: z.string().uuid() }),
    },
    async ({ id, ...input }) => {
      const data = areaUpdateSchema.parse(input);
      const [updated] = await db
        .update(areas)
        .set({ ...data, updatedAt: new Date() })
        .where(eq(areas.id, id))
        .returning();
      if (!updated) return err(`Area ${id} not found`);
      const [placeCount] = await db
        .select({ value: count() })
        .from(places)
        .where(eq(places.areaId, id));
      revalidateAreaPages();
      return json({ ...updated, placeCount: Number(placeCount.value) });
    },
  );

  server.registerTool(
    "delete_area",
    {
      description: "Delete an area by ID. Fails if places still use it.",
      inputSchema: z.object({ id: z.string().uuid() }),
    },
    async ({ id }) => {
      const [area] = await db.select().from(areas).where(eq(areas.id, id));
      if (!area) return err(`Area ${id} not found`);
      const [placeCount] = await db
        .select({ value: count() })
        .from(places)
        .where(eq(places.areaId, id));
      if (Number(placeCount.value) > 0) {
        return err(
          `Area "${area.slug}" still has ${placeCount.value} places; move them to another area first`,
        );
      }
      await db.delete(areas).where(eq(areas.id, id));
      revalidateAreaPages();
      return json({ deleted: true, id });
    },
  );

  return server;
}
