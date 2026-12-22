ALTER TABLE "place_report" ALTER COLUMN "placeId" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "place_report" ALTER COLUMN "reason" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "place_report" ADD COLUMN "kind" text DEFAULT 'place_issue' NOT NULL;--> statement-breakpoint
ALTER TABLE "place_report" ADD COLUMN "placeName" text;