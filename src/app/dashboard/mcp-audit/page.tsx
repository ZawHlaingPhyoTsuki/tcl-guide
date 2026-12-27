import { Suspense } from "react";

import {
  AdminMcpAudit,
  AdminMcpAuditSkeleton,
} from "@/features/admin-mcp/admin/components/admin-mcp-audit";
import { listMcpAuditLogs } from "@/features/admin-mcp/audit-queries";
import { getDictionary } from "@/i18n/get-dictionary";

async function AdminMcpAuditContent() {
  const entries = await listMcpAuditLogs();
  return <AdminMcpAudit entries={entries} />;
}

export default async function AdminMcpAuditPage() {
  const t = await getDictionary();
  return (
    <main className="container mx-auto max-w-4xl px-4 py-6">
      <div className="grid gap-5">
        <div className="grid gap-1 border-b pb-5">
          <p className="text-sm text-muted-foreground">{t.adminMcpAudit.kicker}</p>
          <h2 className="text-2xl font-semibold tracking-tight">{t.adminMcpAudit.title}</h2>
          <p className="text-sm text-muted-foreground">{t.adminMcpAudit.subtitle}</p>
        </div>
        <Suspense fallback={<AdminMcpAuditSkeleton />}>
          <AdminMcpAuditContent />
        </Suspense>
      </div>
    </main>
  );
}
