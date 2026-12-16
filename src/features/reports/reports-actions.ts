"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";

import { requireAdmin } from "@/features/auth/admin-session";
import { db } from "@/lib/db";
import { placeReports, places } from "@/lib/db/schema";

import { createReportSchema, type CreateReportInput } from "./reports-schema";

export async function createPlaceReport(input: CreateReportInput) {
  // Honeypot filled => silently accept.
  if (input.website) return { ok: true as const };
  const data = createReportSchema.parse(input);

  const [place] = await db
    .select({ id: places.id })
    .from(places)
    .where(eq(places.id, data.placeId));
  if (!place) throw new Error("Place not found");

  await db.insert(placeReports).values({
    placeId: data.placeId,
    reason: data.reason,
    details: data.details,
    contact: data.contact || null,
    status: "pending",
  });

  revalidatePath("/dashboard/reports");
  return { ok: true as const };
}

export async function resolvePlaceReport(id: string) {
  await requireAdmin();
  await db
    .update(placeReports)
    .set({ status: "resolved", resolvedAt: new Date() })
    .where(eq(placeReports.id, id));
  revalidatePath("/dashboard/reports");
}

export async function dismissPlaceReport(id: string) {
  await requireAdmin();
  await db
    .update(placeReports)
    .set({ status: "dismissed", resolvedAt: new Date() })
    .where(eq(placeReports.id, id));
  revalidatePath("/dashboard/reports");
}
