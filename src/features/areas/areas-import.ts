import { z } from "zod";

import { areaInputSchema, type AreaInput } from "./areas-schema";

const rowSchema = z.looseObject({
  slug: z.string().trim().optional().nullable(),
  nameMy: z.string().trim().optional().nullable(),
  nameEn: z.string().trim().optional().nullable(),
  sortOrder: z.number().int().min(0).optional().nullable(),
});

export type AreaImportRow = {
  index: number;
  nameMy: string;
  nameEn: string | null;
  slug: string;
  status: "valid" | "duplicate" | "invalid";
  errors: string[];
  duplicateReason?: string;
  input: AreaInput | null;
};

function text(value: string | null | undefined) {
  const trimmed = value?.trim();
  return trimmed ? trimmed : null;
}

export function parseAreaImportRows(raw: unknown): Record<string, unknown>[] | { error: string } {
  if (!Array.isArray(raw)) return { error: "JSON file must contain an array of areas" };
  if (raw.length === 0) return { error: "JSON file contains no areas" };
  if (raw.length > 200) return { error: "Import is limited to 200 areas at a time" };
  return raw as Record<string, unknown>[];
}

export function previewAreaImportRows(
  rows: Record<string, unknown>[],
  existing: { slug: string }[],
): AreaImportRow[] {
  const seenSlugs = new Set<string>();
  return rows.map((raw, index) => {
    const row = rowSchema.safeParse(raw);
    if (!row.success) {
      return {
        index,
        nameMy: typeof raw?.nameMy === "string" ? raw.nameMy : "",
        nameEn: null,
        slug: "",
        status: "invalid",
        errors: row.error.issues.map((issue) => issue.message),
        input: null,
      };
    }
    const candidate = {
      slug: text(row.data.slug)?.toLowerCase() ?? "",
      nameMy: text(row.data.nameMy) ?? "",
      nameEn: text(row.data.nameEn) ?? undefined,
      sortOrder: row.data.sortOrder ?? undefined,
    };
    const parsed = areaInputSchema.safeParse(candidate);
    const errors = parsed.success
      ? []
      : parsed.error.issues.map(
          (issue) => `${issue.path.length ? `${issue.path.join(".")}: ` : ""}${issue.message}`,
        );

    let duplicateReason: string | undefined;
    if (candidate.slug) {
      if (existing.some((item) => item.slug === candidate.slug))
        duplicateReason = `Slug "${candidate.slug}" already exists`;
      else if (seenSlugs.has(candidate.slug))
        duplicateReason = `Duplicate slug "${candidate.slug}" in file`;
      seenSlugs.add(candidate.slug);
    }

    const status = errors.length > 0 ? "invalid" : duplicateReason ? "duplicate" : "valid";
    return {
      index,
      nameMy: candidate.nameMy,
      nameEn: text(row.data.nameEn),
      slug: candidate.slug,
      status,
      errors,
      duplicateReason,
      input: status === "valid" && parsed.success ? parsed.data : null,
    };
  });
}
