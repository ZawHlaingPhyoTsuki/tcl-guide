"use client";

import { useState } from "react";
import { Plus } from "lucide-react";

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

import type { DeliveryService } from "../../types/delivery-service";
import { AdminDeliveryServiceForm } from "./admin-delivery-service-form";

export function AdminDeliveryServiceCreateButton({
  onSaved,
}: {
  onSaved: (service: DeliveryService) => void;
}) {
  const t = useDictionary();
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button />}>
        <Plus className="size-4" aria-hidden />
        {t.adminDeliveryServices.add}
      </DialogTrigger>
      <DialogContent className="max-h-[calc(100dvh-2rem)] gap-0 overflow-hidden p-0 sm:max-w-2xl">
        <DialogHeader className="border-b px-6 py-4">
          <DialogTitle>{t.adminDeliveryServices.add}</DialogTitle>
          <DialogDescription>{t.adminDeliveryServices.sheetDescription}</DialogDescription>
        </DialogHeader>
        <ScrollArea className="max-h-[calc(100dvh-10rem)] px-6 py-4">
          <AdminDeliveryServiceForm
            service={null}
            onSaved={(service) => {
              onSaved(service);
              setOpen(false);
            }}
            onCancel={() => setOpen(false)}
          />
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}
