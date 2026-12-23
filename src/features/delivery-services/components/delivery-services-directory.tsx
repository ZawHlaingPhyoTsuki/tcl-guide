"use client";

import { useMemo, useState } from "react";
import { Search, X } from "lucide-react";

import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group";
import { useDictionary } from "@/i18n/dictionary-provider";

import type { DeliveryService } from "../types/delivery-service";
import { DeliveryServiceCard } from "./delivery-service-card";

export function DeliveryServicesDirectory({ services }: { services: DeliveryService[] }) {
  const t = useDictionary();
  const [search, setSearch] = useState("");
  const filtered = useMemo(() => {
    const q = search.trim().toLocaleLowerCase();
    if (!q) return services;
    return services.filter((service) => {
      const haystack = [
        service.name,
        service.descriptionMy,
        service.descriptionEn,
        ...service.servicesMy,
        ...service.servicesEn,
      ]
        .filter(Boolean)
        .join(" ")
        .toLocaleLowerCase();
      return haystack.includes(q);
    });
  }, [services, search]);

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-2 border-b-2 border-foreground/15 pb-4">
        <p className="text-sm font-medium text-muted-foreground tabular-nums" aria-live="polite">
          {t.deliveryServices.count(filtered.length)}
        </p>
      </div>

      <div className="mt-5 max-w-xl">
        <InputGroup className="h-11 border-border bg-card">
          <InputGroupAddon align="inline-start">
            <Search aria-hidden />
          </InputGroupAddon>
          <InputGroupInput
            placeholder={t.deliveryServices.searchPlaceholder}
            aria-label={t.deliveryServices.searchPlaceholder}
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="[&::-webkit-search-cancel-button]:hidden"
          />
          {search ? (
            <InputGroupAddon align="inline-end">
              <InputGroupButton
                size="icon-xs"
                aria-label={t.search.clear}
                onClick={() => setSearch("")}
              >
                <X className="size-4" aria-hidden />
              </InputGroupButton>
            </InputGroupAddon>
          ) : null}
        </InputGroup>
      </div>

      <div className="mt-7">
        {filtered.length === 0 ? (
          <Empty className="rounded-2xl border border-dashed">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <Search />
              </EmptyMedia>
              <EmptyTitle>{t.deliveryServices.emptyTitle}</EmptyTitle>
              <EmptyDescription>{t.deliveryServices.emptyBody}</EmptyDescription>
            </EmptyHeader>
          </Empty>
        ) : (
          <ul className="grid list-none grid-cols-1 gap-4 p-0 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((service) => (
              <li key={service.id} className="min-w-0 list-none">
                <DeliveryServiceCard service={service} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  );
}
