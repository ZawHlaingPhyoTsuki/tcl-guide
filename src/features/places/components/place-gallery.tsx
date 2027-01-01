"use client";

import { useState } from "react";
import { ImageOff } from "lucide-react";

import { useDictionary } from "@/i18n/dictionary-provider";

import { PhotoPreviewDialog } from "./photo-preview-dialog";

export function PlaceGallery({ photos, name }: { photos: string[]; name: string }) {
  const t = useDictionary();
  const [preview, setPreview] = useState<number | null>(null);

  if (photos.length === 0) {
    return (
      <div className="flex flex-col items-center gap-2 py-16 text-muted-foreground">
        <ImageOff className="size-6" aria-hidden />
        <span className="text-sm">{t.gallery.noPhotos}</span>
      </div>
    );
  }

  return (
    <>
      <div className="grid grid-cols-3 gap-0.5">
        {photos.map((photo, i) => (
          <button
            key={photo}
            type="button"
            onClick={() => setPreview(i)}
            aria-label={t.gallery.expand(i + 1, photos.length)}
            className="relative aspect-3/4 overflow-hidden bg-muted -outline-offset-2 focus-visible:outline-2"
          >
            {/* oxlint-disable-next-line nextjs/no-img-element -- external/storage URL */}
            <img
              src={photo}
              alt={i === 0 ? name : ""}
              loading={i < 6 ? "eager" : "lazy"}
              className="absolute inset-0 size-full object-cover"
            />
          </button>
        ))}
      </div>

      {preview !== null ? (
        <PhotoPreviewDialog
          photos={photos}
          index={preview}
          placeName={name}
          open
          onOpenChange={(open) => {
            if (!open) setPreview(null);
          }}
          onIndexChange={setPreview}
        />
      ) : null}
    </>
  );
}
