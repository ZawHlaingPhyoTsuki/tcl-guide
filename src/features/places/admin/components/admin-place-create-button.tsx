"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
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
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button />}>{t.adminPlaces.addPlace}</DialogTrigger>
      <DialogContent className="max-h-[calc(100dvh-2rem)] gap-0 overflow-hidden p-0 sm:max-w-2xl">
        <DialogHeader className="border-b px-6 py-4">
          <DialogTitle>{t.adminPlaces.addPlace}</DialogTitle>
          <DialogDescription>{t.adminPlaces.sheetDescription}</DialogDescription>
        </DialogHeader>
        <ScrollArea className="max-h-[calc(100dvh-10rem)] px-6 py-4">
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
      </DialogContent>
    </Dialog>
  );
}
