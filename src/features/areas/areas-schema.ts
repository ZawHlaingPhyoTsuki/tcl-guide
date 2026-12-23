import { z } from "zod";

import { slugSchema } from "@/lib/schemas";

export const areaInputSchema = z.object({
  slug: slugSchema,
  nameMy: z.string().trim().min(1),
  nameEn: z.string().trim().optional(),
  sortOrder: z.number().int().min(0).optional(),
});

// Slug is the public filter URL (?area=san-sai), so it never changes.
export const areaUpdateSchema = areaInputSchema.omit({ slug: true });

export const areaIdsSchema = z
  .array(z.string().trim().min(1))
  .min(1)
  .transform((ids) => [...new Set(ids)]);

export type AreaInput = z.infer<typeof areaInputSchema>;
export type AreaUpdate = z.infer<typeof areaUpdateSchema>;

export const areaFormSchema = z.object({
  slug: slugSchema,
  nameMy: z.string().trim().min(1, "Enter a name in Myanmar"),
  nameEn: z.string(),
});

export type AreaFormValues = z.infer<typeof areaFormSchema>;
