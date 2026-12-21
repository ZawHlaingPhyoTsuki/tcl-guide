"use client";

import { useEffect, useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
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
  ItemTitle,
} from "@/components/ui/item";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowDownIcon, ArrowUpIcon, MapPinIcon } from "lucide-react";
import { useDictionary } from "@/i18n/dictionary-provider";

import { deleteAreas, updateArea } from "../../areas-actions";
import { AdminAreaForm } from "./admin-area-form";
import type { AdminArea } from "../../types/area";

function byOrder(a: AdminArea, b: AdminArea) {
  return a.sortOrder - b.sortOrder || a.nameMy.localeCompare(b.nameMy);
}

export function AdminAreas({ initialAreas }: { initialAreas: AdminArea[] }) {
  const t = useDictionary();
  const [areas, setAreas] = useState(initialAreas);
  const [editing, setEditing] = useState<AdminArea | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [bulkBusy, setBulkBusy] = useState(false);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [deleting, setDeleting] = useState<string[] | null>(null);

  useEffect(() => {
    // oxlint-disable-next-line react/set-state-in-effect -- sync refreshed server data
    setAreas(initialAreas);
  }, [initialAreas]);

  function savedArea(saved: AdminArea) {
    setAreas((current) =>
      current.map((item) => (item.id === saved.id ? saved : item)).sort(byOrder),
    );
    setEditing(null);
  }

  async function move(area: AdminArea, direction: -1 | 1) {
    const ordered = [...areas].sort(byOrder);
    const index = ordered.findIndex((item) => item.id === area.id);
    const other = ordered[index + direction];
    if (!other) return;
    setError(null);
    setBusy(area.id);
    try {
      // Serial: if a write fails the rest never run, so the order can never
      // half-swap. A pure swap is a no-op when both rows share a sortOrder,
      // so nudge one row upward instead. Only increments, so the >= 0
      // constraint can never trip.
      const tied = area.sortOrder === other.sortOrder;
      const writes =
        tied && direction === 1
          ? [{ id: area.id, nameMy: area.nameMy, sortOrder: area.sortOrder + 1 }]
          : tied
            ? [{ id: other.id, nameMy: other.nameMy, sortOrder: other.sortOrder + 1 }]
            : [
                { id: area.id, nameMy: area.nameMy, sortOrder: other.sortOrder },
                { id: other.id, nameMy: other.nameMy, sortOrder: area.sortOrder },
              ];
      const savedById = new Map<string, AdminArea>();
      for (const write of writes) {
        const saved = await updateArea(write.id, {
          nameMy: write.nameMy,
          sortOrder: write.sortOrder,
        });
        savedById.set(saved.id, saved);
      }
      setAreas((current) => current.map((item) => savedById.get(item.id) ?? item));
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : t.adminAreas.errorReorder);
    } finally {
      setBusy(null);
    }
  }

  async function remove(targets: AdminArea[]) {
    if (targets.length === 0) return;
    const ids = targets.map(({ id }) => id);
    setError(null);
    if (ids.length === 1) setBusy(ids[0]);
    else setBulkBusy(true);
    try {
      const { deletedIds } = await deleteAreas(ids);
      const deleted = new Set(deletedIds);
      setAreas((current) => current.filter((item) => !deleted.has(item.id)));
      setSelected((current) => new Set([...current].filter((id) => !deleted.has(id))));
      setDeleting(null);
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : t.adminAreas.errorDelete);
    } finally {
      setBusy(null);
      setBulkBusy(false);
    }
  }

  function toggleSelected(id: string) {
    setSelected((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  const ordered = [...areas].sort(byOrder);
  const deletableAreas = ordered.filter((area) => area.placeCount === 0);
  const selectedAreas = deletableAreas.filter((area) => selected.has(area.id));
  const allSelected =
    deletableAreas.length > 0 && deletableAreas.every((area) => selected.has(area.id));
  const deletingAreas = deleting ? areas.filter((area) => deleting.includes(area.id)) : [];
  const deletingSingle = deletingAreas.length === 1 ? deletingAreas[0] : null;
  const deleteInProgress = bulkBusy || (deletingSingle ? busy === deletingSingle.id : false);

  function toggleAll() {
    setSelected((current) => {
      const next = new Set(current);
      for (const area of deletableAreas) {
        if (allSelected) next.delete(area.id);
        else next.add(area.id);
      }
      return next;
    });
  }

  return (
    <div className="grid gap-4">
      <Dialog
        open={Boolean(editing)}
        onOpenChange={(open) => {
          if (!open) setEditing(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editing ? t.adminAreas.editArea(editing.nameMy) : ""}</DialogTitle>
            <DialogDescription>{t.adminAreas.sheetDescription}</DialogDescription>
          </DialogHeader>
          {editing ? (
            <AdminAreaForm
              key={editing.id}
              area={editing}
              onSaved={savedArea}
              onCancel={() => setEditing(null)}
            />
          ) : null}
        </DialogContent>
      </Dialog>
      {error ? (
        <p role="alert" className="text-xs text-destructive">
          {error}
        </p>
      ) : null}
      {areas.length === 0 ? (
        <Empty className="border border-dashed">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <MapPinIcon />
            </EmptyMedia>
            <EmptyTitle>{t.adminAreas.emptyTitle}</EmptyTitle>
            <EmptyDescription>{t.adminAreas.emptyBody}</EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label className="inline-flex cursor-pointer items-center gap-2 text-sm">
              <Checkbox
                checked={allSelected}
                disabled={deletableAreas.length === 0 || bulkBusy}
                onCheckedChange={toggleAll}
                aria-label={t.adminAreas.selectAll}
              />
              {allSelected ? t.adminAreas.clearSelection : t.adminAreas.selectAll}
            </label>
            {selectedAreas.length > 0 ? (
              <Button
                size="sm"
                variant="destructive"
                disabled={bulkBusy}
                onClick={() => setDeleting(selectedAreas.map(({ id }) => id))}
              >
                {t.adminAreas.deleteSelected(selectedAreas.length)}
              </Button>
            ) : null}
          </div>
          <ItemGroup>
            {ordered.map((area, index) => (
              <Item
                key={area.id}
                size="sm"
                variant="outline"
                className="bg-card sm:flex-nowrap hover:bg-muted/30"
              >
                <Checkbox
                  checked={selected.has(area.id) && area.placeCount === 0}
                  disabled={area.placeCount > 0 || busy === area.id || bulkBusy}
                  onCheckedChange={() => toggleSelected(area.id)}
                  aria-label={t.adminAreas.selectArea(area.nameMy)}
                />
                <ItemContent className="min-w-0">
                  <ItemTitle>
                    {area.nameMy}
                    {area.nameEn ? (
                      <span className="text-muted-foreground">{area.nameEn}</span>
                    ) : null}
                  </ItemTitle>
                  <ItemDescription>?area={area.slug}</ItemDescription>
                </ItemContent>
                <ItemActions className="max-sm:basis-full max-sm:justify-end">
                  <Badge variant="outline" className="tabular-nums">
                    {area.placeCount} {t.adminAreas.countUnit(area.placeCount)}
                  </Badge>
                  <Button
                    size="icon-sm"
                    variant="outline"
                    disabled={index === 0 || busy === area.id || bulkBusy}
                    aria-label={t.adminAreas.moveUp(area.nameMy)}
                    onClick={() => void move(area, -1)}
                  >
                    <ArrowUpIcon />
                  </Button>
                  <Button
                    size="icon-sm"
                    variant="outline"
                    disabled={index === ordered.length - 1 || busy === area.id || bulkBusy}
                    aria-label={t.adminAreas.moveDown(area.nameMy)}
                    onClick={() => void move(area, 1)}
                  >
                    <ArrowDownIcon />
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={bulkBusy}
                    onClick={() => setEditing(area)}
                  >
                    {t.adminAreas.edit}
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    disabled={area.placeCount > 0 || busy === area.id || bulkBusy}
                    title={area.placeCount > 0 ? t.adminAreas.moveBlocked : undefined}
                    onClick={() => setDeleting([area.id])}
                  >
                    {busy === area.id ? t.adminAreas.deleting : t.adminAreas.delete}
                  </Button>
                </ItemActions>
              </Item>
            ))}
          </ItemGroup>
        </>
      )}
      <Dialog
        open={Boolean(deleting)}
        onOpenChange={(open) => {
          if (!open) setDeleting(null);
        }}
      >
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>
              {deletingSingle
                ? t.adminAreas.deleteTitle
                : t.adminAreas.deleteSelectedTitle(deletingAreas.length)}
            </DialogTitle>
            <DialogDescription>
              {deletingSingle ? t.adminAreas.deleteBody : t.adminAreas.deleteSelectedBody}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleting(null)}>
              {t.adminAreas.keepArea}
            </Button>
            <Button
              variant="destructive"
              disabled={deletingAreas.length === 0 || deleteInProgress}
              onClick={() => void remove(deletingAreas)}
            >
              {deleteInProgress
                ? t.adminAreas.deleting
                : deletingSingle
                  ? t.adminAreas.deleteConfirm
                  : t.adminAreas.deleteSelectedConfirm(deletingAreas.length)}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export function AdminAreasSkeleton() {
  const t = useDictionary();
  return (
    <div className="grid gap-2" aria-busy="true" aria-label={t.adminAreas.loading}>
      {[0, 1, 2].map((item) => (
        <Skeleton key={item} className="h-16 w-full" />
      ))}
    </div>
  );
}
