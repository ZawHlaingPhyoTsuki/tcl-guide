import { z } from "zod";

export const deliveryServiceSlugSchema = z
  .string()
  .trim()
  .toLowerCase()
  .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "lowercase letters, numbers and hyphens only");

function isHttpsUrl(value: string): boolean {
  try {
    return new URL(value).protocol === "https:";
  } catch {
    return false;
  }
}

const trimmedText = z.string().trim();
const clearableText = z
  .string()
  .trim()
  .optional()
  .nullable()
  .transform((value) => (value === null ? null : value || undefined));

const clearableHttpsUrl = z
  .string()
  .trim()
  .optional()
  .nullable()
  .refine(
    (value) => value === undefined || value === null || value === "" || isHttpsUrl(value),
    "Enter a valid URL starting with https://",
  )
  .transform((value) => (value === null ? null : value ? value : undefined));

const operatingHoursSchema = z
  .object({
    days: trimmedText.min(1),
    open: trimmedText.min(1),
    close: trimmedText.min(1),
  })
  .optional();

const inputFields = {
  name: trimmedText.min(1),
  slug: deliveryServiceSlugSchema.optional(),
  descriptionMy: clearableText,
  descriptionEn: clearableText,
  servicesMy: z.array(trimmedText.min(1)).optional(),
  servicesEn: z.array(trimmedText.min(1)).optional(),
  phoneNumbers: z.array(trimmedText.min(1)).optional().nullable(),
  address: clearableText,
  operatingHours: operatingHoursSchema.nullable().optional(),
  telegramUrl: clearableHttpsUrl,
  telegramChannelUrl: clearableHttpsUrl,
  paymentInfoMy: clearableText,
  paymentInfoEn: clearableText,
  coverage: clearableText,
  imageUrl: z
    .string()
    .trim()
    .optional()
    .nullable()
    .refine(
      (value) => value === undefined || value === null || value === "" || isHttpsUrl(value),
      "Enter a valid image URL starting with https://",
    )
    .transform((value) => (value === null ? null : value ? value : undefined)),
  isActive: z.boolean().optional(),
};

function hasAnyService(value: { servicesMy?: string[]; servicesEn?: string[] }) {
  return (value.servicesMy?.length ?? 0) > 0 || (value.servicesEn?.length ?? 0) > 0;
}

export const deliveryServiceInputSchema = z.object(inputFields).superRefine((value, ctx) => {
  if (!hasAnyService(value)) {
    ctx.addIssue({ code: "custom", message: "Add at least one service", path: ["servicesMy"] });
  }
});
export const deliveryServiceUpdateSchema = z.object(inputFields).partial();

export type DeliveryServiceInput = z.infer<typeof deliveryServiceInputSchema>;

export const deliveryServiceFormSchema = z.object({
  name: trimmedText.min(1, "Enter a provider name"),
  slug: z
    .string()
    .refine(
      (value) => value.trim() === "" || deliveryServiceSlugSchema.safeParse(value).success,
      "Lowercase letters, numbers and hyphens only",
    ),
  descriptionMy: z.string(),
  descriptionEn: z.string(),
  servicesMyText: z.string(),
  servicesEnText: z.string(),
  phoneNumbersText: z.string(),
  address: z.string(),
  operatingDays: z.string(),
  operatingOpen: z.string(),
  operatingClose: z.string(),
  telegramUrl: z
    .string()
    .refine(
      (value) => value.trim() === "" || isHttpsUrl(value.trim()),
      "Enter a valid URL starting with https://",
    ),
  telegramChannelUrl: z
    .string()
    .refine(
      (value) => value.trim() === "" || isHttpsUrl(value.trim()),
      "Enter a valid URL starting with https://",
    ),
  paymentInfoMy: z.string(),
  paymentInfoEn: z.string(),
  coverage: z.string(),
  isActive: z.boolean(),
});

export type DeliveryServiceFormValues = z.infer<typeof deliveryServiceFormSchema>;

export function parseLines(value: string): string[] {
  return value
    .split(/\r?\n/)
    .map((item) => item.trim())
    .filter(Boolean);
}

export function formatOperatingHours(hours: { days: string; open: string; close: string } | null) {
  if (!hours) return null;
  return `${hours.days}, ${hours.open} – ${hours.close}`;
}
