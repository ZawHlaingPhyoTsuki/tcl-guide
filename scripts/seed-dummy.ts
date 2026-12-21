import "dotenv/config";

import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { inArray, max } from "drizzle-orm";
import { drizzle } from "drizzle-orm/neon-serverless";
import { Pool } from "@neondatabase/serverless";

import { areas, categories, places } from "../src/lib/db/schema/directory.ts";
import type { PlaceTag } from "../src/features/places/places-constants.ts";

const categoryData = [
  { slug: "restaurant", nameMy: "စားသောက်ဆိုင်", nameEn: "Restaurant" },
  { slug: "cafe", nameMy: "ကော်ဖီဆိုင်", nameEn: "Cafe" },
  { slug: "street-food", nameMy: "လမ်းဘေးအစားအစာ", nameEn: "Street Food" },
  { slug: "clothes-shop", nameMy: "အဝတ်အထည်ဆိုင်", nameEn: "Clothes Shop" },
  { slug: "pharmacy", nameMy: "ဆေးဆိုင်", nameEn: "Pharmacy" },
];

const areaData = [
  { slug: "tar-lawt", nameMy: "တာလော့", nameEn: "Tar Lawt", sortOrder: 2 },
  { slug: "san-sai-a", nameMy: "ဆန်ဆိုင်း (က)", nameEn: "San Sai A", sortOrder: 5 },
  { slug: "san-sai-b", nameMy: "ဆန်ဆိုင်း (ခ)", nameEn: "San Sai B", sortOrder: 6 },
  { slug: "mekhong", nameMy: "မယ်ခေါင်", nameEn: "Mekhong", sortOrder: 7 },
];

type DemoPlace = {
  slug: string;
  nameMy: string;
  nameEn: string;
  category: string;
  area: string;
  latitude: number;
  longitude: number;
  googleMapsUrl?: string;
  priceMin: number;
  priceMax: number;
  tags: PlaceTag[];
};

const placeData: DemoPlace[] = [
  {
    slug: "demo-shan-noodle-shop",
    nameMy: "စမ်းသပ် ရှမ်းခေါက်ဆွဲဆိုင်",
    nameEn: "Demo Shan Noodle Shop",
    category: "restaurant",
    area: "san-sai-a",
    latitude: 20.4448,
    longitude: 99.8796,
    googleMapsUrl: "https://maps.google.com/?q=20.4448,99.8796",
    priceMin: 100,
    priceMax: 200,
    tags: ["dine-in", "takeaway"],
  },
  {
    slug: "demo-riverside-cafe",
    nameMy: "စမ်းသပ် မြစ်ကမ်းကော်ဖီဆိုင်",
    nameEn: "Demo Riverside Cafe",
    category: "cafe",
    area: "tar-lawt",
    latitude: 20.4417,
    longitude: 99.8759,
    googleMapsUrl: "https://maps.google.com/?q=20.4417,99.8759",
    priceMin: 150,
    priceMax: 350,
    tags: ["dine-in", "wifi"],
  },
  {
    slug: "demo-night-market-noodles",
    nameMy: "စမ်းသပ် ညဈေးခေါက်ဆွဲဆိုင်",
    nameEn: "Demo Night Market Noodles",
    category: "street-food",
    area: "mekhong",
    latitude: 20.4482,
    longitude: 99.8831,
    priceMin: 100,
    priceMax: 200,
    tags: ["dine-in", "takeaway"],
  },
  {
    slug: "demo-town-center-cafe",
    nameMy: "စမ်းသပ် မြို့လယ်ကော်ဖီဆိုင်",
    nameEn: "Demo Town Center Cafe",
    category: "cafe",
    area: "tar-lawt",
    latitude: 20.4459,
    longitude: 99.8862,
    priceMin: 120,
    priceMax: 300,
    tags: ["dine-in", "air-conditioned"],
  },
  {
    slug: "demo-san-sai-snack-stall",
    nameMy: "စမ်းသပ် ဆန်ဆိုင်းမုန့်ဆိုင်",
    nameEn: "Demo San Sai Snack Stall",
    category: "street-food",
    area: "san-sai-b",
    latitude: 20.4436,
    longitude: 99.8814,
    priceMin: 60,
    priceMax: 120,
    tags: ["takeaway", "vegetarian"],
  },
  {
    slug: "demo-town-center-clothes-shop",
    nameMy: "စမ်းသပ် မြို့လယ် အထည်အလိပ်ဆိုင်",
    nameEn: "Demo Town Center Clothes Shop",
    category: "clothes-shop",
    area: "tar-lawt",
    latitude: 20.4463,
    longitude: 99.8854,
    priceMin: 5000,
    priceMax: 30000,
    tags: ["air-conditioned"],
  },
  {
    slug: "demo-san-sai-pharmacy",
    nameMy: "စမ်းသပ် ဆန်ဆိုင်း ဆေးဆိုင်",
    nameEn: "Demo San Sai Pharmacy",
    category: "pharmacy",
    area: "san-sai-a",
    latitude: 20.4439,
    longitude: 99.8808,
    priceMin: 1000,
    priceMax: 10000,
    tags: ["parking"],
  },
] as const;

