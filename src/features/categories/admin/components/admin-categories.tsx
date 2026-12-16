"use client";

import { useEffect, useState } from "react";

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
  ItemTitle,
} from "@/components/ui/item";
import { Skeleton } from "@/components/ui/skeleton";
import { TagIcon } from "lucide-react";
import { useDictionary } from "@/i18n/dictionary-provider";

import { deleteCategory } from "../../categories-actions";
import { AdminCategoryForm } from "./admin-category-form";
import type { AdminCategory } from "../../types/category";

export function AdminCategories({ initialCategories }: { initialCategories: AdminCategory[] }) {
  const t = useDictionary();
  const [categories, setCategories] = useState(initialCategories);
  const [editing, setEditing] = useState<AdminCategory | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<string | null>(null);

  useEffect(() => {
    // oxlint-disable-next-line react/set-state-in-effect -- sync refreshed server data
    setCategories(initialCategories);
  }, [initialCategories]);

  function savedCategory(saved: AdminCategory) {
    setCategories((current) => current.map((item) => (item.id === saved.id ? saved : item)));
    setEditing(null);
  }

  async function remove(category: AdminCategory) {
    setError(null);
    setBusy(category.id);
    try {
      await deleteCategory(category.id);
      setCategories((current) => current.filter((item) => item.id !== category.id));
      setDeleting(null);
    } catch (requestError) {
      setError(
        requestError instanceof Error ? requestError.message : t.adminCategories.errorDelete,
      );
    } finally {
      setBusy(null);
    }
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
            <DialogTitle>
              {editing ? t.adminCategories.editCategory(editing.nameMy) : ""}
            </DialogTitle>
            <DialogDescription>{t.adminCategories.sheetDescription}</DialogDescription>
          </DialogHeader>
          {editing ? (
            <AdminCategoryForm
              key={editing.id}
              category={editing}
              onSaved={savedCategory}
              onCancel={() => setEditing(null)}
            />
          ) : null}
        </DialogContent>
      </Dialog>
      {error ? (
        <p role="alert" className="text-destructive text-xs">
          {error}
        </p>
      ) : null}
      {categories.length === 0 ? (
        <Empty className="border border-dashed">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <TagIcon />
            </EmptyMedia>
            <EmptyTitle>{t.adminCategories.emptyTitle}</EmptyTitle>
            <EmptyDescription>{t.adminCategories.emptyBody}</EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <ItemGroup>
          {categories.map((category) => (
            <Item
              key={category.id}
              size="sm"
              variant="outline"
              className="bg-card hover:bg-muted/30"
            >
              <ItemContent>
                <ItemTitle>
                  {category.nameMy}
                  {category.nameEn ? (
                    <span className="text-muted-foreground">{category.nameEn}</span>
                  ) : null}
                </ItemTitle>
                <ItemDescription>?category={category.slug}</ItemDescription>
              </ItemContent>
              <ItemActions>
                <Badge variant="outline" className="tabular-nums">
                  {category.placeCount} {t.adminCategories.countUnit(category.placeCount)}
                </Badge>
                <Button size="sm" variant="outline" onClick={() => setEditing(category)}>
                  {t.adminCategories.edit}
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  disabled={category.placeCount > 0 || busy === category.id}
                  title={category.placeCount > 0 ? t.adminCategories.moveBlocked : undefined}
                  onClick={() => setDeleting(category.id)}
                >
                  {busy === category.id ? t.adminCategories.deleting : t.adminCategories.delete}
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
            <DialogTitle>{t.adminCategories.deleteTitle}</DialogTitle>
            <DialogDescription>{t.adminCategories.deleteBody}</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleting(null)}>
              {t.adminCategories.keepCategory}
            </Button>
            <Button
              variant="destructive"
              disabled={!deleting || busy === deleting}
              onClick={() => {
                const category = categories.find((item) => item.id === deleting);
                if (category) void remove(category);
              }}
            >
              {deleting && busy === deleting
                ? t.adminCategories.deleting
                : t.adminCategories.deleteConfirm}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export function AdminCategoriesSkeleton() {
  return (
    <div
      className="grid gap-2"
      aria-busy="true"
      aria-label={useDictionary().adminCategories.loading}
    >
      {[0, 1, 2].map((item) => (
        <Skeleton key={item} className="h-16 w-full" />
      ))}
    </div>
  );
}
