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

export const REPORT_KINDS = ["place_issue", "new_place", "new_delivery_service", "other"] as const;
export type ReportKind = (typeof REPORT_KINDS)[number];

export const REPORT_STATUSES = ["pending", "resolved", "dismissed"] as const;
export type ReportStatus = (typeof REPORT_STATUSES)[number];

const contactSchema = z.string().trim().max(200).optional();
const detailsSchema = z.string().trim().min(10, "Please add a bit more detail").max(1000);
const honeypotSchema = z.string().max(0).optional();

export const createPlaceIssueSchema = z.object({
  kind: z.literal("place_issue").default("place_issue"),
  placeId: z.string().min(1),
  placeName: z.string().trim().max(200).optional(),
  reason: z.enum(REPORT_REASONS),
  details: detailsSchema,
  contact: contactSchema,
  // Honeypot: bots fill it, humans never see it.
  website: honeypotSchema,
});

export type CreatePlaceIssueInput = z.input<typeof createPlaceIssueSchema>;

// Backward-compatible name used by existing place-detail dialog.
export const createReportSchema = createPlaceIssueSchema;
export type CreateReportInput = CreatePlaceIssueInput;

export const createPublicSubmissionSchema = z
  .object({
    kind: z.enum(["new_place", "new_delivery_service", "other"]),
    placeId: z.undefined().optional(),
    placeName: z.string().trim().max(200).optional(),
    reason: z.undefined().optional(),
    details: detailsSchema,
    contact: contactSchema,
    website: honeypotSchema,
  })
  .superRefine((value, ctx) => {
    if ((value.kind === "new_place" || value.kind === "new_delivery_service") && !value.placeName) {
      ctx.addIssue({
        code: "custom",
        path: ["placeName"],
        message:
          value.kind === "new_delivery_service"
            ? "Delivery service name is required"
            : "Place name is required",
      });
    }
  });

export type CreatePublicSubmissionInput = z.infer<typeof createPublicSubmissionSchema>;
