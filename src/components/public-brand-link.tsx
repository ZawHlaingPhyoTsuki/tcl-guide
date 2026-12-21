import Link from "next/link";
import { MapPin } from "lucide-react";

export function PublicBrandLink({ compact = false, label }: { compact?: boolean; label: string }) {
  return (
    <Link
      href="/"
      aria-label={label}
      className={
        compact
          ? "flex h-7 items-center gap-2 pr-2 pl-1 text-sm font-semibold"
          : "flex shrink-0 items-center gap-2 text-sm font-semibold tracking-tight"
      }
    >
      <span
        className={
          compact
            ? "grid size-6 place-items-center rounded-md bg-primary text-primary-foreground"
            : "grid size-8 place-items-center rounded-lg bg-primary text-primary-foreground"
        }
      >
        <MapPin className={compact ? "size-3.5" : "size-4"} aria-hidden />
      </span>
      <span className={compact ? "hidden sm:inline" : undefined}>{label}</span>
    </Link>
  );
}
