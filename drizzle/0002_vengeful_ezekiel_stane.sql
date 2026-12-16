ALTER TABLE "place" ADD COLUMN "tiktokUrl" text;--> statement-breakpoint
ALTER TABLE "place" ADD COLUMN "priceMin" integer;--> statement-breakpoint
ALTER TABLE "place" ADD COLUMN "priceMax" integer;--> statement-breakpoint
ALTER TABLE "place" DROP COLUMN "priceNote";--> statement-breakpoint
ALTER TABLE "place" DROP COLUMN "priceLevel";--> statement-breakpoint
DROP TYPE "public"."PriceLevel";