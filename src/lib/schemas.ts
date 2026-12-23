import { z } from "zod";

export const SLUG_PATTERN = /^[a-z0-9]+([_-][a-z0-9]+)*$/;
export const SLUG_MESSAGE = "Lowercase letters, numbers, _ or - only";

const HYPHEN_SLUG_PATTERN = /^[a-z0-9]+(-[a-z0-9]+)*$/;

export const slugSchema = z.string().trim().regex(SLUG_PATTERN, SLUG_MESSAGE);

export const hyphenSlugSchema = z
  .string()
  .trim()
  .toLowerCase()
  .regex(HYPHEN_SLUG_PATTERN, "lowercase letters, numbers and hyphens only");

export const optionalHyphenSlugSchema = z
  .string()
  .refine(
    (value) => value.trim() === "" || hyphenSlugSchema.safeParse(value).success,
    "Lowercase letters, numbers and hyphens only",
  );

export function isHttpsUrl(value: string): boolean {
  try {
    return new URL(value).protocol === "https:";
  } catch {
    return false;
  }
}

export function httpsUrlSchema(message: string) {
  return z.string().trim().refine(isHttpsUrl, message);
}

export function blankOrHttpsUrlSchema(message: string) {
  return z.string().refine((value) => value.trim() === "" || isHttpsUrl(value.trim()), message);
}
