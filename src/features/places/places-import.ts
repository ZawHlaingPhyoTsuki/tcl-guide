import { z } from "zod";

import { placeInputSchema, type PlaceInput } from "./places-schema";

const optionalText = z.string().trim().optional().nullable();
const optionalNumber = z.number().nullable().optional();

const placeImportRowSchema = z.looseObject({
  slug: optionalText,
  nameMy: z.string().trim().min(1, "Name in Myanmar is required"),
  nameEn: optionalText,
  descriptionMy: optionalText,
  descriptionEn: optionalText,
  categoryId: optionalText,
  categorySlug: optionalText,
  areaId: optionalText,
  areaSlug: optionalText,
  addressText: optionalText,
  phone: optionalText,
  phoneSecondary: optionalText,
  facebookUrl: optionalText,
  tiktokUrl: optionalText,
  googleMapsUrl: optionalText,
  telegramHandle: optionalText,
  hoursText: optionalText,
  priceMin: optionalNumber,
  priceMax: optionalNumber,
  tags: z.array(z.string()).optional(),
  latitude: optionalNumber,
  longitude: optionalNumber,
  logoUrl: optionalText,
  photos: z.array(z.string()).optional(),
  isActive: z.boolean().optional(),
});

export type PlaceImportRowInput = z.infer<typeof placeImportRowSchema>;

export type PlaceImportPreviewRow = {
  index: number;
  nameMy: string;
  nameEn: string | null;
  category: string;
  area: string;
  phone: string | null;
  status: "valid" | "duplicate" | "invalid";
  errors: string[];
  duplicateReason?: string;
  input: PlaceInput | null;
};

type Ref = { id: string; slug: string; nameMy: string; nameEn: string | null };
type ExistingPlace = { id: string; slug: string; nameMy: string; areaId: string | null };

function norm(value: string | null | undefined) {
  return (value ?? "").trim().toLowerCase().replace(/\s+/g, " ");
}

function text(value: string | null | undefined) {
  const trimmed = value?.trim();
  return trimmed ? trimmed : null;
}

function resolveRef(
  refs: Ref[],
  id: string | null | undefined,
  slug: string | null | undefined,
  label: string,
): { ref: Ref | null; error?: string } {
  const cleanSlug = text(slug)?.toLowerCase();
  const cleanId = text(id);
  if (cleanSlug) {
    const ref = refs.find((item) => item.slug.toLowerCase() === cleanSlug);
    if (!ref) return { ref: null, error: `${label} slug "${cleanSlug}" not found` };
    return { ref };
  }
  if (cleanId) {
    const ref = refs.find((item) => item.id === cleanId);
    if (!ref) return { ref: null, error: `${label} id "${cleanId}" not found` };
    return { ref };
  }
  return { ref: null, error: `${label} is required` };
}

export function parseImportRows(raw: unknown): PlaceImportRowInput[] | { error: string } {
  if (!Array.isArray(raw)) return { error: "JSON file must contain an array of places" };
  if (raw.length === 0) return { error: "JSON file contains no places" };
  if (raw.length > 200) return { error: "Import is limited to 200 places at a time" };
  return raw as PlaceImportRowInput[];
}

export function previewPlaceImportRows(
  rows: PlaceImportRowInput[],
  refs: {
    categories: Ref[];
    areas: Ref[];
    existingPlaces: ExistingPlace[];
  },
): PlaceImportPreviewRow[] {
  const seenSlugs = new Set<string>();
  const seenNameArea = new Set<string>();

  return rows.map((raw, index) => {
    const row = placeImportRowSchema.safeParse(raw);
    if (!row.success) {
      return {
        index,
        nameMy: typeof raw?.nameMy === "string" ? raw.nameMy : "",
        nameEn: null,
        category: "",
        area: "",
        phone: null,
        status: "invalid",
        errors: row.error.issues.map((issue) => issue.message),
        input: null,
      };
    }
    const value = row.data;
    const errors: string[] = [];

    const category = resolveRef(refs.categories, value.categoryId, value.categorySlug, "Category");
    if (category.error) errors.push(category.error);

    let area: Ref | null = null;
    const cleanAreaSlug = text(value.areaSlug)?.toLowerCase();
    const cleanAreaId = text(value.areaId);
    if (cleanAreaSlug || cleanAreaId) {
      const resolved = resolveRef(refs.areas, value.areaId, value.areaSlug, "Area");
      if (resolved.error) errors.push(resolved.error);
      area = resolved.ref;
    }

    const candidate = {
      slug: text(value.slug)?.toLowerCase(),
      nameMy: value.nameMy.trim(),
      nameEn: text(value.nameEn),
      descriptionMy: text(value.descriptionMy),
      descriptionEn: text(value.descriptionEn),
      categoryId: category.ref?.id ?? "",
      areaId: area?.id ?? null,
      addressText: text(value.addressText),
      phone: text(value.phone),
      phoneSecondary: text(value.phoneSecondary),
      facebookUrl: text(value.facebookUrl),
      tiktokUrl: text(value.tiktokUrl),
      googleMapsUrl: text(value.googleMapsUrl),
      telegramHandle: text(value.telegramHandle),
      hoursText: text(value.hoursText),
      priceMin: value.priceMin ?? null,
      priceMax: value.priceMax ?? null,
      tags: value.tags ?? [],
      latitude: value.latitude ?? null,
      longitude: value.longitude ?? null,
      logoUrl: text(value.logoUrl),
      photos: value.photos ?? [],
      isActive: false,
    };

    const parsed = placeInputSchema.safeParse(candidate);
    if (!parsed.success) {
      for (const issue of parsed.error.issues) {
        const path = issue.path.length ? `${issue.path.join(".")}: ` : "";
        errors.push(`${path}${issue.message}`);
      }
    }

    const nameMy = candidate.nameMy;
    const nameKey = `${norm(nameMy)}::${area?.id ?? ""}`;
    let duplicateReason: string | undefined;
    const explicitSlug = candidate.slug;

    if (explicitSlug) {
      if (refs.existingPlaces.some((place) => place.slug === explicitSlug)) {
        duplicateReason = `Slug "${explicitSlug}" already exists`;
      } else if (seenSlugs.has(explicitSlug)) {
        duplicateReason = `Duplicate slug "${explicitSlug}" in file`;
      }
    }
    if (!duplicateReason) {
      const existing = refs.existingPlaces.find(
        (place) => norm(place.nameMy) === norm(nameMy) && (place.areaId ?? "") === (area?.id ?? ""),
      );
      if (existing) duplicateReason = "Same name and area already exists";
      else if (seenNameArea.has(nameKey)) duplicateReason = "Duplicate name and area in file";
    }

    if (explicitSlug) seenSlugs.add(explicitSlug);
    seenNameArea.add(nameKey);

    const status = errors.length > 0 ? "invalid" : duplicateReason ? "duplicate" : "valid";

    return {
      index,
      nameMy,
      nameEn: candidate.nameEn,
      category: category.ref
        ? (category.ref.nameEn ?? category.ref.nameMy)
        : (text(value.categorySlug) ?? text(value.categoryId) ?? ""),
      area: area
        ? (area.nameEn ?? area.nameMy)
        : (text(value.areaSlug) ?? text(value.areaId) ?? ""),
      phone: candidate.phone,
      status,
      errors,
      duplicateReason,
      input: status === "valid" && parsed.success ? { ...parsed.data, isActive: false } : null,
    };
  });
}
