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
