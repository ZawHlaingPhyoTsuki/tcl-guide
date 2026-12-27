"use client";

import type { Route } from "next";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "cn";

import { useDictionary } from "@/i18n/dictionary-provider";

const navLinkClass =
  "rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground";

export function isNavActive(pathname: string, href: string) {
  if (href === "/") {
    return pathname === "/" || pathname.startsWith("/places/");
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function PublicNavLinks() {
  const t = useDictionary();
  const pathname = usePathname();
  const links = [
    { href: "/", label: t.nav.places },
    { href: "/delivery-services", label: t.nav.deliveryServices },
    { href: "/connect", label: t.nav.connect },
    { href: "/about", label: t.nav.about },
    { href: "/contact", label: t.nav.contact },
  ] as const;

  return (
    <div className="ml-4 hidden items-center gap-1 sm:flex">
      {links.map(({ href, label }) => {
        const active = isNavActive(pathname, href);
        return (
          <Link
            key={href}
            href={href as Route}
            aria-current={active ? "page" : undefined}
            className={cn(navLinkClass, active && "bg-muted text-foreground")}
          >
            {label}
          </Link>
        );
      })}
    </div>
  );
}
