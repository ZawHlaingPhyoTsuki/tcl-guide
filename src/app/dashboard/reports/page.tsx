import { Suspense } from "react";

import {
  AdminReports,
  AdminReportsSkeleton,
} from "@/features/reports/admin/components/admin-reports";
import { listPlaceReports } from "@/features/reports/reports-queries";
import { getDictionary } from "@/i18n/get-dictionary";

async function AdminReportsContent() {
  const reports = await listPlaceReports();
  return <AdminReports reports={reports} />;
}

export default async function AdminReportsPage() {
  const t = await getDictionary();
  return (
    <main className="container mx-auto max-w-4xl px-4 py-6">
      <div className="grid gap-5">
        <div className="grid gap-1 border-b pb-5">
          <p className="text-sm text-muted-foreground">{t.adminReports.kicker}</p>
          <h2 className="text-2xl font-semibold tracking-tight">{t.adminReports.title}</h2>
          <p className="text-sm text-muted-foreground">{t.adminReports.subtitle}</p>
        </div>
        <Suspense fallback={<AdminReportsSkeleton />}>
          <AdminReportsContent />
        </Suspense>
      </div>
    </main>
  );
}
