import { Suspense } from "react";

import {
  AdminDashboard,
  AdminDashboardSkeleton,
} from "@/features/places/admin/components/admin-dashboard";
import { getDictionary } from "@/i18n/get-dictionary";

export default async function Page() {
  const t = await getDictionary();
  return (
    <main className="container mx-auto max-w-4xl px-4 py-6">
      <div className="grid gap-8">
        <section className="grid gap-1 border-b pb-5">
          <p className="text-sm text-muted-foreground">{t.overview.introKicker}</p>
          <h2 className="text-2xl font-semibold tracking-tight">{t.overview.introTitle}</h2>
          <p className="max-w-xl text-sm text-muted-foreground">{t.overview.introBody}</p>
        </section>
        <Suspense fallback={<AdminDashboardSkeleton />}>
          <AdminDashboard />
        </Suspense>
      </div>
    </main>
  );
}
