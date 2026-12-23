ALTER TABLE "place" ADD COLUMN IF NOT EXISTS "descriptionEn" text;
--> statement-breakpoint
ALTER TABLE "delivery_service" ADD COLUMN "phoneNumbers_tmp" text[];
--> statement-breakpoint
UPDATE "delivery_service" SET "phoneNumbers_tmp" = ARRAY(SELECT jsonb_array_elements_text("phoneNumbers")) WHERE "phoneNumbers" IS NOT NULL;
--> statement-breakpoint
ALTER TABLE "delivery_service" DROP COLUMN "phoneNumbers";
--> statement-breakpoint
ALTER TABLE "delivery_service" RENAME COLUMN "phoneNumbers_tmp" TO "phoneNumbers";
--> statement-breakpoint
ALTER TABLE "delivery_service" ADD COLUMN "descriptionMy" text;
--> statement-breakpoint
ALTER TABLE "delivery_service" ADD COLUMN "descriptionEn" text;
--> statement-breakpoint
ALTER TABLE "delivery_service" ADD COLUMN "servicesMy" text[] DEFAULT '{}' NOT NULL;
--> statement-breakpoint
ALTER TABLE "delivery_service" ADD COLUMN "servicesEn" text[] DEFAULT '{}' NOT NULL;
--> statement-breakpoint
ALTER TABLE "delivery_service" ADD COLUMN "paymentInfoMy" text;
--> statement-breakpoint
ALTER TABLE "delivery_service" ADD COLUMN "paymentInfoEn" text;
--> statement-breakpoint
UPDATE "delivery_service" SET
  "descriptionEn" = "description",
  "paymentInfoEn" = "paymentInfo",
  "servicesEn" = COALESCE("services", '{}');
--> statement-breakpoint
ALTER TABLE "delivery_service" DROP COLUMN "description";
--> statement-breakpoint
ALTER TABLE "delivery_service" DROP COLUMN "services";
--> statement-breakpoint
ALTER TABLE "delivery_service" DROP COLUMN "paymentInfo";
