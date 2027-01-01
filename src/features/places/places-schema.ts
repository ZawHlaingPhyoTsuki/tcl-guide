import { z } from "zod";

import { hyphenSlugSchema, httpsUrlSchema, optionalHyphenSlugSchema } from "@/lib/schemas";

import { PLACE_TAGS } from "./places-constants";
import { isAllowedGoogleMapsUrl } from "./maps-url";

const telegramHandle = z
  .string()
  .trim()
  .nullable()
  .optional()
  .transform((value) => {
    if (value === null) return null;
    return value?.replace(/^@+/, "").trim() || undefined;
  });

const placeInputFields = {
  slug: hyphenSlugSchema.optional(),
  nameMy: z.string().trim().min(1),
  nameEn: z.string().trim().nullable().optional(),
  descriptionMy: z.string().trim().nullable().optional(),
  descriptionEn: z.string().trim().nullable().optional(),
  categoryId: z.string().min(1),
  areaId: z.string().min(1).nullable().optional(),
  addressText: z.string().trim().nullable().optional(),
  phone: z.string().trim().nullable().optional(),
  phoneSecondary: z.string().trim().nullable().optional(),
  facebookUrl: httpsUrlSchema("Enter a valid Facebook URL starting with https://")
    .nullable()
    .optional(),
  tiktokUrl: httpsUrlSchema("Enter a valid TikTok URL starting with https://")
    .nullable()
    .optional(),
  googleMapsUrl: z
    .string()
    .trim()
    .nullable()
    .optional()
    .refine(
      (value) => value === undefined || value === null || isAllowedGoogleMapsUrl(value),
      "Enter a valid Google Maps URL (https://...)",
    ),
  telegramHandle,
  hoursText: z.string().trim().nullable().optional(),
  priceMin: z.number().int().min(0).nullable().optional(),
  priceMax: z.number().int().min(0).nullable().optional(),
  tags: z.array(z.enum(PLACE_TAGS)).optional(),
  latitude: z.number().min(-90).max(90).nullable().optional(),
  longitude: z.number().min(-180).max(180).nullable().optional(),
  logoUrl: httpsUrlSchema("Enter a valid logo URL starting with https://").nullable().optional(),
  photos: z.array(z.string().url()).optional(),
  isActive: z.boolean().optional(),
};

// Coordinates only make sense as a pair: a place with one but not the other
// would render a map pin in the wrong place (or nowhere at all).
function checkPlaceRules(
  value: {
    latitude?: number | null;
    longitude?: number | null;
    priceMin?: number | null;
    priceMax?: number | null;
  },
  ctx: z.RefinementCtx,
) {
  const hasLat = value.latitude !== undefined && value.latitude !== null;
  const hasLng = value.longitude !== undefined && value.longitude !== null;
  if (hasLat !== hasLng) {
    ctx.addIssue({
      code: "custom",
      message: "Set both latitude and longitude, or neither",
      path: hasLat ? ["longitude"] : ["latitude"],
    });
  }
  if (value.priceMin != null && value.priceMax != null && value.priceMin > value.priceMax) {
    ctx.addIssue({
      code: "custom",
      message: "Min price cannot be greater than max price",
      path: ["priceMin"],
    });
  }
}

export const placeInputSchema = z.object(placeInputFields).superRefine(checkPlaceRules);

// Note: .partial() must run on the unrefined object first; zod v4 rejects
// .partial() on schemas that already carry refinements.
export const placeUpdateSchema = z.object(placeInputFields).partial().superRefine(checkPlaceRules);

export type PlaceInput = z.infer<typeof placeInputSchema>;

export const placeFormSchema = z
  .object({
    nameMy: z.string().trim().min(1, "Enter a name in Myanmar"),
    nameEn: z.string(),
    slug: optionalHyphenSlugSchema,
    descriptionMy: z.string(),
    descriptionEn: z.string(),
    categoryId: z.string().min(1, "Select a category"),
    areaId: z.string(),
    addressText: z.string(),
    phone: z.string(),
    phoneSecondary: z.string(),
    facebookUrl: z.string(),
    tiktokUrl: z.string(),
    googleMapsUrl: z
      .string()
      .refine(
        (value) => value.trim() === "" || isAllowedGoogleMapsUrl(value.trim()),
        "Enter a valid Google Maps URL (https://...)",
      ),
    telegramHandle: z.string(),
    hoursText: z.string(),
    priceMin: z.string(),
    priceMax: z.string(),
    latitude: z.string(),
    longitude: z.string(),
    tags: z.array(z.enum(PLACE_TAGS)),
    isActive: z.boolean(),
  })
  .superRefine((value, ctx) => {
    const latitudeText = value.latitude.trim();
    const longitudeText = value.longitude.trim();
    const hasLat = latitudeText !== "";
    const hasLng = longitudeText !== "";
    if (hasLat !== hasLng) {
      ctx.addIssue({
        code: "custom",
        message: "Set both latitude and longitude, or neither",
        path: hasLat ? ["longitude"] : ["latitude"],
      });
    }
    if (hasLat) {
      const latitude = Number(latitudeText);
      if (!Number.isFinite(latitude) || latitude < -90 || latitude > 90) {
        ctx.addIssue({
          code: "custom",
          message: "Latitude must be a number between -90 and 90",
          path: ["latitude"],
        });
      }
    }
    if (hasLng) {
      const longitude = Number(longitudeText);
      if (!Number.isFinite(longitude) || longitude < -180 || longitude > 180) {
        ctx.addIssue({
          code: "custom",
          message: "Longitude must be a number between -180 and 180",
          path: ["longitude"],
        });
      }
    }
  });

export type PlaceFormValues = z.infer<typeof placeFormSchema>;
