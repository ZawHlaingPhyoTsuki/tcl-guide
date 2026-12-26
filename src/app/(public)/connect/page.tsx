import type { Metadata } from "next";

import { PageHeader } from "@/components/page-header";
import { PublicFooter } from "@/components/public-footer";
import { ConnectTabs } from "@/features/connect/components/connect-tabs";
import { CopyUrl } from "@/features/connect/components/copy-url";
import { getDictionary } from "@/i18n/get-dictionary";

const MCP_URL = "https://tcl-guide.vercel.app/api/mcp";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getDictionary();
  return { title: t.connect.metaTitle, description: t.connect.metaDescription };
}

export default async function ConnectPage() {
  const t = await getDictionary();
  const c = t.connect;

  const apps = (["chatgpt", "claude", "gemini"] as const).map((key) => {
    const app = c[key];
    return {
      name: app.name,
      support: app.support,
      steps: app.steps.map((step, i) => ({
        ...step,
        alt: c.screenshotAlt(app.name, i + 1),
        image: `/connect/${key}-step-${i + 1}.${key === "chatgpt" ? "png" : "svg"}`,
      })),
    };
  });

  return (
    <>
      <PageHeader title={c.title}>{c.intro}</PageHeader>

      <div className="mx-auto max-w-6xl px-4 py-12 sm:py-16">
        <section className="max-w-3xl">
          <p className="text-sm font-semibold">{c.urlLabel}</p>
          <div className="mt-3">
            <CopyUrl url={MCP_URL} copyLabel={c.copy} copiedLabel={c.copied} />
          </div>
          <p className="mt-3 text-sm text-muted-foreground">
            <span className="font-medium text-foreground">{c.authLabel}:</span> {c.authNone}
          </p>
        </section>

        <section className="mt-10" aria-label={c.stepsLabel}>
          <ConnectTabs stepsLabel={c.stepsLabel} planLabel={c.planLabel} apps={apps} />
        </section>

        <section className="mt-12 grid gap-6 lg:grid-cols-2">
          <div className="rounded-2xl border bg-card p-6">
            <h2 className="text-lg font-semibold">{c.examplesTitle}</h2>
            <ul className="mt-4 space-y-3">
              {c.examples.map((q) => (
                <li key={q} className="flex gap-3 text-sm leading-relaxed text-muted-foreground">
                  <span aria-hidden className="mt-1.5 size-1.5 shrink-0 rounded-full bg-primary" />
                  <span>{q}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border border-dashed bg-card p-6">
            <h2 className="text-lg font-semibold">{c.troubleTitle}</h2>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{c.troubleBody}</p>
          </div>
        </section>
      </div>

      <PublicFooter />
    </>
  );
}
