import Link from "next/link";
import { MapPin } from "lucide-react";

export function PublicBrandLink({ compact = false, label }: { compact?: boolean; label: string }) {
  return (
    <Link
      href="/"
      aria-label={label}
      className={
        compact
          ? "flex h-8 items-center gap-2 pr-2 pl-1 text-sm font-bold tracking-tight"
          : "flex shrink-0 items-center gap-2.5 text-base font-bold tracking-tight"
      }
    >
      <span
        className={
          compact
            ? "grid size-6 place-items-center rounded-md bg-highlight text-highlight-foreground"
            : "grid size-8 place-items-center rounded-lg bg-highlight text-highlight-foreground"
        }
      >
        <MapPin className={compact ? "size-3.5" : "size-4"} aria-hidden />
      </span>
      <span className={compact ? "hidden sm:inline" : undefined}>{label}</span>
    </Link>
  );
}
