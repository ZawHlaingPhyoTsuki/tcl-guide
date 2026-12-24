"use server";

import { count, eq } from "drizzle-orm";
import { revalidatePath, revalidateTag } from "next/cache";

import { requireAdmin } from "@/features/auth/admin-session";
import { db } from "@/lib/db";
import { categories, places } from "@/lib/db/schema";

import {
  categoryInputSchema,
  categoryUpdateSchema,
  type CategoryInput,
  type CategoryUpdate,
} from "./categories-schema";
import {
  parseCategoryImportRows,
  previewCategoryImportRows,
  type CategoryImportRow,
} from "./categories-import";

export async function createCategory(input: CategoryInput) {
  await requireAdmin();
  const data = categoryInputSchema.parse(input);
  const [created] = await db
    .insert(categories)
    .values(data)
    .onConflictDoNothing({ target: categories.slug })
    .returning();
  if (!created) throw new Error(`Category "${data.slug}" already exists`);
  revalidateCategoryPages();
  return { ...created, placeCount: 0 };
}

export async function updateCategory(id: string, input: CategoryUpdate) {
  await requireAdmin();
  const data = categoryUpdateSchema.parse(input);
  const [updated] = await db
    .update(categories)
    .set({ ...data, updatedAt: new Date() })
    .where(eq(categories.id, id))
    .returning();
  if (!updated) throw new Error(`Category ${id} not found`);

  const [placeCount] = await db
    .select({ value: count() })
    .from(places)
    .where(eq(places.categoryId, id));
  revalidateCategoryPages();
  return { ...updated, placeCount: Number(placeCount.value) };
}

export async function deleteCategory(id: string) {
  await requireAdmin();
  const [category] = await db.select().from(categories).where(eq(categories.id, id));
  if (!category) throw new Error(`Category ${id} not found`);

  const [placeCount] = await db
    .select({ value: count() })
    .from(places)
    .where(eq(places.categoryId, id));
  if (Number(placeCount.value) > 0) {
    throw new Error(
      `Category "${category.slug}" still has ${placeCount.value} places; move them to another category first`,
    );
  }

  await db.delete(categories).where(eq(categories.id, id));
  revalidateCategoryPages();
  return { deleted: true as const };
}

function revalidateCategoryPages() {
  revalidateTag("categories", { expire: 0 });
  revalidateTag("places", { expire: 0 });
  revalidatePath("/");
  revalidatePath("/map");
  revalidatePath("/dashboard/categories");
  revalidatePath("/dashboard/places");
}

export type CategoryImportPreview = {
  rows: CategoryImportRow[];
  summary: { total: number; valid: number; duplicate: number; invalid: number };
};

export async function previewCategoryImport(
  raw: unknown,
): Promise<CategoryImportPreview | { error: string }> {
  await requireAdmin();
  const parsed = parseCategoryImportRows(raw);
  if ("error" in parsed) return parsed;
  const existing = await db.select({ slug: categories.slug }).from(categories);
  const rows = previewCategoryImportRows(parsed, existing);
  return { rows, summary: summarize(rows) };
}

export type CategoryImportResult = {
  imported: number;
  duplicates: number;
  invalid: number;
  failed: number;
  total: number;
  errors: string[];
};

export async function commitCategoryImport(
  raw: unknown,
): Promise<CategoryImportResult | { error: string }> {
  await requireAdmin();
  const parsed = parseCategoryImportRows(raw);
  if ("error" in parsed) return parsed;
  const existing = await db.select({ slug: categories.slug }).from(categories);
  const rows = previewCategoryImportRows(parsed, existing);
  const taken = new Set(existing.map((item) => item.slug));
  let imported = 0;
  let failed = 0;
  const errors: string[] = [];

  // shortcut: per-row inserts, no transaction; concurrent admin imports may race on slug uniqueness and fail that row.
  for (const row of rows) {
    if (row.status !== "valid" || !row.input) continue;
    if (taken.has(row.input.slug)) {
      failed += 1;
      errors.push(`Row ${row.index + 1} (${row.nameMy}): slug "${row.input.slug}" is already used`);
      continue;
    }
    try {
      const [created] = await db
        .insert(categories)
        .values(row.input)
        .onConflictDoNothing({ target: categories.slug })
        .returning({ id: categories.id });
      if (!created) {
        failed += 1;
        errors.push(
          `Row ${row.index + 1} (${row.nameMy}): slug "${row.input.slug}" is already used`,
        );
        continue;
      }
      taken.add(row.input.slug);
      imported += 1;
    } catch (error) {
      failed += 1;
      errors.push(
        `Row ${row.index + 1} (${row.nameMy}): ${error instanceof Error ? error.message : "Could not import"}`,
      );
    }
  }

  if (imported > 0) revalidateCategoryPages();
  const summary = summarize(rows);
  return {
    imported,
    duplicates: summary.duplicate,
    invalid: summary.invalid,
    failed,
    total: summary.total,
    errors,
  };
}

function summarize(rows: CategoryImportRow[]) {
  return {
    total: rows.length,
    valid: rows.filter((row) => row.status === "valid").length,
    duplicate: rows.filter((row) => row.status === "duplicate").length,
    invalid: rows.filter((row) => row.status === "invalid").length,
  };
}
