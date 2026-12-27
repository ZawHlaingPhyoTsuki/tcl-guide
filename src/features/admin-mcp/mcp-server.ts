import { randomUUID } from "node:crypto";
import { McpServer } from "@modelcontextprotocol/server";
import { and, asc, eq, ne } from "drizzle-orm";
import { revalidatePath, revalidateTag } from "next/cache";
import { z } from "zod";

import { getAreas } from "@/features/areas/areas-queries";
import { getCategories } from "@/features/categories/categories-queries";
import { buildPlaceConditions } from "@/features/places/places-queries";
import { placeInputSchema, placeUpdateSchema } from "@/features/places/places-schema";
import { buildPlaceSlug } from "@/features/places/places-slug";
import { getAdminEmail } from "@/lib/auth";
import { db } from "@/lib/db";
import { adminMcpAuditLog, areas, categories, places, user } from "@/lib/db/schema";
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

function revalidatePlacePages() {
  revalidateTag("places", { expire: 0 });
  revalidatePath("/");
  revalidatePath("/map");
  revalidatePath("/dashboard");
  revalidatePath("/dashboard/places");
  revalidatePath("/places/[id]", "page");
}

async function assertRelations(categoryId?: string, areaId?: string | null) {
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

async function assertSlugFree(slug: string, exceptId?: string) {
  const conditions = [eq(places.slug, slug)];
  if (exceptId) conditions.push(ne(places.id, exceptId));
  const [taken] = await db
    .select({ id: places.id })
    .from(places)
    .where(and(...conditions));
  if (taken) throw new Error(`Slug "${slug}" is already used by another place`);
}

async function generateSlug(nameEn?: string | null) {
  const rows = await db.select({ slug: places.slug }).from(places);
  return buildPlaceSlug({ nameEn, taken: new Set(rows.map(({ slug }) => slug)) });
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
    isActive: place.isActive,
    photos: place.photos,
    createdAt: place.createdAt,
    updatedAt: place.updatedAt,
  };
}

function auditEntry(
  actor: AuditActor,
  tool: string,
  placeId: string,
  before: unknown,
  after: unknown,
) {
  return { ...actor, tool, placeId, before, after };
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
      await assertRelations(data.categoryId, data.areaId);
      const slug = data.slug ?? (await generateSlug(data.nameEn));
      await assertSlugFree(slug);
      const id = randomUUID();
      const after = { ...data, id, slug, isActive: false, tags: data.tags ?? [], photos: data.photos ?? [] };
      await db.batch([
        db.insert(places).values({ ...data, id, slug, isActive: false }),
        db.insert(adminMcpAuditLog).values(auditEntry(actor, "create_place", id, null, after)),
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
      await assertRelations(data.categoryId, data.areaId);
      if (data.slug) await assertSlugFree(data.slug, id);
      const before = snapshotPlace(existing);
      const updatedAt = new Date();
      const after = { ...before, ...data, updatedAt };
      await db.batch([
        db.update(places).set({ ...data, updatedAt }).where(eq(places.id, id)),
        db.insert(adminMcpAuditLog).values(auditEntry(actor, "update_place", id, before, after)),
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
          .values(auditEntry(actor, "set_place_visibility", id, before, after)),
      ]);
      revalidatePlacePages();
      const place = await findPlace(id);
      return json(formatPlace(place!));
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

  return server;
}
