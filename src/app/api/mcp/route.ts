import { McpServer, WebStandardStreamableHTTPServerTransport } from "@modelcontextprotocol/server";
import { z } from "zod";

import { getAreas } from "@/features/areas/areas-queries";
import { getCategories } from "@/features/categories/categories-queries";
import {
  getDeliveryServices,
  getPublicDeliveryServiceById,
} from "@/features/delivery-services/delivery-services-queries";
import { getPublicPlaceById, searchPublicPlaces } from "@/features/places/places-queries";

type PublicPlace = Awaited<ReturnType<typeof searchPublicPlaces>>["items"][number];

const MAX_LIMIT = 50;
const DEFAULT_LIMIT = 20;

function textResult(data: unknown) {
  return {
    content: [{ type: "text" as const, text: JSON.stringify(data, null, 2) }],
  };
}

function errorResult(message: string) {
  return {
    content: [{ type: "text" as const, text: message }],
    isError: true,
  };
}

function formatPlace(place: PublicPlace) {
  return {
    id: place.id,
    slug: place.slug,
    name: { my: place.nameMy, en: place.nameEn },
    description: { my: place.descriptionMy, en: place.descriptionEn },
    category: {
      id: place.category.id,
      slug: place.category.slug,
      name: { my: place.category.nameMy, en: place.category.nameEn },
    },
    area: place.area
      ? {
          id: place.area.id,
          slug: place.area.slug,
          name: { my: place.area.nameMy, en: place.area.nameEn },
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
    price: { min: place.priceMin, max: place.priceMax },
    tags: place.tags,
    latitude: place.latitude,
    longitude: place.longitude,
    photos: place.photos,
    updatedAt: new Date(place.updatedAt).toISOString(),
  };
}

type PublicDeliveryService = Awaited<ReturnType<typeof getDeliveryServices>>[number];

function formatDeliveryService(service: PublicDeliveryService) {
  return {
    id: service.id,
    slug: service.slug,
    name: service.name,
    description: { my: service.descriptionMy, en: service.descriptionEn },
    services: { my: service.servicesMy, en: service.servicesEn },
    phoneNumbers: service.phoneNumbers,
    address: service.address,
    operatingHours: service.operatingHours,
    telegramUrl: service.telegramUrl,
    telegramChannelUrl: service.telegramChannelUrl,
    paymentInfo: { my: service.paymentInfoMy, en: service.paymentInfoEn },
    coverage: service.coverage,
    imageUrl: service.imageUrl,
    updatedAt: new Date(service.updatedAt).toISOString(),
  };
}

const paginationShape = {
  limit: z
    .number()
    .int()
    .min(1)
    .max(MAX_LIMIT)
    .default(DEFAULT_LIMIT)
    .describe("Max results to return (1-50, default 20)."),
  offset: z
    .number()
    .int()
    .min(0)
    .default(0)
    .describe("Number of results to skip for pagination (default 0)."),
};

const placeFiltersShape = {
  category: z
    .string()
    .trim()
    .min(1)
    .optional()
    .describe("Category slug filter (use list_categories to discover slugs)."),
  area: z
    .string()
    .trim()
    .min(1)
    .optional()
    .describe("Area slug filter (use list_areas to discover slugs)."),
  ...paginationShape,
};

function createServer() {
  const server = new McpServer({
    name: "tcl-guide",
    version: "0.1.0",
  });

  server.registerTool(
    "search_places",
    {
      title: "Search places",
      description:
        "Search published places in Tachileik, Myanmar by name or keyword (Burmese or English). " +
        "Use when someone asks to find a place by name/type/keyword. " +
        'Examples: "coffee", "ကဖေး", "noodle", "ခေါက်ဆွဲ", "Golden Tea", "BBQ". ' +
        "For browsing by category/area without a keyword, use list_places. " +
        "Returns only publicly visible places.",
      inputSchema: z.object({
        query: z
          .string()
          .trim()
          .min(1)
          .max(100)
          .describe("Name or keyword to search for (Burmese or English)."),
        ...placeFiltersShape,
      }),
      annotations: { readOnlyHint: true },
    },
    async ({ query, category, area, limit, offset }) => {
      const result = await searchPublicPlaces({ search: query, category, area, limit, offset });
      return textResult({
        query,
        total: result.total,
        limit: result.limit,
        offset: result.offset,
        items: result.items.map(formatPlace),
      });
    },
  );

  server.registerTool(
    "list_places",
    {
      title: "List places",
      description:
        "Browse published places in Tachileik, Myanmar with optional category and area filters. " +
        "Use when someone asks to list or discover places. " +
        'Examples: "စားသောက်ဆိုင်တွေပြပါ" (list food places), "show cafes", "places in Aye Tharyar", ' +
        '"What shops are there?". Use list_categories or list_areas first if you need valid slugs. ' +
        "Returns only publicly visible places.",
      inputSchema: z.object(placeFiltersShape),
      annotations: { readOnlyHint: true },
    },
    async ({ category, area, limit, offset }) => {
      const result = await searchPublicPlaces({ category, area, limit, offset });
      return textResult({
        total: result.total,
        limit: result.limit,
        offset: result.offset,
        items: result.items.map(formatPlace),
      });
    },
  );

  server.registerTool(
    "get_place",
    {
      title: "Get place details",
      description:
        "Get complete public details for a published place in Tachileik by its ID. " +
        "Use after search_places or list_places when the user wants details about a specific place. " +
        "Returns localized names/descriptions, category, area, address, contact info, hours, price, photos, and location.",
      inputSchema: z.object({
        id: z.uuid().describe("Place ID (from search_places or list_places)."),
      }),
      annotations: { readOnlyHint: true },
    },
    async ({ id }) => {
      const place = await getPublicPlaceById(id);
      if (!place) return errorResult(`Place not found: ${id}`);
      return textResult(formatPlace(place));
    },
  );

  server.registerTool(
    "list_delivery_services",
    {
      title: "List delivery services",
      description:
        "List published delivery and errand services in Tachileik, Myanmar. " +
        "Use when someone asks for delivery services, riders, or errand help. " +
        'Examples: "delivery services in Tachileik", "ပို့ဆောင်ဝန်ဆောင်မှုရှိလား". ' +
        "Returns only publicly visible services.",
      annotations: { readOnlyHint: true },
    },
    async () => {
      const services = await getDeliveryServices();
      return textResult({
        total: services.length,
        items: services.map(formatDeliveryService),
      });
    },
  );

  server.registerTool(
    "get_delivery_service",
    {
      title: "Get delivery service details",
      description:
        "Get complete public details for a published delivery service in Tachileik by its ID. " +
        "Use after list_delivery_services when the user wants details about a specific service.",
      inputSchema: z.object({
        id: z.uuid().describe("Delivery service ID (from list_delivery_services)."),
      }),
      annotations: { readOnlyHint: true },
    },
    async ({ id }) => {
      const service = await getPublicDeliveryServiceById(id);
      if (!service) return errorResult(`Delivery service not found: ${id}`);
      return textResult(formatDeliveryService(service));
    },
  );

  server.registerTool(
    "list_categories",
    {
      title: "List categories",
      description:
        "List available place categories in Tachileik (Burmese and English names with slugs). " +
        "Use to discover valid category slugs for search_places/list_places. " +
        'Examples: "What categories are there?", "အမျိုးအစားတွေဘာတွေရှိလဲ".',
      annotations: { readOnlyHint: true },
    },
    async () => {
      const categories = await getCategories();
      return textResult({
        total: categories.length,
        items: categories.map((c) => ({
          id: c.id,
          slug: c.slug,
          name: { my: c.nameMy, en: c.nameEn },
        })),
      });
    },
  );

  server.registerTool(
    "list_areas",
    {
      title: "List areas",
      description:
        "List available areas in Tachileik (Burmese and English names with slugs). " +
        "Use to discover valid area slugs for search_places/list_places. " +
        'Examples: "Which areas are covered?", "နယ်မြေတွေဘာတွေရှိလဲ".',
      annotations: { readOnlyHint: true },
    },
    async () => {
      const areas = await getAreas();
      return textResult({
        total: areas.length,
        items: areas.map((a) => ({
          id: a.id,
          slug: a.slug,
          name: { my: a.nameMy, en: a.nameEn },
        })),
      });
    },
  );

  return server;
}

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, DELETE, OPTIONS",
  "Access-Control-Allow-Headers":
    "Content-Type, mcp-session-id, Last-Event-ID, mcp-protocol-version",
  "Access-Control-Expose-Headers": "mcp-session-id, mcp-protocol-version",
};

function withCors(response: Response): Response {
  const headers = new Headers(response.headers);
  for (const [key, value] of Object.entries(CORS_HEADERS)) headers.set(key, value);
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

async function handler(req: Request): Promise<Response> {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: CORS_HEADERS });
  }

  const server = createServer();
  const transport = new WebStandardStreamableHTTPServerTransport({
    sessionIdGenerator: undefined,
    enableJsonResponse: true,
  });

  await server.connect(transport);

  try {
    return withCors(await transport.handleRequest(req));
  } finally {
    await transport.close();
    await server.close();
  }
}

export { handler as GET, handler as POST, handler as DELETE, handler as OPTIONS };
