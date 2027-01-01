"use client";

import { useEffect, useMemo, useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemTitle,
} from "@/components/ui/item";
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
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { MapPinIcon, SearchIcon } from "lucide-react";

import { deletePlace, updatePlace } from "../../places-actions";
import { AdminPlaceForm } from "./admin-place-form";
import { PhotoPreviewDialog } from "../../components/photo-preview-dialog";
import type { Category } from "@/features/categories/types/category";
import type { Area } from "@/features/areas/types/area";

import type { Place } from "../../types/place";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useDictionary, useLocale } from "@/i18n/dictionary-provider";
import { displayName } from "@/i18n/display-name";

export function AdminPlaces({
  initialPlaces,
  categories,
  areas,
}: {
  initialPlaces: Place[];
  categories: Category[];
  areas: Area[];
}) {
  const [places, setPlaces] = useState(initialPlaces);
  const [editing, setEditing] = useState<Place | null>(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [areaFilter, setAreaFilter] = useState("all");
  const [error, setError] = useState<string | null>(null);
  const [isUpdating, setIsUpdating] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [preview, setPreview] = useState<{
    photos: string[];
    name: string;
    index: number;
  } | null>(null);
  const t = useDictionary();
  const locale = useLocale();

  useEffect(() => {
    // oxlint-disable-next-line react/set-state-in-effect -- sync refreshed server data
    setPlaces(initialPlaces);
  }, [initialPlaces]);

  const filteredPlaces = useMemo(() => {
    const query = search.trim().toLocaleLowerCase();
    return places.filter((place) => {
      const matchesQuery =
        !query ||
        [place.nameMy, place.nameEn, place.area?.nameMy, place.addressText].some((value) =>
          value?.toLocaleLowerCase().includes(query),
        );
      const matchesStatus =
        statusFilter === "all" || (statusFilter === "published" ? place.isActive : !place.isActive);
      const matchesCategory = categoryFilter === "all" || place.categoryId === categoryFilter;
      const matchesArea = areaFilter === "all" || place.area?.id === areaFilter;
      return matchesQuery && matchesStatus && matchesCategory && matchesArea;
    });
  }, [places, search, statusFilter, categoryFilter, areaFilter]);

  function savedPlace(saved: Place) {
    setPlaces((current) => {
      const exists = current.some((place) => place.id === saved.id);
      return exists
        ? current.map((place) => (place.id === saved.id ? saved : place))
        : [saved, ...current];
    });
    setEditing(null);
  }

  async function toggleActive(place: Place) {
    setError(null);
    setIsUpdating(place.id);
    try {
      const saved = await updatePlace(place.id, { isActive: !place.isActive });
      setPlaces((current) => current.map((item) => (item.id === saved.id ? saved : item)));
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : t.adminPlaces.errorUpdate);
    } finally {
      setIsUpdating(null);
    }
  }

  async function remove(place: Place) {
    setError(null);
    setIsUpdating(place.id);
    try {
      await deletePlace(place.id);
      setPlaces((current) => current.filter((item) => item.id !== place.id));
      setDeleting(null);
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : t.adminPlaces.errorDelete);
    } finally {
      setIsUpdating(null);
    }
  }

  const statusOptions = [
    { value: "all", label: t.adminPlaces.allStatuses },
    { value: "published", label: t.adminPlaces.published },
    { value: "hidden", label: t.adminPlaces.hidden },
  ];
  const categoryOptions = [
    { value: "all", label: t.adminPlaces.allCategories },
    ...categories.map((category) => ({
      value: category.id,
      label: displayName(category.nameMy, category.nameEn, locale),
    })),
  ];
  const areaOptions = [
    { value: "all", label: t.adminPlaces.allAreas },
    ...areas.map((area) => ({
      value: area.id,
      label: displayName(area.nameMy, area.nameEn, locale),
    })),
  ];
  const hasFilters =
    search.trim() || statusFilter !== "all" || categoryFilter !== "all" || areaFilter !== "all";

  return (
    <div className="grid gap-4">
      <Dialog
        open={Boolean(editing)}
        onOpenChange={(open) => {
          if (!open) setEditing(null);
        }}
      >
        <DialogContent className="max-h-[calc(100dvh-2rem)] gap-0 overflow-hidden p-0 sm:max-w-2xl">
          <DialogHeader className="border-b px-6 py-4">
            <DialogTitle>
              {editing
                ? t.adminPlaces.editPlace(displayName(editing.nameMy, editing.nameEn, locale))
                : ""}
            </DialogTitle>
            <DialogDescription>{t.adminPlaces.sheetDescription}</DialogDescription>
          </DialogHeader>
          <ScrollArea className="max-h-[calc(100dvh-10rem)] px-6 py-4">
            {editing ? (
              <AdminPlaceForm
                key={editing.id}
                categories={categories}
                areas={areas}
                place={editing}
                existingSlugs={places
                  .filter((item) => item.id !== editing.id)
                  .map((item) => item.slug)}
                onSaved={savedPlace}
                onCancel={() => setEditing(null)}
              />
            ) : null}
          </ScrollArea>
        </DialogContent>
      </Dialog>
      <div className="grid gap-3">
        <div className="grid gap-1">
          <label htmlFor="place-search" className="text-sm font-medium">
            {t.adminPlaces.findLabel}
          </label>
          <p className="text-xs text-muted-foreground">{t.adminPlaces.findHint}</p>
          <p className="text-xs text-muted-foreground tabular-nums">
            {hasFilters
              ? t.adminPlaces.countFiltered(filteredPlaces.length, places.length)
              : t.adminPlaces.countAll(places.length)}
          </p>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Input
            id="place-search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder={t.adminPlaces.searchPlaceholder}
          />
          <Select
            items={statusOptions}
            value={statusFilter}
            onValueChange={(value) => setStatusFilter(value ?? "all")}
          >
            <SelectTrigger className="w-full" aria-label={t.adminPlaces.allStatuses}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent alignItemWithTrigger={false}>
              {statusOptions.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select
            items={categoryOptions}
            value={categoryFilter}
            onValueChange={(value) => setCategoryFilter(value ?? "all")}
          >
            <SelectTrigger className="w-full" aria-label={t.adminPlaces.allCategories}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent alignItemWithTrigger={false}>
              {categoryOptions.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select
            items={areaOptions}
            value={areaFilter}
            onValueChange={(value) => setAreaFilter(value ?? "all")}
          >
            <SelectTrigger className="w-full" aria-label={t.adminPlaces.allAreas}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent alignItemWithTrigger={false}>
              {areaOptions.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
      {error ? (
        <p role="alert" className="text-xs text-destructive">
          {error}
        </p>
      ) : null}
      {places.length === 0 ? (
        <Empty className="border border-dashed">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <MapPinIcon />
            </EmptyMedia>
            <EmptyTitle>{t.adminPlaces.emptyTitle}</EmptyTitle>
            <EmptyDescription>{t.adminPlaces.emptyBody}</EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : filteredPlaces.length === 0 ? (
        <Empty className="border border-dashed">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <SearchIcon />
            </EmptyMedia>
            <EmptyTitle>{t.adminPlaces.noMatchTitle}</EmptyTitle>
            <EmptyDescription>{t.adminPlaces.noMatchBody}</EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <ItemGroup>
          {filteredPlaces.map((place) => (
            <Item
              key={place.id}
              size="sm"
              variant="outline"
              className="bg-card sm:flex-nowrap hover:bg-muted/30"
            >
              {(place.logoUrl ?? place.photos[0]) ? (
                <ItemMedia variant="image">
                  <button
                    type="button"
                    onClick={() =>
                      setPreview({
                        photos: place.photos.length > 0 ? place.photos : [place.logoUrl!],
                        name: displayName(place.nameMy, place.nameEn, locale),
                        index: 0,
                      })
                    }
                    aria-label={t.adminPlaces.viewPhotos(
                      displayName(place.nameMy, place.nameEn, locale),
                    )}
                    className="block size-full cursor-zoom-in"
                  >
                    {/* oxlint-disable-next-line nextjs/no-img-element -- external/storage URL */}
                    <img src={(place.logoUrl ?? place.photos[0])!} alt="" />
                  </button>
                </ItemMedia>
              ) : null}
              {place.photos.length > 0 ? (
                <span className="text-xs text-muted-foreground tabular-nums">
                  {place.photos.length}
                </span>
              ) : null}
              <ItemContent className="min-w-0">
                <ItemTitle>
                  {displayName(place.nameMy, place.nameEn, locale)}
                  {locale === "my" &&
                  place.nameEn &&
                  place.nameEn !== displayName(place.nameMy, place.nameEn, locale) ? (
                    <span className="text-muted-foreground">{place.nameEn}</span>
                  ) : null}
                  {locale === "en" &&
                  place.nameMy &&
                  place.nameMy !== displayName(place.nameMy, place.nameEn, locale) ? (
                    <span className="text-muted-foreground">{place.nameMy}</span>
                  ) : null}
                </ItemTitle>
                <ItemDescription>
                  {displayName(place.category.nameMy, place.category.nameEn, locale)}
                  {place.area
                    ? ` · ${displayName(place.area.nameMy, place.area.nameEn, locale)}`
                    : ""}
                </ItemDescription>
              </ItemContent>
              <ItemActions className="max-sm:basis-full max-sm:justify-end">
                <Badge variant={place.isActive ? "default" : "outline"}>
                  {place.isActive ? t.adminPlaces.published : t.adminPlaces.hidden}
                </Badge>
                <Button size="sm" variant="outline" onClick={() => setEditing(place)}>
                  {t.adminPlaces.edit}
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  disabled={isUpdating === place.id}
                  onClick={() => toggleActive(place)}
                >
                  {isUpdating === place.id
                    ? t.adminPlaces.updating
                    : place.isActive
                      ? t.adminPlaces.hide
                      : t.adminPlaces.publish}
                </Button>
                <Button size="sm" variant="ghost" onClick={() => setDeleting(place.id)}>
                  {t.adminPlaces.delete}
                </Button>
              </ItemActions>
            </Item>
          ))}
        </ItemGroup>
      )}
      <Dialog
        open={Boolean(deleting)}
        onOpenChange={(open) => {
          if (!open) setDeleting(null);
        }}
      >
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{t.adminPlaces.deleteTitle}</DialogTitle>
            <DialogDescription>{t.adminPlaces.deleteBody}</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleting(null)}>
              {t.adminPlaces.keepPlace}
            </Button>
            <Button
              variant="destructive"
              disabled={!deleting || isUpdating === deleting}
              onClick={() => {
                const place = places.find((item) => item.id === deleting);
                if (place) void remove(place);
              }}
            >
              {deleting && isUpdating === deleting
                ? t.adminPlaces.deleting
                : t.adminPlaces.deleteConfirm}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <PhotoPreviewDialog
        photos={preview?.photos ?? []}
        index={preview?.index ?? 0}
        placeName={preview?.name ?? ""}
        open={preview !== null}
        onOpenChange={(open) => {
          if (!open) setPreview(null);
        }}
        onIndexChange={(index) =>
          setPreview((current) => (current ? { ...current, index } : current))
        }
      />
    </div>
  );
}

export function AdminPlacesSkeleton() {
  const t = useDictionary();
  return (
    <div className="grid gap-2" aria-busy="true" aria-label={t.adminPlaces.loading}>
      {[0, 1, 2].map((item) => (
        <Skeleton key={item} className="h-20 w-full" />
      ))}
    </div>
  );
}
