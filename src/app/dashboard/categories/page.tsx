import { Suspense } from "react";

import {
  AdminCategories,
  AdminCategoriesSkeleton,
} from "@/features/categories/admin/components/admin-categories";
import { AdminCategoryCreateButton } from "@/features/categories/admin/components/admin-category-create-button";
import { AdminCategoryImportDialog } from "@/features/categories/admin/components/admin-category-import-dialog";
import { getAdminCategories } from "@/features/categories/categories-queries";
import { getDictionary } from "@/i18n/get-dictionary";

async function AdminCategoriesContent() {
  const categories = await getAdminCategories();
  return <AdminCategories initialCategories={categories} />;
}

export default async function AdminCategoriesPage() {
  const t = await getDictionary();
  return (
    <main className="container mx-auto max-w-4xl px-4 py-6">
      <div className="grid gap-5">
        <div className="flex flex-col gap-4 border-b pb-5 sm:flex-row sm:items-end sm:justify-between">
          <div className="grid gap-1">
            <p className="text-sm text-muted-foreground">{t.adminCategories.kicker}</p>
            <h2 className="text-2xl font-semibold tracking-tight">{t.adminCategories.title}</h2>
            <p className="text-sm text-muted-foreground">{t.adminCategories.subtitle}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <AdminCategoryImportDialog />
            <AdminCategoryCreateButton />
          </div>
        </div>
        <Suspense fallback={<AdminCategoriesSkeleton />}>
          <AdminCategoriesContent />
        </Suspense>
      </div>
    </main>
  );
}
