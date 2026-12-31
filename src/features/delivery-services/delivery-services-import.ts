import { z } from "zod";

import { deliveryServiceInputSchema, type DeliveryServiceInput } from "./delivery-services-schema";

const rowSchema = z.looseObject({
  name: z.string().trim().optional().nullable(),
  slug: z.string().trim().optional().nullable(),
  descriptionMy: z.string().trim().optional().nullable(),
  descriptionEn: z.string().trim().optional().nullable(),
  servicesMy: z.array(z.string()).optional().nullable(),
  servicesEn: z.array(z.string()).optional().nullable(),
  phoneNumbers: z.array(z.string()).optional().nullable(),
  address: z.string().trim().optional().nullable(),
  operatingHours: z
    .object({
      days: z.string().trim(),
      open: z.string().trim(),
      close: z.string().trim(),
    })
    .optional()
    .nullable(),
  telegramUrl: z.string().trim().optional().nullable(),
  telegramChannelUrl: z.string().trim().optional().nullable(),
  facebookUrl: z.string().trim().optional().nullable(),
  tiktokUrl: z.string().trim().optional().nullable(),
  googleMapsUrl: z.string().trim().optional().nullable(),
  paymentInfoMy: z.string().trim().optional().nullable(),
  paymentInfoEn: z.string().trim().optional().nullable(),
  coverage: z.string().trim().optional().nullable(),
  imageUrl: z.string().trim().optional().nullable(),
  isActive: z.boolean().optional(),
});

export type DeliveryServiceImportRow = {
  index: number;
  name: string;
  slug: string;
  phone: string;
  status: "valid" | "duplicate" | "invalid";
  errors: string[];
  duplicateReason?: string;
  input: DeliveryServiceInput | null;
};

function text(value: string | null | undefined) {
  const trimmed = value?.trim();
  return trimmed ? trimmed : null;
}

function textArr(value: string[] | null | undefined) {
  return value?.map((item) => item.trim()).filter(Boolean);
}

export function parseDeliveryServiceImportRows(
  raw: unknown,
): Record<string, unknown>[] | { error: string } {
  if (!Array.isArray(raw)) return { error: "JSON file must contain an array of delivery services" };
  if (raw.length === 0) return { error: "JSON file contains no delivery services" };
  if (raw.length > 200) return { error: "Import is limited to 200 delivery services at a time" };
  return raw as Record<string, unknown>[];
}

export function previewDeliveryServiceImportRows(
  rows: Record<string, unknown>[],
  existing: { slug: string; name: string }[],
): DeliveryServiceImportRow[] {
  const seenSlugs = new Set<string>();
  const seenNames = new Set<string>();
  return rows.map((raw, index) => {
    const row = rowSchema.safeParse(raw);
    if (!row.success) {
      return {
        index,
        name: typeof raw?.name === "string" ? raw.name : "",
        slug: "",
        phone: "",
        status: "invalid",
        errors: row.error.issues.map((issue) => issue.message),
        input: null,
      };
    }
    const value = row.data;
    const candidate = {
      name: text(value.name) ?? "",
      slug: text(value.slug)?.toLowerCase() ?? undefined,
      descriptionMy: text(value.descriptionMy) ?? undefined,
      descriptionEn: text(value.descriptionEn) ?? undefined,
      servicesMy: textArr(value.servicesMy) ?? [],
      servicesEn: textArr(value.servicesEn) ?? [],
      phoneNumbers: value.phoneNumbers === null ? null : (textArr(value.phoneNumbers) ?? undefined),
      address: text(value.address) ?? undefined,
      operatingHours: value.operatingHours
        ? {
            days: value.operatingHours.days.trim(),
            open: value.operatingHours.open.trim(),
            close: value.operatingHours.close.trim(),
          }
        : undefined,
      telegramUrl: text(value.telegramUrl) ?? undefined,
      telegramChannelUrl: text(value.telegramChannelUrl) ?? undefined,
      facebookUrl: text(value.facebookUrl) ?? undefined,
      tiktokUrl: text(value.tiktokUrl) ?? undefined,
      googleMapsUrl: text(value.googleMapsUrl) ?? undefined,
      paymentInfoMy: text(value.paymentInfoMy) ?? undefined,
      paymentInfoEn: text(value.paymentInfoEn) ?? undefined,
      coverage: text(value.coverage) ?? undefined,
      imageUrl: text(value.imageUrl) ?? undefined,
      isActive: false,
    };

    const parsed = deliveryServiceInputSchema.safeParse(candidate);
    const errors = parsed.success
      ? []
      : parsed.error.issues.map(
          (issue) => `${issue.path.length ? `${issue.path.join(".")}: ` : ""}${issue.message}`,
        );

    const slug = candidate.slug;
    const nameKey = candidate.name.trim().toLowerCase();
    let duplicateReason: string | undefined;
    if (slug) {
      if (existing.some((item) => item.slug === slug))
        duplicateReason = `Slug "${slug}" already exists`;
      else if (seenSlugs.has(slug)) duplicateReason = `Duplicate slug "${slug}" in file`;
    }
    if (!duplicateReason && nameKey) {
      if (existing.some((item) => item.name.trim().toLowerCase() === nameKey))
        duplicateReason = "Same name already exists";
      else if (seenNames.has(nameKey)) duplicateReason = "Duplicate name in file";
    }
    if (slug) seenSlugs.add(slug);
    if (nameKey) seenNames.add(nameKey);

    const status = errors.length > 0 ? "invalid" : duplicateReason ? "duplicate" : "valid";
    return {
      index,
      name: candidate.name,
      slug: slug ?? "",
      phone: (candidate.phoneNumbers ?? []).join(", "),
      status,
      errors,
      duplicateReason,
      input: status === "valid" && parsed.success ? { ...parsed.data, isActive: false } : null,
    };
  });
}
