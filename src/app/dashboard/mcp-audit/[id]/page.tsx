import { notFound } from "next/navigation";

import { AdminMcpAuditDetail } from "@/features/admin-mcp/admin/components/admin-mcp-audit-detail";
import { getMcpAuditLog } from "@/features/admin-mcp/audit-queries";
import { getDictionary } from "@/i18n/get-dictionary";

type Props = { params: Promise<{ id: string }> };

export default async function AdminMcpAuditDetailPage({ params }: Props) {
  const { id } = await params;
  const [entry, t] = await Promise.all([getMcpAuditLog(id), getDictionary()]);
  if (!entry) notFound();

  return (
    <main className="container mx-auto max-w-4xl px-4 py-6">
      <div className="grid gap-5">
        <div className="grid gap-1 border-b pb-5">
          <p className="text-sm text-muted-foreground">{t.adminMcpAudit.kicker}</p>
          <h2 className="text-2xl font-semibold tracking-tight">{t.adminMcpAudit.title}</h2>
          <p className="text-sm text-muted-foreground">{t.adminMcpAudit.subtitle}</p>
        </div>
        <AdminMcpAuditDetail entry={entry} />
      </div>
    </main>
  );
}
