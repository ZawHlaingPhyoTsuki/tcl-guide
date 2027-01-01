import { CopyUrl } from "@/features/connect/components/copy-url";
import { getDictionary } from "@/i18n/get-dictionary";
import { siteUrl } from "@/lib/site-url";

const ADMIN_MCP_URL = `${siteUrl()}/api/admin/mcp`;

export default async function AdminMcpConnectPage() {
  const t = await getDictionary();
  const c = t.adminMcpConnect;

  return (
    <main className="container mx-auto max-w-4xl px-4 py-6">
      <div className="grid gap-5">
        <div className="grid gap-1 border-b pb-5">
          <p className="text-sm text-muted-foreground">{c.kicker}</p>
          <h2 className="text-2xl font-semibold tracking-tight">{c.title}</h2>
          <p className="text-sm text-muted-foreground">{c.subtitle}</p>
        </div>

        <section className="grid gap-3">
          <p className="text-sm font-semibold">{c.urlLabel}</p>
          <CopyUrl url={ADMIN_MCP_URL} copyLabel={c.copy} copiedLabel={c.copied} />
          <p className="text-sm text-muted-foreground">
            <span className="font-medium text-foreground">{c.authLabel}:</span> {c.authBody}
          </p>
        </section>

        <section className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-2xl border bg-card p-6">
            <h3 className="text-lg font-semibold">{c.howTitle}</h3>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{c.howBody}</p>
          </div>
          <div className="rounded-2xl border bg-card p-6">
            <h3 className="text-lg font-semibold">{c.toolsTitle}</h3>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{c.toolsBody}</p>
          </div>
        </section>

        <div className="rounded-2xl border border-dashed bg-card p-6">
          <h3 className="text-lg font-semibold">{c.noteTitle}</h3>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{c.noteBody}</p>
        </div>
      </div>
    </main>
  );
}
