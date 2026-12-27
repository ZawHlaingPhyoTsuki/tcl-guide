"use client";

import type { Route } from "next";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { MenuIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useDictionary } from "@/i18n/dictionary-provider";

import { isNavActive } from "./public-nav-links";

export function MobilePublicMenu() {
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
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            variant="ghost"
            size="icon"
            className="sm:hidden"
            aria-label={t.mobileMenu.open}
          />
        }
      >
        <MenuIcon aria-hidden />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48 sm:hidden">
        {links.map(({ href, label }) => {
          const active = isNavActive(pathname, href);
          return (
            <DropdownMenuItem
              key={href}
              className={active ? "bg-muted font-medium text-foreground" : undefined}
              render={<Link href={href as Route} aria-current={active ? "page" : undefined} />}
            >
              {label}
            </DropdownMenuItem>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
