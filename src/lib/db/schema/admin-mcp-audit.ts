import { randomUUID } from "node:crypto";
import { index, jsonb, pgTable, text, timestamp } from "drizzle-orm/pg-core";

const timestampColumn = (name: string) => timestamp(name, { mode: "date", precision: 3 });

export const adminMcpAuditLog = pgTable(
  "admin_mcp_audit_log",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => randomUUID()),
    userId: text("user_id").notNull(),
    oauthClientId: text("oauth_client_id"),
    tool: text("tool").notNull(),
    placeId: text("place_id"),
    deliveryServiceId: text("delivery_service_id"),
    before: jsonb("before"),
    after: jsonb("after"),
    createdAt: timestampColumn("created_at").notNull().defaultNow(),
  },
  (table) => [
    index("admin_mcp_audit_log_place_id_idx").on(table.placeId),
    index("admin_mcp_audit_log_delivery_service_id_idx").on(table.deliveryServiceId),
    index("admin_mcp_audit_log_created_at_idx").on(table.createdAt),
  ],
);
