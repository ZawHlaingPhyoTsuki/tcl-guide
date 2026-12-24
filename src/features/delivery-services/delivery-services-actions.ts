"use server";

import { randomUUID } from "node:crypto";
import { DeleteObjectCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { and, eq, ne } from "drizzle-orm";
import { revalidatePath, revalidateTag } from "next/cache";
import { z } from "zod";

import { requireAdmin } from "@/features/auth/admin-session";
import { db } from "@/lib/db";
import { deliveryServices } from "@/lib/db/schema";

import { buildDeliveryServiceSlug } from "./delivery-services-slug";
import {
  deliveryServiceInputSchema,
  deliveryServiceUpdateSchema,
  resolveDeliveryServiceServices,
  type DeliveryServiceInput,
} from "./delivery-services-schema";
import {
  parseDeliveryServiceImportRows,
  previewDeliveryServiceImportRows,
  type DeliveryServiceImportRow,
} from "./delivery-services-import";

export async function createDeliveryService(input: DeliveryServiceInput) {
  await requireAdmin();
  const data = deliveryServiceInputSchema.parse(input);
  const slug = data.slug ?? (await generateSlug(data.name));
  await assertSlugFree(slug);
  const [created] = await db
    .insert(deliveryServices)
    .values({ ...data, slug })
    .returning();
  revalidateDeliveryServicePages();
  return created;
}

export async function updateDeliveryService(id: string, input: Partial<DeliveryServiceInput>) {
  await requireAdmin();
  const data = deliveryServiceUpdateSchema.parse(input);
  const existing = await findDeliveryService(id);
  if (data.servicesMy !== undefined || data.servicesEn !== undefined) {
    const next = resolveDeliveryServiceServices(existing, data);
    if (next.servicesMy.length === 0 && next.servicesEn.length === 0) {
      throw new Error("Add at least one service");
    }
  }
  if (data.slug) await assertSlugFree(data.slug, id);

  const [updated] = await db
    .update(deliveryServices)
    .set({ ...data, updatedAt: new Date() })
    .where(eq(deliveryServices.id, id))
    .returning();
  if (!updated) throw new Error(`Delivery service ${id} not found`);
  revalidateDeliveryServicePages();
  return updated;
}

export async function deleteDeliveryService(id: string) {
  await requireAdmin();
  const row = await findDeliveryService(id);
  await db.delete(deliveryServices).where(eq(deliveryServices.id, id));
  if (row.imageUrl) await deleteManagedImage(row.imageUrl);
  revalidateDeliveryServicePages();
  return { deleted: true as const };
}

const uploadContentType = z.enum([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/avif",
]);

const extensions = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
  "image/avif": "avif",
} as const;

const managedKeyPattern = /^delivery-services\/[0-9a-f-]{36}\.(jpg|png|webp|gif|avif)$/;

export async function requestDeliveryServiceUpload(contentType: string) {
  await requireAdmin();
  const type = uploadContentType.parse(contentType);
  const config = storageConfig();
  const key = `delivery-services/${randomUUID()}.${extensions[type]}`;
  const uploadUrl = await getSignedUrl(
    config.client,
    new PutObjectCommand({ Bucket: config.bucket, Key: key, ContentType: type }),
    { expiresIn: 300 },
  );
  return { uploadUrl, url: `${config.endpoint}/${config.bucket}/${key}` };
}

export async function removeDeliveryServiceUpload(url: string) {
  await requireAdmin();
  if (!keyFromUrl(url)) throw new Error("URL is not a managed upload");
  await deleteManagedImage(url);
  revalidateTag("delivery-services", { expire: 0 });
  return { deleted: true as const };
}

async function findDeliveryService(id: string) {
  const [row] = await db.select().from(deliveryServices).where(eq(deliveryServices.id, id));
  if (!row) throw new Error(`Delivery service ${id} not found`);
  return row;
}

async function assertSlugFree(slug: string, exceptId?: string) {
  const conditions = [eq(deliveryServices.slug, slug)];
  if (exceptId) conditions.push(ne(deliveryServices.id, exceptId));
  const [taken] = await db
    .select({ id: deliveryServices.id })
    .from(deliveryServices)
    .where(and(...conditions));
  if (taken) throw new Error(`Slug "${slug}" is already used by another delivery service`);
}

async function generateSlug(name: string) {
  const rows = await db.select({ slug: deliveryServices.slug }).from(deliveryServices);
  return buildDeliveryServiceSlug({ name, taken: new Set(rows.map(({ slug }) => slug)) });
}

