"use client";

import { useState } from "react";

import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

type Step = { title: string; body: string; alt: string; image: string };
type AppContent = { name: string; support: string; steps: Step[] };

type Props = {
  stepsLabel: string;
  planLabel: string;
  apps: AppContent[];
};

export function ConnectTabs({ stepsLabel, planLabel, apps }: Props) {
  const [preview, setPreview] = useState<{ src: string; alt: string } | null>(null);

  return (
    <>
      <Tabs defaultValue={apps[0]?.name ?? "ChatGPT"} className="gap-4">
        <TabsList className="w-full sm:w-fit">
          {apps.map((app) => (
            <TabsTrigger key={app.name} value={app.name} className="px-4">
              {app.name}
            </TabsTrigger>
          ))}
        </TabsList>

        {apps.map((app) => (
          <TabsContent key={app.name} value={app.name}>
            <div className="rounded-2xl border bg-card p-5 sm:p-6">
              <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                {planLabel}
              </p>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{app.support}</p>

              <h3 className="mt-6 text-base font-semibold">{stepsLabel}</h3>
              <ol className="mt-4 space-y-6">
                {app.steps.map((step, i) => {
                  const n = i + 1;
                  return (
                    <li
                      key={n}
                      className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,18rem)] sm:items-start sm:gap-5"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-semibold">
                          <span className="mr-2 inline-grid size-6 place-items-center rounded-full bg-secondary text-xs text-primary tabular-nums">
                            {n}
                          </span>
                          {step.title}
                        </p>
                        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                          {step.body}
                        </p>
                      </div>
                      <figure className="overflow-hidden rounded-xl border bg-muted/30">
                        <button
                          type="button"
                          className="block w-full cursor-zoom-in"
                          onClick={() => setPreview({ src: step.image, alt: step.alt })}
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={step.image}
                            alt={step.alt}
                            width={720}
                            height={480}
                            loading="lazy"
                            className="block h-auto w-full transition-opacity hover:opacity-90"
                          />
                        </button>
                      </figure>
                    </li>
                  );
                })}
              </ol>
            </div>
          </TabsContent>
        ))}
      </Tabs>

      <Dialog open={preview !== null} onOpenChange={(open) => !open && setPreview(null)}>
        <DialogContent className="max-w-[calc(100%-2rem)] p-2 sm:max-w-5xl">
          <DialogTitle className="sr-only">{preview?.alt ?? ""}</DialogTitle>
          {preview ? (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              src={preview.src}
              alt={preview.alt}
              className="block h-auto max-h-[85svh] w-full rounded-lg object-contain"
            />
          ) : null}
        </DialogContent>
      </Dialog>
    </>
  );
}
