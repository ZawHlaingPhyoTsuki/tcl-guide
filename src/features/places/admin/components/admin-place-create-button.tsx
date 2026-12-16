"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { useDictionary } from "@/i18n/dictionary-provider";
import type { Area } from "@/features/areas/types/area";
import type { Category } from "@/features/categories/types/category";

import { AdminPlaceForm } from "./admin-place-form";

export function AdminPlaceCreateButton({
  categories,
  areas,
}: {
  categories: Category[];
  areas: Area[];
}) {
  const t = useDictionary();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button onClick={() => setOpen(true)}>{t.adminPlaces.addPlace}</Button>
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent side="right" className="sm:max-w-2xl">
          <SheetHeader>
            <SheetTitle>{t.adminPlaces.addPlace}</SheetTitle>
            <SheetDescription>{t.adminPlaces.sheetDescription}</SheetDescription>
          </SheetHeader>
          <ScrollArea className="min-h-0 flex-1 px-4 pb-6">
            <AdminPlaceForm
              categories={categories}
              areas={areas}
              place={null}
              existingSlugs={[]}
              onSaved={() => {
                setOpen(false);
                router.refresh();
              }}
              onCancel={() => setOpen(false)}
            />
          </ScrollArea>
        </SheetContent>
      </Sheet>
    </>
  );
}