function storageConfig() {
  const endpoint = process.env.AWS_ENDPOINT_URL_S3?.replace(/\/$/, "");
  const region = process.env.AWS_REGION;
  const accessKeyId = process.env.AWS_ACCESS_KEY_ID;
  const secretAccessKey = process.env.AWS_SECRET_ACCESS_KEY;
  const bucket = process.env.NEON_BUCKET_NAME ?? "tcl-guide-images";
  if (!endpoint || !region || !accessKeyId || !secretAccessKey) {
    throw new Error("Missing required object storage environment variables");
  }
  return {
    endpoint,
    bucket,
    client: new S3Client({
      forcePathStyle: true,
      endpoint,
      region,
      credentials: { accessKeyId, secretAccessKey },
    }),
  };
}

function keyFromUrl(url: string) {
  const endpoint = process.env.AWS_ENDPOINT_URL_S3?.replace(/\/$/, "");
  const bucket = process.env.NEON_BUCKET_NAME ?? "tcl-guide-images";
  if (!endpoint) return null;
  const prefix = `${endpoint}/${bucket}/`;
  if (!url.startsWith(prefix)) return null;
  const key = url.slice(prefix.length);
  return managedKeyPattern.test(key) ? key : null;
}

async function deleteManagedImage(url: string) {
  const key = keyFromUrl(url);
  if (!key) return;
  const config = storageConfig();
  await config.client.send(new DeleteObjectCommand({ Bucket: config.bucket, Key: key }));
}

function revalidateDeliveryServicePages() {
  revalidateTag("delivery-services", { expire: 0 });
  revalidatePath("/delivery-services");
  revalidatePath("/delivery-services/[slug]", "page");
  revalidatePath("/dashboard/delivery-services");
  revalidatePath("/sitemap.xml");
}

export type DeliveryServiceImportPreview = {
  rows: DeliveryServiceImportRow[];
  summary: { total: number; valid: number; duplicate: number; invalid: number };
};

export async function previewDeliveryServiceImport(
  raw: unknown,
): Promise<DeliveryServiceImportPreview | { error: string }> {
  await requireAdmin();
  const parsed = parseDeliveryServiceImportRows(raw);
  if ("error" in parsed) return parsed;
  const existing = await db
    .select({ slug: deliveryServices.slug, name: deliveryServices.name })
    .from(deliveryServices);
  const rows = previewDeliveryServiceImportRows(parsed, existing);
  return { rows, summary: summarizeDelivery(rows) };
}

export type DeliveryServiceImportResult = {
  imported: number;
  duplicates: number;
  invalid: number;
  failed: number;
  total: number;
  errors: string[];
};

export async function commitDeliveryServiceImport(
  raw: unknown,
): Promise<DeliveryServiceImportResult | { error: string }> {
  await requireAdmin();
  const parsed = parseDeliveryServiceImportRows(raw);
  if ("error" in parsed) return parsed;
  const existing = await db
    .select({ slug: deliveryServices.slug, name: deliveryServices.name })
    .from(deliveryServices);
  const rows = previewDeliveryServiceImportRows(parsed, existing);
  const taken = new Set(existing.map((item) => item.slug));
  let imported = 0;
  let failed = 0;
  const errors: string[] = [];

  // shortcut: per-row inserts, no transaction; concurrent admin imports may race on slug uniqueness and fail that row.
  for (const row of rows) {
    if (row.status !== "valid" || !row.input) continue;
    try {
      const slug = row.input.slug ?? buildDeliveryServiceSlug({ name: row.input.name, taken });
      if (taken.has(slug)) {
        failed += 1;
        errors.push(`Row ${row.index + 1} (${row.name}): slug "${slug}" is already used`);
        continue;
      }
      await db.insert(deliveryServices).values({ ...row.input, slug, isActive: false });
      taken.add(slug);
      imported += 1;
    } catch (error) {
      failed += 1;
      errors.push(
        `Row ${row.index + 1} (${row.name}): ${error instanceof Error ? error.message : "Could not import"}`,
      );
    }
  }

  if (imported > 0) revalidateDeliveryServicePages();
  const summary = summarizeDelivery(rows);
  return {
    imported,
    duplicates: summary.duplicate,
    invalid: summary.invalid,
    failed,
    total: summary.total,
    errors,
  };
}

function summarizeDelivery(rows: DeliveryServiceImportRow[]) {
  return {
    total: rows.length,
    valid: rows.filter((row) => row.status === "valid").length,
    duplicate: rows.filter((row) => row.status === "duplicate").length,
    invalid: rows.filter((row) => row.status === "invalid").length,
  };
}
