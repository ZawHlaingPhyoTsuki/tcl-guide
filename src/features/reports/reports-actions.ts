"use server";

import { createHash } from "node:crypto";
import { and, eq, gte, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";

import { requireAdmin } from "@/features/auth/admin-session";
import { db } from "@/lib/db";
import { placeReports, places } from "@/lib/db/schema";

import { createReportSchema, type CreateReportInput } from "./reports-schema";

const REPORT_LIMIT = 5;
const REPORT_WINDOW_MS = 60 * 60 * 1000;

async function clientIpHash() {
  const headerStore = await headers();
  const ip =
    headerStore.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    headerStore.get("x-real-ip") ||
    "unknown";
  // Store a hash, not the raw address.
  return createHash("sha256")
    .update(`${ip}:${process.env.BETTER_AUTH_SECRET ?? ""}`)
    .digest("hex");
}

export async function createPlaceReport(input: CreateReportInput) {
  // Honeypot filled => silently accept.
  if (input.website) return { ok: true as const };
  const data = createReportSchema.parse(input);

  const ipHash = await clientIpHash();
  const [recent] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(placeReports)
    .where(
      and(
        eq(placeReports.ipHash, ipHash),
        gte(placeReports.createdAt, new Date(Date.now() - REPORT_WINDOW_MS)),
      ),
    );
  // shortcut: fixed window per IP; move to a shared limiter (Upstash) if spam grows.
  if (recent.count >= REPORT_LIMIT) return { ok: false as const, error: "rate_limited" as const };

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
    ipHash,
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
