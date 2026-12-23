CREATE TABLE "delivery_service" (
	"id" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"slug" text NOT NULL,
	"description" text,
	"services" text[] DEFAULT '{}' NOT NULL,
	"phoneNumbers" jsonb,
	"address" text,
	"operatingHours" jsonb,
	"telegramUrl" text,
	"telegramChannelUrl" text,
	"paymentInfo" text,
	"coverage" text,
	"imageUrl" text,
	"isActive" boolean DEFAULT true NOT NULL,
	"createdAt" timestamp (3) DEFAULT now() NOT NULL,
	"updatedAt" timestamp (3) DEFAULT now() NOT NULL,
	CONSTRAINT "delivery_service_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE INDEX "delivery_service_isActive_idx" ON "delivery_service" USING btree ("isActive");--> statement-breakpoint
CREATE INDEX "delivery_service_slug_idx" ON "delivery_service" USING btree ("slug");--> statement-breakpoint
INSERT INTO "delivery_service" (
	"id",
	"name",
	"slug",
	"description",
	"services",
	"phoneNumbers",
	"address",
	"operatingHours",
	"telegramUrl",
	"telegramChannelUrl",
	"paymentInfo",
	"coverage",
	"imageUrl",
	"isActive"
) VALUES (
	'c4f8f7b2-6d8f-4d2b-9b6f-3a2e8d5f1c01',
	'IU Delivery Service',
	'iu-delivery-service',
	'A local delivery and shopping service operating in Tachileik. Customers can request food delivery from different restaurants, shopping assistance, online shopping delivery, and other general errands. The provider advertises more than five years of operating experience and approximately one year of operating a Tachileik branch.',
	ARRAY[
		'Food delivery',
		'Restaurant ordering service',
		'Online shopping delivery',
		'Shopping on behalf of customers',
		'WiFi bill payment',
		'Electricity bill payment'
	],
	'["09 254 152 495", "09 696 186 480"]'::jsonb,
	'မယ်ခေါင် ၃လမ်း၊ ဦးစိုင်းစိုင်းအိမ်ရာ၊ မယ်ခေါင်ရပ်၊ တာချီလိတ်မြို့',
	'{"days":"Daily","open":"7:00 AM","close":"7:00 PM"}'::jsonb,
	'https://t.me/iudeliverytcl',
	'https://t.me/iudeliverytachileik',
	'Advertisements mention both Cash on Delivery and arrangements where riders pay merchants in advance on behalf of customers. Confirm the payment arrangement for each order.',
	'Tachileik',
	NULL,
	true
)
ON CONFLICT ("slug") DO NOTHING;
