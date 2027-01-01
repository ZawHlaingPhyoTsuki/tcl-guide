ALTER TABLE "place" ADD COLUMN "logoUrl" text;--> statement-breakpoint
UPDATE "place"
SET "logoUrl" = "photos"[1],
    "photos" = COALESCE("photos"[2:array_length("photos", 1)], '{}')
WHERE "logoUrl" IS NULL AND COALESCE(array_length("photos", 1), 0) > 0;
