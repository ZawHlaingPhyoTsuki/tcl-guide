"use client";

import type { Route } from "next";
import Link from "next/link";
import { MenuIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useDictionary } from "@/i18n/dictionary-provider";

export function MobilePublicMenu() {
  const t = useDictionary();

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
        <DropdownMenuItem render={<Link href="/" />}>{t.nav.places}</DropdownMenuItem>
        <DropdownMenuItem render={<Link href={"/delivery-services" as Route} />}>
          {t.nav.deliveryServices}
        </DropdownMenuItem>
        <DropdownMenuItem render={<Link href={"/connect" as Route} />}>
          {t.nav.connect}
        </DropdownMenuItem>
        <DropdownMenuItem render={<Link href="/about" />}>{t.nav.about}</DropdownMenuItem>
        <DropdownMenuItem render={<Link href="/contact" />}>{t.nav.contact}</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
