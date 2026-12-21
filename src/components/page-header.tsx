import type { ReactNode } from "react";

export function PageHeader({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <section className="border-b bg-muted/30">
      <div className="mx-auto max-w-3xl px-4 py-12 sm:py-16">
        <h1 className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">{title}</h1>
        {children ? (
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground">
            {children}
          </p>
        ) : null}
      </div>
    </section>
  );
}