function assertSafeTarget() {
  const allowProduction = process.argv.includes("--allow-production");
  if (process.env.NODE_ENV === "production" && !allowProduction) {
    throw new Error("Refusing to seed with NODE_ENV=production.");
  }

  const neonConfigPath = fileURLToPath(new URL("../.neon", import.meta.url));
  if (!existsSync(neonConfigPath)) {
    throw new Error("Link a development Neon branch with `neon link` before seeding.");
  }

  const neonConfig = JSON.parse(readFileSync(neonConfigPath, "utf8"));
  if (neonConfig.branch?.toLowerCase() === "production" && !allowProduction) {
    throw new Error(
      "Refusing to seed the linked production branch. Use a development branch, or pass --allow-production if this is intentional.",
    );
  }
}

async function main() {
  assertSafeTarget();

  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error("Missing required environment variable: DATABASE_URL");
  }

  const pool = new Pool({ connectionString });
  const db = drizzle(pool);

  try {
    const {
      rows: [row],
    } = await pool.query<{ placeExists: boolean }>(
      `SELECT to_regclass('public.place') IS NOT NULL AS "placeExists"`,
    );
    const placeExists = row?.placeExists ?? false;
    if (!placeExists) {
      throw new Error(
        'Database schema is missing "public.place". Run `pnpm run db:migrate` first.',
      );
    }

    await db
      .insert(categories)
      .values(categoryData)
      .onConflictDoNothing({ target: categories.slug });
    const categoryRows = await db
      .select({ id: categories.id, slug: categories.slug })
      .from(categories)
      .where(
        inArray(
          categories.slug,
          categoryData.map(({ slug }) => slug),
        ),
      );
    const categoryIds = new Map(categoryRows.map(({ id, slug }) => [slug, id]));

    const existingAreas = await db
      .select({ slug: areas.slug })
      .from(areas)
      .where(
        inArray(
          areas.slug,
          areaData.map(({ slug }) => slug),
        ),
      );
    const existingAreaSlugs = new Set(existingAreas.map(({ slug }) => slug));
    const [{ highestSortOrder }] = await db
      .select({ highestSortOrder: max(areas.sortOrder) })
      .from(areas);
    let nextSortOrder = highestSortOrder ?? -1;

    for (const area of areaData) {
      if (existingAreaSlugs.has(area.slug)) continue;
      nextSortOrder = Math.max(nextSortOrder + 1, area.sortOrder);
      await db
        .insert(areas)
        .values({ ...area, sortOrder: nextSortOrder })
        .onConflictDoNothing({ target: areas.slug });
    }

    const areaRows = await db
      .select({ id: areas.id, slug: areas.slug })
      .from(areas)
      .where(
        inArray(
          areas.slug,
          areaData.map(({ slug }) => slug),
        ),
      );
    const areaIds = new Map(areaRows.map(({ id, slug }) => [slug, id]));

    let created = 0;
    let skipped = 0;
    for (const place of placeData) {
      const categoryId = categoryIds.get(place.category);
      const areaId = areaIds.get(place.area);
      if (!categoryId || !areaId) {
        throw new Error(`Missing category or area for demo place: ${place.slug}`);
      }

      const [inserted] = await db
        .insert(places)
        .values({
          slug: place.slug,
          nameMy: place.nameMy,
          nameEn: place.nameEn,
          descriptionMy: "Demo data only. Replace before publishing.",
          categoryId,
          areaId,
          addressText: `Demo location, ${place.area}`,
          hoursText: "09:00 - 18:00",
          googleMapsUrl: "googleMapsUrl" in place ? place.googleMapsUrl : undefined,
          priceMin: place.priceMin,
          priceMax: place.priceMax,
          tags: [...place.tags],
          latitude: place.latitude,
          longitude: place.longitude,
          photos: [],
          isActive: true,
        })
        .onConflictDoNothing({ target: places.slug })
        .returning({ id: places.id });

      if (inserted) created += 1;
      else skipped += 1;
    }

    console.log(`Ensured ${categoryRows.length} categories and ${areaRows.length} areas.`);
    console.log(`Demo places: ${created} created, ${skipped} already present.`);
  } finally {
    await pool.end();
  }
}

await main();
