import { desc, eq } from "drizzle-orm";

import { requireAdmin } from "@/features/auth/admin-session";
import { db } from "@/lib/db";
import { adminMcpAuditLog, deliveryServices, places, user } from "@/lib/db/schema";

export type McpAuditRow = {
  id: string;
  tool: string;
  placeId: string | null;
  placeNameMy: string | null;
  placeNameEn: string | null;
  deliveryServiceId: string | null;
  deliveryServiceName: string | null;
  deliveryServiceSlug: string | null;
  userId: string;
  userName: string | null;
  userEmail: string | null;
  oauthClientId: string | null;
  createdAt: Date;
};

export async function listMcpAuditLogs(): Promise<McpAuditRow[]> {
  await requireAdmin();
  return db
    .select({
      id: adminMcpAuditLog.id,
      tool: adminMcpAuditLog.tool,
      placeId: adminMcpAuditLog.placeId,
      placeNameMy: places.nameMy,
      placeNameEn: places.nameEn,
      deliveryServiceId: adminMcpAuditLog.deliveryServiceId,
      deliveryServiceName: deliveryServices.name,
      deliveryServiceSlug: deliveryServices.slug,
      userId: adminMcpAuditLog.userId,
      userName: user.name,
      userEmail: user.email,
      oauthClientId: adminMcpAuditLog.oauthClientId,
      createdAt: adminMcpAuditLog.createdAt,
    })
    .from(adminMcpAuditLog)
    .leftJoin(places, eq(adminMcpAuditLog.placeId, places.id))
    .leftJoin(deliveryServices, eq(adminMcpAuditLog.deliveryServiceId, deliveryServices.id))
    .leftJoin(user, eq(adminMcpAuditLog.userId, user.id))
    .orderBy(desc(adminMcpAuditLog.createdAt));
}

export type McpAuditDetail = McpAuditRow & {
  before: unknown;
  after: unknown;
};

export async function getMcpAuditLog(id: string): Promise<McpAuditDetail | null> {
  await requireAdmin();
  const [row] = await db
    .select({
      id: adminMcpAuditLog.id,
      tool: adminMcpAuditLog.tool,
      placeId: adminMcpAuditLog.placeId,
      placeNameMy: places.nameMy,
      placeNameEn: places.nameEn,
      deliveryServiceId: adminMcpAuditLog.deliveryServiceId,
      deliveryServiceName: deliveryServices.name,
      deliveryServiceSlug: deliveryServices.slug,
      userId: adminMcpAuditLog.userId,
      userName: user.name,
      userEmail: user.email,
      oauthClientId: adminMcpAuditLog.oauthClientId,
      before: adminMcpAuditLog.before,
      after: adminMcpAuditLog.after,
      createdAt: adminMcpAuditLog.createdAt,
    })
    .from(adminMcpAuditLog)
    .leftJoin(places, eq(adminMcpAuditLog.placeId, places.id))
    .leftJoin(deliveryServices, eq(adminMcpAuditLog.deliveryServiceId, deliveryServices.id))
    .leftJoin(user, eq(adminMcpAuditLog.userId, user.id))
    .where(eq(adminMcpAuditLog.id, id));
  return row ?? null;
}
