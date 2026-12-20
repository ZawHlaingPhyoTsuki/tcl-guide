CREATE TABLE "place_report" (
	"id" text PRIMARY KEY NOT NULL,
	"placeId" text NOT NULL,
	"reason" text NOT NULL,
	"details" text NOT NULL,
	"contact" text,
	"status" text DEFAULT 'pending' NOT NULL,
	"createdAt" timestamp (3) DEFAULT now() NOT NULL,
	"resolvedAt" timestamp (3)
);
--> statement-breakpoint
ALTER TABLE "place_report" ADD CONSTRAINT "place_report_placeId_place_id_fk" FOREIGN KEY ("placeId") REFERENCES "public"."place"("id") ON DELETE cascade ON UPDATE cascade;--> statement-breakpoint
CREATE INDEX "place_report_placeId_idx" ON "place_report" USING btree ("placeId");--> statement-breakpoint
CREATE INDEX "place_report_status_idx" ON "place_report" USING btree ("status");