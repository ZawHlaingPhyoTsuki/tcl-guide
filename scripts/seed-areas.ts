import "dotenv/config";

import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { inArray, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/neon-serverless";
import { Pool } from "@neondatabase/serverless";

import { areas } from "../src/lib/db/schema/directory.ts";

type AreaSeed = Pick<typeof areas.$inferInsert, "slug" | "nameMy" | "nameEn" | "sortOrder">;

const areaData: AreaSeed[] = [
  // Urban wards
  { slug: "pon-htun", nameMy: "ပုန်းထွန်", nameEn: "Pon Htun", sortOrder: 1 },
  { slug: "tar-lawt", nameMy: "တာလော့", nameEn: "Tar Lawt", sortOrder: 2 },
  { slug: "wan-kaung", nameMy: "ဝမ်ကောင်း", nameEn: "Wan Kaung", sortOrder: 3 },
  { slug: "makarho-kham", nameMy: "မကာဟိုခမ်း", nameEn: "Makarho Kham", sortOrder: 4 },
  { slug: "san-sai-a", nameMy: "ဆန်ဆိုင်း (က)", nameEn: "San Sai A", sortOrder: 5 },
  { slug: "san-sai-b", nameMy: "ဆန်ဆိုင်း (ခ)", nameEn: "San Sai B", sortOrder: 6 },
  { slug: "mekhong", nameMy: "မယ်ခေါင်", nameEn: "Mekhong", sortOrder: 7 },
  { slug: "yan-aung-myay", nameMy: "ရန်အောင်မြေ", nameEn: "Yan Aung Myay", sortOrder: 8 },
  { slug: "par-sat", nameMy: "ပါဆတ်", nameEn: "Par Sat", sortOrder: 9 },
];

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
    await db.transaction(async (tx) => {
      const existingRows = await tx
        .select({ slug: areas.slug })
        .from(areas)
        .where(
          inArray(
            areas.slug,
            areaData.map(({ slug }) => slug),
          ),
        );
      const existingSlugs = new Set(existingRows.map(({ slug }) => slug));

      const result = await tx
        .insert(areas)
        .values(areaData)
        .onConflictDoUpdate({
          target: areas.slug,
          set: {
            nameMy: sql`excluded."nameMy"`,
            nameEn: sql`excluded."nameEn"`,
            sortOrder: sql`excluded."sortOrder"`,
            updatedAt: sql`now()`,
          },
        })
        .returning({ slug: areas.slug });

      if (result.length !== areaData.length) {
        throw new Error(`Expected ${areaData.length} upserted areas, got ${result.length}`);
      }

      let inserted = 0;
      let updated = 0;
      for (const { slug } of result) {
        if (existingSlugs.has(slug)) updated += 1;
        else inserted += 1;
        console.log(`  ${existingSlugs.has(slug) ? "updated " : "inserted"} ${slug}`);
      }
      console.log(`Areas seeded: ${result.length} (${inserted} inserted, ${updated} updated).`);
    });
  } finally {
    await pool.end();
  }
}

await main();
