import type { Metadata } from "next";
import type { Route } from "next";
import Link from "next/link";
import { ArrowUpRight, Inbox, Mail, MapPin } from "lucide-react";
import { FacebookIcon } from "@/components/icons/facebook-icon";

import { PageHeader } from "@/components/page-header";
import { PublicFooter } from "@/components/public-footer";
import { buttonVariants } from "@/components/ui/button";
import { getDictionary } from "@/i18n/get-dictionary";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getDictionary();
  return { title: t.contact.metaTitle, description: t.contact.metaDescription };
}

// Owner fills in real channels before launch. Empty values render an honest
// fallback instead of a fabricated address.
const CONTACT = {
  email: "",
  facebook: "",
};

const channelClass =
  "group flex items-center gap-4 rounded-2xl border bg-card p-5 text-sm transition-colors hover:border-primary/40 hover:bg-muted/50";

export default async function ContactPage() {
  const t = await getDictionary();
  const hasChannel = CONTACT.email !== "" || CONTACT.facebook !== "";
  const stripColon = (label: string) => label.replace(/[:：]\s*$/, "");

  return (
    <>
      <PageHeader title={t.contact.title}>{t.contact.intro}</PageHeader>

      <div className="mx-auto max-w-4xl px-4 py-12 sm:py-16">
        {hasChannel ? (
          <div className="grid gap-3 sm:grid-cols-2">
            {CONTACT.email ? (
              <a href={`mailto:${CONTACT.email}`} className={channelClass}>
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-secondary text-primary">
                  <Mail className="size-5" aria-hidden />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-muted-foreground">
                    {stripColon(t.contact.emailLabel)}
                  </span>
                  <span className="block truncate font-medium">{CONTACT.email}</span>
                </span>
                <ArrowUpRight className="size-4 shrink-0 text-muted-foreground" aria-hidden />
              </a>
            ) : null}
            {CONTACT.facebook ? (
              <a
                href={CONTACT.facebook}
                target="_blank"
                rel="noopener noreferrer"
                className={channelClass}
              >
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-secondary text-primary">
                  <FacebookIcon className="size-5" aria-hidden />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-muted-foreground">
                    {stripColon(t.contact.facebookLabel)}
                  </span>
                  <span className="block truncate font-medium">{t.brand}</span>
                </span>
                <ArrowUpRight className="size-4 shrink-0 text-muted-foreground" aria-hidden />
              </a>
            ) : null}
          </div>
        ) : (
          <div className="flex items-start gap-4 rounded-2xl border border-dashed bg-card p-6">
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-secondary text-primary">
              <Inbox className="size-5" aria-hidden />
            </span>
            <div className="min-w-0">
              <p className="font-semibold">{t.contact.title}</p>
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                {t.contact.inboxMissing}
              </p>
            </div>
          </div>
        )}

        <div className="mt-12 flex flex-col gap-4 border-t pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="max-w-xl text-sm leading-relaxed text-muted-foreground">
            {t.landing.metaDescription}
          </p>
          <Link
            href={"/map" as Route}
            className={buttonVariants({ variant: "outline", className: "h-9 sm:w-auto" })}
          >
            <MapPin aria-hidden />
            {t.landing.browseMap}
          </Link>
        </div>
      </div>

      <PublicFooter />
    </>
  );
}
