"use server";

import { randomUUID } from "node:crypto";
import { DeleteObjectCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { and, eq, ne } from "drizzle-orm";
import { revalidatePath, revalidateTag } from "next/cache";
import { z } from "zod";

import { requireAdmin } from "@/features/auth/admin-session";
import { db } from "@/lib/db";
import { areas, categories, places } from "@/lib/db/schema";

import { buildPlaceSlug } from "./places-slug";
import { placeInputSchema, placeUpdateSchema, type PlaceInput } from "./places-schema";

export async function createPlace(input: PlaceInput) {
  await requireAdmin();
  const data = placeInputSchema.parse(input);
  await assertRelations(data.categoryId, data.areaId);
  const slug = data.slug ?? (await generateSlug(data.nameEn));
  await assertSlugFree(slug);
  const [created] = await db
    .insert(places)
    .values({ ...data, slug })
    .returning();
  revalidatePlacePages();
  return findPlace(created.id);
}

export async function updatePlace(id: string, input: Partial<PlaceInput>) {
  await requireAdmin();
  const data = placeUpdateSchema.parse(input);
  await findPlace(id);
  await assertRelations(data.categoryId, data.areaId);
  if (data.slug) await assertSlugFree(data.slug, id);

  const [updated] = await db
    .update(places)
    .set({ ...data, updatedAt: new Date() })
    .where(eq(places.id, id))
    .returning({ id: places.id });
  if (!updated) throw new Error(`Place ${id} not found`);
  revalidatePlacePages();
  return findPlace(updated.id);
}

export async function deletePlace(id: string) {
  await requireAdmin();
  const place = await findPlace(id);
  await db.delete(places).where(eq(places.id, id));
  await deleteMany(place.photos);
  revalidatePlacePages();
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

const managedKeyPattern = /^places\/[0-9a-f-]{36}\.(jpg|png|webp|gif|avif)$/;

export async function requestUpload(contentType: string) {
  await requireAdmin();
  const type = uploadContentType.parse(contentType);
  const config = storageConfig();
  const key = `places/${randomUUID()}.${extensions[type]}`;
  const uploadUrl = await getSignedUrl(
    config.client,
    new PutObjectCommand({
      Bucket: config.bucket,
      Key: key,
      ContentType: type,
    }),
    { expiresIn: 300 },
  );
  return { uploadUrl, url: `${config.endpoint}/${config.bucket}/${key}` };
}

export async function removeUpload(url: string) {
  await requireAdmin();
  const key = keyFromUrl(url);
  if (!key) throw new Error("URL is not a managed upload");
  const config = storageConfig();
  await config.client.send(new DeleteObjectCommand({ Bucket: config.bucket, Key: key }));
  revalidateTag("places", { expire: 0 });
  return { deleted: true as const };
}

async function findPlace(id: string) {
  const [row] = await db
    .select({ place: places, category: categories, area: areas })
    .from(places)
    .innerJoin(categories, eq(categories.id, places.categoryId))
    .leftJoin(areas, eq(areas.id, places.areaId))
    .where(eq(places.id, id));
  if (!row) throw new Error(`Place ${id} not found`);
  return { ...row.place, category: row.category, area: row.area };
}

async function assertRelations(categoryId?: string, areaId?: string | null) {
  if (categoryId) {
    const [category] = await db
      .select({ id: categories.id })
      .from(categories)
      .where(eq(categories.id, categoryId));
    if (!category) throw new Error(`Category ${categoryId} does not exist`);
  }
  if (areaId) {
    const [area] = await db.select({ id: areas.id }).from(areas).where(eq(areas.id, areaId));
    if (!area) throw new Error(`Area ${areaId} does not exist`);
  }
}

async function assertSlugFree(slug: string, exceptId?: string) {
  const conditions = [eq(places.slug, slug)];
  if (exceptId) conditions.push(ne(places.id, exceptId));
  const [taken] = await db
    .select({ id: places.id })
    .from(places)
    .where(and(...conditions));
  if (taken) throw new Error(`Slug "${slug}" is already used by another place`);
}

async function generateSlug(nameEn?: string | null) {
  const rows = await db.select({ slug: places.slug }).from(places);
  return buildPlaceSlug({ nameEn, taken: new Set(rows.map(({ slug }) => slug)) });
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

async function deleteMany(urls: string[]) {
  const keys = urls.map(keyFromUrl).filter((key): key is string => key !== null);
  if (keys.length === 0) return;
  const config = storageConfig();
  await Promise.all(
    keys.map((key) =>
      config.client.send(new DeleteObjectCommand({ Bucket: config.bucket, Key: key })),
    ),
  );
}

function revalidatePlacePages() {
  revalidateTag("places", { expire: 0 });
  revalidatePath("/");
  revalidatePath("/map");
  revalidatePath("/dashboard");
  revalidatePath("/dashboard/places");
  revalidatePath("/places/[id]", "page");
}
