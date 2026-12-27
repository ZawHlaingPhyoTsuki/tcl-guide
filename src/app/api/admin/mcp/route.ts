import { McpServer, WebStandardStreamableHTTPServerTransport } from "@modelcontextprotocol/server";
import { requireMcpAuth } from "@better-auth/mcp";
import { and, asc, eq, ilike, ne, or, type SQL } from "drizzle-orm";
import { revalidatePath, revalidateTag } from "next/cache";
import { z } from "zod";

import { auth, getAdminEmail, getAdminMcpResource } from "@/lib/auth";
import { db } from "@/lib/db";
import { areas, categories, places, user } from "@/lib/db/schema";
import { buildPlaceSlug } from "@/features/places/places-slug";
import { placeInputSchema, placeUpdateSchema } from "@/features/places/places-schema";
import { getAreas } from "@/features/areas/areas-queries";
import { getCategories } from "@/features/categories/categories-queries";
import { isAdminMcpSubject } from "./guard";

const CORS_HEADERS = {
  "Access-Control-Allow-Methods": "GET, POST, DELETE, OPTIONS",
  "Access-Control-Allow-Headers":
    "Content-Type, Authorization, mcp-session-id, mcp-protocol-version",
  "Access-Control-Expose-Headers": "mcp-session-id, mcp-protocol-version, WWW-Authenticate",
};

function cors(res: Response) {
  const headers = new Headers(res.headers);
  for (const [k, v] of Object.entries(CORS_HEADERS)) headers.set(k, v);
  return new Response(res.body, { status: res.status, statusText: res.statusText, headers });
}

function json(content: unknown) {
  return { content: [{ type: "text" as const, text: JSON.stringify(content) }] };
}

function err(message: string) {
  return { content: [{ type: "text" as const, text: message }], isError: true };
}

async function isAdminClaims(claims: Record<string, unknown>) {
  const sub = typeof claims.sub === "string" ? claims.sub : undefined;
  if (!sub) return false;
  const [row] = await db.select({ email: user.email }).from(user).where(eq(user.id, sub));
  return isAdminMcpSubject(claims, row?.email, getAdminEmail());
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

function buildPlaceConditions(filters: {
  category?: string;
  area?: string;
  search?: string;
  includeHidden?: boolean;
}) {
  const conditions: SQL[] = [];
  if (!filters.includeHidden) conditions.push(eq(places.isActive, true));
  if (filters.category) conditions.push(eq(categories.slug, filters.category));
  if (filters.area) conditions.push(eq(areas.slug, filters.area));
  if (filters.search) {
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

function createServer() {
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
        .where(buildPlaceConditions(filters))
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
      const [created] = await db
        .insert(places)
        .values({ ...data, slug, isActive: false })
        .returning({ id: places.id });
      revalidatePlacePages();
      const place = await findPlace(created.id);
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
      await db
        .update(places)
        .set({ ...data, updatedAt: new Date() })
        .where(eq(places.id, id));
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
      await db.update(places).set({ isActive, updatedAt: new Date() }).where(eq(places.id, id));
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

const handler = async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: CORS_HEADERS });
  }
  const authed = await requireMcpAuth(
    auth,
    async (request, tokenClaims) => {
      const claims = tokenClaims as Record<string, unknown>;
      if (!(await isAdminClaims(claims))) {
        return Response.json({ error: "forbidden" }, { status: 403 });
      }
      const server = createServer();
      const transport = new WebStandardStreamableHTTPServerTransport({
        sessionIdGenerator: undefined,
        enableJsonResponse: true,
      });
      await server.connect(transport);
      try {
        return await transport.handleRequest(request);
      } finally {
        await transport.close();
        await server.close();
      }
    },
    { resource: getAdminMcpResource() },
  )(req);
  return cors(authed);
};

export const GET = handler;
export const POST = handler;
export const DELETE = handler;

export function OPTIONS() {
  return new Response(null, { status: 204, headers: CORS_HEADERS });
}
