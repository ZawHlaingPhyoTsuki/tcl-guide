"use client";

import type { ReactNode } from "react";
import { Grid3x3, Info, MapPin } from "lucide-react";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const icons = { photos: Grid3x3, map: MapPin, info: Info };

export function PlaceProfileTabs({
  tabs,
}: {
  tabs: { id: keyof typeof icons; label: string; content: ReactNode }[];
}) {
  return (
    <Tabs defaultValue={tabs[0].id} className="gap-3">
      <TabsList variant="line" className="group-data-horizontal/tabs:h-12 w-full border-b">
        {tabs.map(({ id, label }) => {
          const Icon = icons[id];
          return (
            <TabsTrigger key={id} value={id} className="gap-2">
              <Icon className="size-4" aria-hidden />
              {label}
            </TabsTrigger>
          );
        })}
      </TabsList>
      {tabs.map(({ id, content }) => (
        <TabsContent key={id} value={id}>
          {content}
        </TabsContent>
      ))}
    </Tabs>
  );
}
