import { z } from "zod";

export const REPORT_REASONS = [
  "wrong_location",
  "wrong_hours",
  "closed",
  "wrong_contact",
  "wrong_info",
  "other",
] as const;

export type ReportReason = (typeof REPORT_REASONS)[number];

export const REPORT_STATUSES = ["pending", "resolved", "dismissed"] as const;
export type ReportStatus = (typeof REPORT_STATUSES)[number];

export const createReportSchema = z.object({
  placeId: z.string().min(1),
  reason: z.enum(REPORT_REASONS),
  details: z.string().trim().min(10, "Please add a bit more detail").max(1000),
  contact: z.string().trim().max(200).optional(),
  // Honeypot: bots fill it, humans never see it.
  website: z.string().max(0).optional(),
});

export type CreateReportInput = z.infer<typeof createReportSchema>;
