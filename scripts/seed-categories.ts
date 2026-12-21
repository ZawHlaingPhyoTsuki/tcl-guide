import "dotenv/config";

import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { inArray, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/neon-serverless";
import { Pool } from "@neondatabase/serverless";

import { categories } from "../src/lib/db/schema/directory.ts";

type CategorySeed = Pick<typeof categories.$inferInsert, "slug" | "nameMy" | "nameEn">;

const categoryData: CategorySeed[] = [
  { slug: "cafe", nameMy: "ကော်ဖီဆိုင်", nameEn: "Cafe" },
  { slug: "restaurant", nameMy: "စားသောက်ဆိုင်", nameEn: "Restaurant" },
  { slug: "street-food", nameMy: "လမ်းဘေးအစားအစာ", nameEn: "Street Food" },
  { slug: "clothes-shop", nameMy: "အဝတ်အထည်ဆိုင်", nameEn: "Clothes Shop" },
  { slug: "convenience-store", nameMy: "ကုန်စုံဆိုင်", nameEn: "Convenience Store" },
  { slug: "pharmacy", nameMy: "ဆေးဆိုင်", nameEn: "Pharmacy" },
  { slug: "beauty-salon", nameMy: "အလှပြင်ဆိုင်", nameEn: "Beauty Salon" },
  { slug: "electronics", nameMy: "အီလက်ထရောနစ်ဆိုင်", nameEn: "Electronics" },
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
        .select({ slug: categories.slug })
        .from(categories)
        .where(
          inArray(
            categories.slug,
            categoryData.map(({ slug }) => slug),
          ),
        );
      const existingSlugs = new Set(existingRows.map(({ slug }) => slug));

      const result = await tx
        .insert(categories)
        .values(categoryData)
        .onConflictDoUpdate({
          target: categories.slug,
          set: {
            nameMy: sql`excluded."nameMy"`,
            nameEn: sql`excluded."nameEn"`,
            updatedAt: sql`now()`,
          },
        })
        .returning({ slug: categories.slug });

      if (result.length !== categoryData.length) {
        throw new Error(
          `Expected ${categoryData.length} upserted categories, got ${result.length}`,
        );
      }

      let inserted = 0;
      let updated = 0;
      for (const { slug } of result) {
        if (existingSlugs.has(slug)) updated += 1;
        else inserted += 1;
        console.log(`  ${existingSlugs.has(slug) ? "updated " : "inserted"} ${slug}`);
      }
      console.log(
        `Categories seeded: ${result.length} (${inserted} inserted, ${updated} updated).`,
      );
    });
  } finally {
    await pool.end();
  }
}

await main();
