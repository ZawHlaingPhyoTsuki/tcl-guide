import { desc, eq } from "drizzle-orm";

import { requireAdmin } from "@/features/auth/admin-session";
import { db } from "@/lib/db";
import { placeReports, places } from "@/lib/db/schema";

import type { ReportKind } from "./reports-schema";

export type PlaceReportRow = {
  id: string;
  kind: ReportKind;
  placeId: string | null;
  placeName: string | null;
  placeNameMy: string | null;
  placeNameEn: string | null;
  reason: string | null;
  details: string;
  contact: string | null;
  status: string;
  createdAt: Date;
  resolvedAt: Date | null;
};

export async function listPlaceReports(): Promise<PlaceReportRow[]> {
  await requireAdmin();
  return db
    .select({
      id: placeReports.id,
      kind: placeReports.kind,
      placeId: placeReports.placeId,
      placeName: placeReports.placeName,
      placeNameMy: places.nameMy,
      placeNameEn: places.nameEn,
      reason: placeReports.reason,
      details: placeReports.details,
      contact: placeReports.contact,
      status: placeReports.status,
      createdAt: placeReports.createdAt,
      resolvedAt: placeReports.resolvedAt,
    })
    .from(placeReports)
    .leftJoin(places, eq(placeReports.placeId, places.id))
    .orderBy(desc(placeReports.createdAt));
}
