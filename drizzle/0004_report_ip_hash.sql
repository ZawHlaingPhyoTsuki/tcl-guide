ALTER TABLE "place_report" ADD COLUMN "ipHash" text;--> statement-breakpoint
CREATE INDEX "place_report_ipHash_createdAt_idx" ON "place_report" USING btree ("ipHash","createdAt");