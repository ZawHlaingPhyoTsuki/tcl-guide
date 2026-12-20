"use client";

import { useState } from "react";
import { Search, X } from "lucide-react";

import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group";
import { cn } from "cn";
import { useDictionary } from "@/i18n/dictionary-provider";

import { useUrlParam } from "../hooks/use-url-param";

export function PlaceSearch({ className }: { className?: string }) {
  const t = useDictionary();
  const [searchParam, setSearchParam] = useUrlParam("search");
  const urlSearch = searchParam ?? "";
  const [value, setValue] = useState(urlSearch);
  const [prevUrlSearch, setPrevUrlSearch] = useState(urlSearch);

  if (urlSearch !== prevUrlSearch) {
    setPrevUrlSearch(urlSearch);
    if (urlSearch !== value.trim()) setValue(urlSearch);
  }

  function update(next: string) {
    setValue(next);
    setSearchParam(next, "replace");
  }

  return (
    <InputGroup className={cn("h-10 rounded-full border-border/80 bg-card shadow-sm", className)}>
      <InputGroupInput
        placeholder={t.search.placeholder}
        aria-label={t.search.placeholder}
        type="search"
        value={value}
        onChange={(e) => update(e.target.value)}
        className="px-4 [&::-webkit-search-cancel-button]:hidden"
      />
      <InputGroupAddon align="inline-end" className="pr-3.5">
        {value ? (
          <InputGroupButton size="icon-xs" aria-label={t.search.clear} onClick={() => update("")}>
            <X className="size-4" aria-hidden />
          </InputGroupButton>
        ) : (
          <Search className="size-4 text-muted-foreground" aria-hidden />
        )}
      </InputGroupAddon>
    </InputGroup>
  );
}
