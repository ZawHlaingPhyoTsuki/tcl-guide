"use client";

import { useEffect, useState } from "react";
import { TruckIcon } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemTitle,
} from "@/components/ui/item";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import { useDictionary, useLocale } from "@/i18n/dictionary-provider";
import { PhotoPreviewDialog } from "@/features/places/components/photo-preview-dialog";

import { deleteDeliveryService, updateDeliveryService } from "../../delivery-services-actions";
import type { DeliveryService } from "../../types/delivery-service";
import { AdminDeliveryServiceForm } from "./admin-delivery-service-form";

export function AdminDeliveryServices({ initialServices }: { initialServices: DeliveryService[] }) {
  const t = useDictionary();
  const locale = useLocale();
  const [services, setServices] = useState(initialServices);
  const [editing, setEditing] = useState<DeliveryService | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [preview, setPreview] = useState<{ photos: string[]; name: string; index: number } | null>(
    null,
  );

  useEffect(() => {
    // oxlint-disable-next-line react/set-state-in-effect -- sync refreshed server data
    setServices(initialServices);
  }, [initialServices]);

  function saved(service: DeliveryService) {
    setServices((current) => {
      const exists = current.some((item) => item.id === service.id);
      return exists
        ? current.map((item) => (item.id === service.id ? service : item))
        : [service, ...current];
    });
    setEditing(null);
  }

  async function toggleActive(service: DeliveryService) {
    setError(null);
    setBusy(service.id);
    try {
      const updated = await updateDeliveryService(service.id, { isActive: !service.isActive });
      setServices((current) => current.map((item) => (item.id === updated.id ? updated : item)));
    } catch (requestError) {
      setError(
        requestError instanceof Error ? requestError.message : t.adminDeliveryServices.errorUpdate,
      );
    } finally {
      setBusy(null);
    }
  }

  async function remove(service: DeliveryService) {
    setError(null);
    setBusy(service.id);
    try {
      await deleteDeliveryService(service.id);
      setServices((current) => current.filter((item) => item.id !== service.id));
      setDeleting(null);
    } catch (requestError) {
      setError(
        requestError instanceof Error ? requestError.message : t.adminDeliveryServices.errorDelete,
      );
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="grid gap-4">
      <p className="text-xs text-muted-foreground tabular-nums">
        {t.adminDeliveryServices.count(services.length)}
      </p>

      <Dialog open={Boolean(editing)} onOpenChange={(open) => !open && setEditing(null)}>
        <DialogContent className="max-h-[calc(100dvh-2rem)] gap-0 overflow-hidden p-0 sm:max-w-2xl">
          <DialogHeader className="border-b px-6 py-4">
            <DialogTitle>{editing ? t.adminDeliveryServices.edit(editing.name) : ""}</DialogTitle>
            <DialogDescription>{t.adminDeliveryServices.sheetDescription}</DialogDescription>
          </DialogHeader>
          <ScrollArea className="max-h-[calc(100dvh-10rem)] px-6 py-4">
            {editing ? (
              <AdminDeliveryServiceForm
                key={editing.id}
                service={editing}
                onSaved={saved}
                onCancel={() => setEditing(null)}
              />
            ) : null}
          </ScrollArea>
        </DialogContent>
      </Dialog>

      {error ? (
        <p role="alert" className="text-destructive text-xs">
          {error}
        </p>
      ) : null}

      {services.length === 0 ? (
        <Empty className="border border-dashed">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <TruckIcon />
            </EmptyMedia>
            <EmptyTitle>{t.adminDeliveryServices.emptyTitle}</EmptyTitle>
            <EmptyDescription>{t.adminDeliveryServices.emptyBody}</EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <ItemGroup>
          {services.map((service) => (
            <Item
              key={service.id}
              size="sm"
              variant="outline"
              className="bg-card sm:flex-nowrap hover:bg-muted/30"
            >
              {service.imageUrl ? (
                <ItemMedia variant="image">
                  <button
                    type="button"
                    onClick={() =>
                      setPreview({ photos: [service.imageUrl!], name: service.name, index: 0 })
                    }
                    aria-label={service.name}
                    className="block size-full cursor-zoom-in"
                  >
                    {/* oxlint-disable-next-line nextjs/no-img-element -- external/storage URL */}
                    <img
                      src={service.imageUrl}
                      alt=""
                      loading="lazy"
                      className="size-full object-cover"
                    />
                  </button>
                </ItemMedia>
              ) : null}
              <ItemContent className="min-w-0">
                <ItemTitle className="min-w-0">
                  <span className="min-w-0 flex-1 truncate">{service.name}</span>
                </ItemTitle>
                <ItemDescription className="line-clamp-2">
                  {(locale === "my" ? service.servicesMy : service.servicesEn).length > 0
                    ? (locale === "my" ? service.servicesMy : service.servicesEn)
                        .slice(0, 3)
                        .join(" · ")
                    : (locale === "my" ? service.servicesEn : service.servicesMy)
                        .slice(0, 3)
                        .join(" · ")}
                </ItemDescription>
              </ItemContent>
              <ItemActions className="ml-auto shrink-0 self-center">
                <Badge variant={service.isActive ? "secondary" : "outline"}>
                  {service.isActive
                    ? t.adminDeliveryServices.active
                    : t.adminDeliveryServices.inactive}
                </Badge>
                <Button size="sm" variant="outline" onClick={() => setEditing(service)}>
                  {t.adminPlaces.edit}
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  disabled={busy === service.id}
                  onClick={() => void toggleActive(service)}
                >
                  {service.isActive
                    ? t.adminDeliveryServices.deactivate
                    : t.adminDeliveryServices.activate}
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  disabled={busy === service.id}
                  onClick={() => setDeleting(service.id)}
                >
                  {t.adminDeliveryServices.delete}
                </Button>
              </ItemActions>
            </Item>
          ))}
        </ItemGroup>
      )}

      <Dialog open={Boolean(deleting)} onOpenChange={(open) => !open && setDeleting(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{t.adminDeliveryServices.deleteTitle}</DialogTitle>
            <DialogDescription>{t.adminDeliveryServices.deleteBody}</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleting(null)}>
              {t.adminDeliveryServices.keep}
            </Button>
            <Button
              variant="destructive"
              disabled={!deleting || busy === deleting}
              onClick={() => {
                const service = services.find((item) => item.id === deleting);
                if (service) void remove(service);
              }}
            >
              {deleting && busy === deleting
                ? t.adminCategories.deleting
                : t.adminDeliveryServices.deleteConfirm}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <PhotoPreviewDialog
        photos={preview?.photos ?? []}
        index={preview?.index ?? 0}
        placeName={preview?.name ?? ""}
        open={preview !== null}
        onOpenChange={(open) => !open && setPreview(null)}
        onIndexChange={(index) => setPreview((current) => (current ? { ...current, index } : null))}
      />
    </div>
  );
}

export function AdminDeliveryServicesSkeleton() {
  return (
    <div className="grid gap-2" aria-busy="true">
      {[0, 1, 2].map((item) => (
        <Skeleton key={item} className="h-16 w-full" />
      ))}
    </div>
  );
}
