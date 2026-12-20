DO $$ BEGIN
  CREATE TYPE "public"."PriceLevel" AS ENUM ('LOW', 'MID', 'HIGH');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "account" (
  "id" text PRIMARY KEY NOT NULL,
  "accountId" text NOT NULL,
  "providerId" text NOT NULL,
  "userId" text NOT NULL,
  "accessToken" text,
  "refreshToken" text,
  "idToken" text,
  "accessTokenExpiresAt" timestamp(3),
  "refreshTokenExpiresAt" timestamp(3),
  "scope" text,
  "password" text,
  "createdAt" timestamp(3) DEFAULT now() NOT NULL,
  "updatedAt" timestamp(3) DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "area" (
  "id" text PRIMARY KEY NOT NULL,
  "slug" text NOT NULL,
  "nameMy" text NOT NULL,
  "nameEn" text,
  "sortOrder" integer DEFAULT 0 NOT NULL,
  "createdAt" timestamp(3) DEFAULT now() NOT NULL,
  "updatedAt" timestamp(3) DEFAULT now() NOT NULL,
  CONSTRAINT "area_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "category" (
  "id" text PRIMARY KEY NOT NULL,
  "slug" text NOT NULL,
  "nameMy" text NOT NULL,
  "nameEn" text,
  "createdAt" timestamp(3) DEFAULT now() NOT NULL,
  "updatedAt" timestamp(3) DEFAULT now() NOT NULL,
  CONSTRAINT "category_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "place" (
  "id" text PRIMARY KEY NOT NULL,
  "slug" text NOT NULL,
  "nameMy" text NOT NULL,
  "nameEn" text,
  "descriptionMy" text,
  "categoryId" text NOT NULL,
  "areaId" text,
  "addressText" text,
  "phone" text,
  "phoneSecondary" text,
  "facebookUrl" text,
  "telegramHandle" text,
  "hoursText" text,
  "priceNote" text,
  "priceLevel" "PriceLevel",
  "tags" text[] DEFAULT '{}' NOT NULL,
  "latitude" double precision,
  "longitude" double precision,
  "photos" text[] DEFAULT '{}' NOT NULL,
  "isActive" boolean DEFAULT true NOT NULL,
  "createdByAdminId" text,
  "createdAt" timestamp(3) DEFAULT now() NOT NULL,
  "updatedAt" timestamp(3) DEFAULT now() NOT NULL,
  CONSTRAINT "place_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "session" (
  "id" text PRIMARY KEY NOT NULL,
  "expiresAt" timestamp(3) NOT NULL,
  "token" text NOT NULL,
  "createdAt" timestamp(3) DEFAULT now() NOT NULL,
  "updatedAt" timestamp(3) DEFAULT now() NOT NULL,
  "ipAddress" text,
  "userAgent" text,
  "userId" text NOT NULL,
  CONSTRAINT "session_token_unique" UNIQUE("token")
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "user" (
  "id" text PRIMARY KEY NOT NULL,
  "name" text NOT NULL,
  "email" text NOT NULL,
  "emailVerified" boolean DEFAULT false NOT NULL,
  "image" text,
  "createdAt" timestamp(3) DEFAULT now() NOT NULL,
  "updatedAt" timestamp(3) DEFAULT now() NOT NULL,
  "role" text DEFAULT 'admin',
  CONSTRAINT "user_email_unique" UNIQUE("email")
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "verification" (
  "id" text PRIMARY KEY NOT NULL,
  "identifier" text NOT NULL,
  "value" text NOT NULL,
  "expiresAt" timestamp(3) NOT NULL,
  "createdAt" timestamp(3) DEFAULT now() NOT NULL,
  "updatedAt" timestamp(3) DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "account" ALTER COLUMN "updatedAt" SET DEFAULT now();
--> statement-breakpoint
ALTER TABLE "area" ALTER COLUMN "updatedAt" SET DEFAULT now();
--> statement-breakpoint
ALTER TABLE "category" ALTER COLUMN "updatedAt" SET DEFAULT now();
--> statement-breakpoint
ALTER TABLE "place" ALTER COLUMN "updatedAt" SET DEFAULT now();
--> statement-breakpoint
ALTER TABLE "place" ALTER COLUMN "photos" SET DEFAULT '{}';
--> statement-breakpoint
ALTER TABLE "session" ALTER COLUMN "updatedAt" SET DEFAULT now();
--> statement-breakpoint
ALTER TABLE "user" ALTER COLUMN "updatedAt" SET DEFAULT now();
--> statement-breakpoint
ALTER TABLE "verification" ALTER COLUMN "updatedAt" SET DEFAULT now();
--> statement-breakpoint
DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conrelid = 'public.account'::regclass
      AND conname IN ('account_userId_fkey', 'account_userId_user_id_fk')
  ) THEN
    ALTER TABLE "account" ADD CONSTRAINT "account_userId_user_id_fk"
      FOREIGN KEY ("userId") REFERENCES "public"."user"("id")
      ON DELETE cascade ON UPDATE no action;
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conrelid = 'public.place'::regclass
      AND conname IN ('place_categoryId_fkey', 'place_categoryId_category_id_fk')
  ) THEN
    ALTER TABLE "place" ADD CONSTRAINT "place_categoryId_category_id_fk"
      FOREIGN KEY ("categoryId") REFERENCES "public"."category"("id")
      ON DELETE restrict ON UPDATE cascade;
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conrelid = 'public.place'::regclass
      AND conname IN ('place_areaId_fkey', 'place_areaId_area_id_fk')
  ) THEN
    ALTER TABLE "place" ADD CONSTRAINT "place_areaId_area_id_fk"
      FOREIGN KEY ("areaId") REFERENCES "public"."area"("id")
      ON DELETE restrict ON UPDATE cascade;
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conrelid = 'public.session'::regclass
      AND conname IN ('session_userId_fkey', 'session_userId_user_id_fk')
  ) THEN
    ALTER TABLE "session" ADD CONSTRAINT "session_userId_user_id_fk"
      FOREIGN KEY ("userId") REFERENCES "public"."user"("id")
      ON DELETE cascade ON UPDATE no action;
  END IF;
END $$;
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "account_userId_idx" ON "account" USING btree ("userId");
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "place_categoryId_idx" ON "place" USING btree ("categoryId");
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "place_isActive_idx" ON "place" USING btree ("isActive");
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "place_areaId_idx" ON "place" USING btree ("areaId");
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "session_userId_idx" ON "session" USING btree ("userId");
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "verification_identifier_idx" ON "verification" USING btree ("identifier");
