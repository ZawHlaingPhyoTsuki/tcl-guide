"use client";

import { useState } from "react";
import { MapPin } from "lucide-react";

import { useDictionary } from "@/i18n/dictionary-provider";

import { PhotoPreviewDialog } from "./photo-preview-dialog";

export function PlaceLogo({
  image,
  name,
  isLogo,
}: {
  image: string | null;
  name: string;
  isLogo: boolean;
}) {
  const t = useDictionary();
  const [open, setOpen] = useState(false);

  if (!image) {
    return (
      <div className="grid size-24 shrink-0 place-items-center overflow-hidden rounded-full border bg-card sm:size-28">
        <MapPin className="size-8 text-muted-foreground" aria-hidden />
      </div>
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={t.gallery.expand(1, 1)}
        className="grid size-24 shrink-0 cursor-zoom-in place-items-center overflow-hidden rounded-full border bg-card outline-offset-2 focus-visible:outline-2 focus-visible:outline-ring sm:size-28"
      >
        {/* oxlint-disable-next-line nextjs/no-img-element -- external/storage URL */}
        <img
          src={image}
          alt=""
          className={`size-full ${isLogo ? "object-contain p-2.5" : "object-cover"}`}
        />
      </button>
      {open ? (
        <PhotoPreviewDialog
          photos={[image]}
          index={0}
          placeName={name}
          open
          onOpenChange={(next) => {
            if (!next) setOpen(false);
          }}
          onIndexChange={() => {}}
        />
      ) : null}
    </>
  );
}
