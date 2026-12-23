"use server";

import { createHmac, randomUUID } from "node:crypto";
import { eq, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";

import { requireAdmin } from "@/features/auth/admin-session";
import { db } from "@/lib/db";
import { placeReports, places } from "@/lib/db/schema";

import {
  createPublicSubmissionSchema,
  createReportSchema,
  type CreatePublicSubmissionInput,
  type CreateReportInput,
  type ReportKind,
  type ReportReason,
} from "./reports-schema";

const REPORT_LIMIT = 5;

async function clientIpHash() {
  const headerStore = await headers();
  const ip =
    headerStore.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    headerStore.get("x-real-ip") ||
    "unknown";
  // Store a keyed hash, not the raw address.
  const secret = process.env.RATE_LIMIT_SECRET ?? process.env.BETTER_AUTH_SECRET;
  if (!secret) throw new Error("RATE_LIMIT_SECRET or BETTER_AUTH_SECRET is required");
  return createHmac("sha256", secret).update(ip).digest("hex");
}

// shortcut: fixed 1-hour window per IP; move to a shared limiter (Upstash) if spam grows.
async function insertWithinRateLimit(values: {
  kind: ReportKind;
  placeId: string | null;
  placeName: string | null;
  reason: ReportReason | null;
  details: string;
  contact: string | null;
  ipHash: string;
}) {
  const result = await db.execute(sql`
    INSERT INTO ${placeReports} (
      "id", "kind", "placeId", "placeName", "reason", "details", "contact", "status", "ipHash"
    )
    SELECT
      ${randomUUID()}, ${values.kind}, ${values.placeId}, ${values.placeName}, ${values.reason}, ${values.details}, ${values.contact}, 'pending', ${values.ipHash}
    WHERE (
      SELECT count(*) FROM ${placeReports}
      WHERE "ipHash" = ${values.ipHash}
        AND "createdAt" > now() - interval '1 hour'
    ) < ${REPORT_LIMIT}
    RETURNING "id"
  `);
  return result.rows.length > 0;
}

export async function createPlaceReport(input: CreateReportInput) {
  // Honeypot filled => silently accept.
  if (input.website) return { ok: true as const };
  const data = createReportSchema.parse(input);

  const ipHash = await clientIpHash();
  const [place] = await db
    .select({ id: places.id })
    .from(places)
    .where(eq(places.id, data.placeId));
  if (!place) throw new Error("Place not found");

  if (
    !(await insertWithinRateLimit({
      kind: "place_issue",
      placeId: data.placeId,
      placeName: data.placeName || null,
      reason: data.reason,
      details: data.details,
      contact: data.contact || null,
      ipHash,
    }))
  ) {
    return { ok: false as const, error: "rate_limited" as const };
  }

  revalidatePath("/dashboard/reports");
  return { ok: true as const };
}

export async function createPublicSubmission(input: CreatePublicSubmissionInput) {
  // Honeypot filled => silently accept.
  if (input.website) return { ok: true as const };
  const data = createPublicSubmissionSchema.parse(input);

  const ipHash = await clientIpHash();
  if (
    !(await insertWithinRateLimit({
      kind: data.kind,
      placeId: null,
      placeName: data.placeName || null,
      reason: null,
      details: data.details,
      contact: data.contact || null,
      ipHash,
    }))
  ) {
    return { ok: false as const, error: "rate_limited" as const };
  }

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
