import { randomUUID } from "node:crypto";
import {
  boolean,
  doublePrecision,
  index,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
} from "drizzle-orm/pg-core";

import type { ReportKind, ReportReason, ReportStatus } from "@/features/reports/reports-schema";

import type { PlaceTag } from "@/features/places/places-constants";

const timestampColumn = (name: string) => timestamp(name, { mode: "date", precision: 3 });
const generatedId = () =>
  text("id")
    .primaryKey()
    .$defaultFn(() => randomUUID());

export const categories = pgTable("category", {
  id: generatedId(),
  slug: text("slug").notNull().unique(),
  nameMy: text("nameMy").notNull(),
  nameEn: text("nameEn"),
  createdAt: timestampColumn("createdAt").notNull().defaultNow(),
  updatedAt: timestampColumn("updatedAt").notNull().defaultNow(),
});

export const areas = pgTable("area", {
  id: generatedId(),
  slug: text("slug").notNull().unique(),
  nameMy: text("nameMy").notNull(),
  nameEn: text("nameEn"),
  sortOrder: integer("sortOrder").notNull().default(0),
  createdAt: timestampColumn("createdAt").notNull().defaultNow(),
  updatedAt: timestampColumn("updatedAt").notNull().defaultNow(),
});

export const places = pgTable(
  "place",
  {
    id: generatedId(),
    slug: text("slug").notNull().unique(),
    nameMy: text("nameMy").notNull(),
    nameEn: text("nameEn"),
    descriptionMy: text("descriptionMy"),
    descriptionEn: text("descriptionEn"),
    categoryId: text("categoryId")
      .notNull()
      .references(() => categories.id, { onDelete: "restrict", onUpdate: "cascade" }),
    areaId: text("areaId").references(() => areas.id, {
      onDelete: "restrict",
      onUpdate: "cascade",
    }),
    addressText: text("addressText"),
    phone: text("phone"),
    phoneSecondary: text("phoneSecondary"),
    facebookUrl: text("facebookUrl"),
    tiktokUrl: text("tiktokUrl"),
    googleMapsUrl: text("googleMapsUrl"),
    telegramHandle: text("telegramHandle"),
    hoursText: text("hoursText"),
    priceMin: integer("priceMin"),
    priceMax: integer("priceMax"),
    tags: text("tags").array().$type<PlaceTag[]>().notNull().default([]),
    latitude: doublePrecision("latitude"),
    longitude: doublePrecision("longitude"),
    photos: text("photos").array().notNull().default([]),
    isActive: boolean("isActive").notNull().default(true),
    createdByAdminId: text("createdByAdminId"),
    createdAt: timestampColumn("createdAt").notNull().defaultNow(),
    updatedAt: timestampColumn("updatedAt").notNull().defaultNow(),
  },
  (table) => [
    index("place_categoryId_idx").on(table.categoryId),
    index("place_isActive_idx").on(table.isActive),
    index("place_areaId_idx").on(table.areaId),
  ],
);

export const placeReports = pgTable(
  "place_report",
  {
    id: generatedId(),
    kind: text("kind").$type<ReportKind>().notNull().default("place_issue"),
    placeId: text("placeId").references(() => places.id, {
      onDelete: "cascade",
      onUpdate: "cascade",
    }),
    placeName: text("placeName"),
    reason: text("reason").$type<ReportReason>(),
    details: text("details").notNull(),
    contact: text("contact"),
    status: text("status").$type<ReportStatus>().notNull().default("pending"),
    ipHash: text("ipHash"),
    createdAt: timestampColumn("createdAt").notNull().defaultNow(),
    resolvedAt: timestampColumn("resolvedAt"),
  },
  (table) => [
    index("place_report_placeId_idx").on(table.placeId),
    index("place_report_status_idx").on(table.status),
    index("place_report_ipHash_createdAt_idx").on(table.ipHash, table.createdAt),
  ],
);

export type DeliveryServiceOperatingHours = {
  days: string;
  open: string;
  close: string;
};

export const deliveryServices = pgTable(
  "delivery_service",
  {
    id: generatedId(),
    name: text("name").notNull(),
    slug: text("slug").notNull().unique(),
    descriptionMy: text("descriptionMy"),
    descriptionEn: text("descriptionEn"),
    servicesMy: text("servicesMy").array().notNull().default([]),
    servicesEn: text("servicesEn").array().notNull().default([]),
    phoneNumbers: text("phoneNumbers").array(),
    address: text("address"),
    operatingHours: jsonb("operatingHours").$type<DeliveryServiceOperatingHours>(),
    telegramUrl: text("telegramUrl"),
    telegramChannelUrl: text("telegramChannelUrl"),
    facebookUrl: text("facebookUrl"),
    tiktokUrl: text("tiktokUrl"),
    googleMapsUrl: text("googleMapsUrl"),
    paymentInfoMy: text("paymentInfoMy"),
    paymentInfoEn: text("paymentInfoEn"),
    coverage: text("coverage"),
    imageUrl: text("imageUrl"),
    isActive: boolean("isActive").notNull().default(true),
    createdAt: timestampColumn("createdAt").notNull().defaultNow(),
    updatedAt: timestampColumn("updatedAt").notNull().defaultNow(),
  },
  (table) => [
    index("delivery_service_isActive_idx").on(table.isActive),
    index("delivery_service_slug_idx").on(table.slug),
  ],
);
