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
} from "@/components/ui/dialog";
import { useDictionary } from "@/i18n/dictionary-provider";

import { AdminCategoryForm } from "./admin-category-form";

export function AdminCategoryCreateButton() {
  const t = useDictionary();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button onClick={() => setOpen(true)}>{t.adminCategories.addCategory}</Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t.adminCategories.addCategory}</DialogTitle>
            <DialogDescription>{t.adminCategories.sheetDescription}</DialogDescription>
          </DialogHeader>
          <AdminCategoryForm
            category={null}
            onSaved={() => {
              setOpen(false);
              router.refresh();
            }}
            onCancel={() => setOpen(false)}
          />
        </DialogContent>
      </Dialog>
    </>
  );
}
