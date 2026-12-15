import { randomUUID } from "node:crypto";
import {
  boolean,
  doublePrecision,
  index,
  integer,
  pgEnum,
  pgTable,
  text,
  timestamp,
} from "drizzle-orm/pg-core";

import type { PlaceTag } from "../../features/places/places-constants";

const timestampColumn = (name: string) => timestamp(name, { mode: "date", precision: 3 });
const generatedId = () =>
  text("id")
    .primaryKey()
    .$defaultFn(() => randomUUID());

export const priceLevel = pgEnum("PriceLevel", ["LOW", "MID", "HIGH"]);

export const user = pgTable("user", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: boolean("emailVerified").notNull().default(false),
  image: text("image"),
  createdAt: timestampColumn("createdAt").notNull().defaultNow(),
  updatedAt: timestampColumn("updatedAt").notNull().defaultNow(),
  role: text("role").notNull().default("user"),
  banned: boolean("banned").default(false),
  banReason: text("banReason"),
  banExpires: timestampColumn("banExpires"),
});

export const session = pgTable(
  "session",
  {
    id: text("id").primaryKey(),
    expiresAt: timestampColumn("expiresAt").notNull(),
    token: text("token").notNull().unique(),
    createdAt: timestampColumn("createdAt").notNull().defaultNow(),
    updatedAt: timestampColumn("updatedAt").notNull().defaultNow(),
    ipAddress: text("ipAddress"),
    userAgent: text("userAgent"),
    userId: text("userId")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    impersonatedBy: text("impersonatedBy"),
  },
  (table) => [index("session_userId_idx").on(table.userId)],
);

export const account = pgTable(
  "account",
  {
    id: text("id").primaryKey(),
    accountId: text("accountId").notNull(),
    providerId: text("providerId").notNull(),
    userId: text("userId")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    accessToken: text("accessToken"),
    refreshToken: text("refreshToken"),
    idToken: text("idToken"),
    accessTokenExpiresAt: timestampColumn("accessTokenExpiresAt"),
    refreshTokenExpiresAt: timestampColumn("refreshTokenExpiresAt"),
    scope: text("scope"),
    password: text("password"),
    createdAt: timestampColumn("createdAt").notNull().defaultNow(),
    updatedAt: timestampColumn("updatedAt").notNull().defaultNow(),
  },
  (table) => [index("account_userId_idx").on(table.userId)],
);

export const verification = pgTable(
  "verification",
  {
    id: text("id").primaryKey(),
    identifier: text("identifier").notNull(),
    value: text("value").notNull(),
    expiresAt: timestampColumn("expiresAt").notNull(),
    createdAt: timestampColumn("createdAt").notNull().defaultNow(),
    updatedAt: timestampColumn("updatedAt").notNull().defaultNow(),
  },
  (table) => [index("verification_identifier_idx").on(table.identifier)],
);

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
    telegramHandle: text("telegramHandle"),
    hoursText: text("hoursText"),
    priceNote: text("priceNote"),
    priceLevel: priceLevel("priceLevel"),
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

export const schema = { user, session, account, verification, categories, areas, places };
