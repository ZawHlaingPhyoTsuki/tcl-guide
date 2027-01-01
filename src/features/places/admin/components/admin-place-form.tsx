"use client";

import { useForm, useSelector, type AnyFieldApi } from "@tanstack/react-form";
import { useEffect, useRef, useState } from "react";

import {
  Attachment,
  AttachmentActions,
  AttachmentAction,
  AttachmentMedia,
  AttachmentTrigger,
} from "@/components/ui/attachment";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { FormTextField } from "@/components/ui/form-text-field";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { X } from "lucide-react";

import { createPlace, removeUpload, requestUpload, updatePlace } from "../../places-actions";
import { errorMessages, toOptional, userError } from "@/lib/form";
import { cn } from "cn";
import { formatPhotoShrinkHint, PLACE_TAGS } from "../../places-constants";
import { distanceMeters, parseMapsCoords } from "../../maps-url";
import { prepareImageForUpload } from "../../places-image";
import { slugifyPlaceName } from "../../places-slug";

import { placeFormSchema, type PlaceFormValues, type PlaceInput } from "../../places-schema";
import type { Category } from "@/features/categories/types/category";
import type { Area } from "@/features/areas/types/area";
import type { Place } from "../../types/place";
import { PhotoPreviewDialog } from "../../components/photo-preview-dialog";
import { PlaceLocationPicker } from "./place-location-picker";
import { useDictionary, useLocale } from "@/i18n/dictionary-provider";
import { displayName } from "@/i18n/display-name";
import { toast } from "sonner";

const ACCEPTED_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/avif",
] as const;

const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB

const EMPTY_OPTION_VALUE = "__none__";

function FormSelect({
  id,
  label,
  field,
  placeholder,
  options,
}: {
  id: string;
  label: string;
  field: AnyFieldApi;
  placeholder: string;
  options: { value: string; label: string }[];
}) {
  const messages = errorMessages(field.state.meta.errors);
  const value = field.state.value as string;
  return (
    <Field data-invalid={messages.length > 0}>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <Select
        items={options}
        value={value === "" ? null : value}
        onValueChange={(next) => field.handleChange(next === EMPTY_OPTION_VALUE ? "" : next)}
        onOpenChange={(open) => {
          if (!open) field.handleBlur();
        }}
      >
        <SelectTrigger id={id} aria-invalid={messages.length > 0} className="w-full">
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent alignItemWithTrigger={false}>
          {options.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <FieldError errors={messages.map((message) => ({ message }))} />
    </Field>
  );
}

export function AdminPlaceForm({
  categories,
  areas,
  place,
  existingSlugs,
  onSaved,
  onCancel,
}: {
  categories: Category[];
  areas: Area[];
  place: Place | null;
  existingSlugs: string[];
  onSaved: (place: Place) => void;
  onCancel: () => void;
}) {
  const [logoUrl, setLogoUrl] = useState<string | null>(place?.logoUrl ?? null);
  const [removedLogo, setRemovedLogo] = useState<string | null>(null);
  const [pendingLogo, setPendingLogo] = useState<{ file: File; previewUrl: string } | null>(null);
  const [photos, setPhotos] = useState<string[]>([...(place?.photos ?? [])]);
  const [removedPhotos, setRemovedPhotos] = useState<string[]>([]);
  // Selected but not yet uploaded. Nothing reaches storage until submit,
  // so closing the sheet early can never orphan files.
  const [pending, setPending] = useState<{ id: string; file: File; previewUrl: string }[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [logoError, setLogoError] = useState<string | null>(null);
  const [previewIndex, setPreviewIndex] = useState<number | null>(null);
  const [logoPreviewOpen, setLogoPreviewOpen] = useState(false);
  // Slug auto-fills from the English name until the admin types one;
  // editing a place that already has a slug never overwrites it.
  const [slugTouched, setSlugTouched] = useState(!!place?.slug);
  const t = useDictionary();
  const locale = useLocale();

  // Object URLs are local-only; revoke leftovers if the sheet closes early.
  const pendingRef = useRef(pending);
  useEffect(() => {
    pendingRef.current = pending;
  }, [pending]);
  useEffect(
    () => () => {
      pendingRef.current.forEach((item) => URL.revokeObjectURL(item.previewUrl));
    },
    [],
  );
  const pendingLogoRef = useRef(pendingLogo);
  useEffect(() => {
    pendingLogoRef.current = pendingLogo;
  }, [pendingLogo]);
  useEffect(
    () => () => {
      if (pendingLogoRef.current) URL.revokeObjectURL(pendingLogoRef.current.previewUrl);
    },
    [],
  );

  const allPhotos = [...photos, ...pending.map((item) => item.previewUrl)];

  const form = useForm({
    defaultValues: {
      nameMy: place?.nameMy ?? "",
      nameEn: place?.nameEn ?? "",
      slug: place?.slug ?? "",
      descriptionMy: place?.descriptionMy ?? "",
      descriptionEn: place?.descriptionEn ?? "",
      categoryId: place?.categoryId ?? categories[0]?.id ?? "",
      areaId: place?.areaId ?? "",
      addressText: place?.addressText ?? "",
      phone: place?.phone ?? "",
      phoneSecondary: place?.phoneSecondary ?? "",
      facebookUrl: place?.facebookUrl ?? "",
      tiktokUrl: place?.tiktokUrl ?? "",
      googleMapsUrl: place?.googleMapsUrl ?? "",
      telegramHandle: place?.telegramHandle ?? "",
      hoursText: place?.hoursText ?? "",
      priceMin: place?.priceMin?.toString() ?? "",
      priceMax: place?.priceMax?.toString() ?? "",
      latitude: place?.latitude?.toString() ?? "",
      longitude: place?.longitude?.toString() ?? "",
      tags: place?.tags ?? [],
      isActive: place?.isActive ?? true,
    } satisfies PlaceFormValues,
    validators: { onSubmit: placeFormSchema },
    onSubmit: async ({ value }) => {
      setError(null);
      const slug = toOptional(value.slug)?.toLowerCase();
      if (slug && existingSlugs.includes(slug)) {
        setError(t.adminForm.errorSlugUsed(slug));
        return;
      }
      setIsSaving(true);
      // Upload staged files first. On failure the batch URLs are deleted
      // again, so a failed save never leaves orphans behind either.
      const uploaded: string[] = [];
      let uploadedLogo: string | null = null;
      const priceMin =
        value.priceMin.trim() === "" ? (place ? null : undefined) : Number(value.priceMin);
      const priceMax =
        value.priceMax.trim() === "" ? (place ? null : undefined) : Number(value.priceMax);
      const latitudeText = value.latitude.trim();
      const longitudeText = value.longitude.trim();
      const emptyToNull = (field: string) => toOptional(field) ?? (place ? null : undefined);
      const input: PlaceInput = {
        nameMy: value.nameMy.trim(),
        nameEn: emptyToNull(value.nameEn),
        slug,
        descriptionMy: emptyToNull(value.descriptionMy),
        descriptionEn: emptyToNull(value.descriptionEn),
        categoryId: value.categoryId,
        areaId: emptyToNull(value.areaId),
        addressText: emptyToNull(value.addressText),
        phone: emptyToNull(value.phone),
        phoneSecondary: emptyToNull(value.phoneSecondary),
        facebookUrl: emptyToNull(value.facebookUrl),
        tiktokUrl: emptyToNull(value.tiktokUrl),
        googleMapsUrl: emptyToNull(value.googleMapsUrl),
        telegramHandle: emptyToNull(value.telegramHandle),
        hoursText: emptyToNull(value.hoursText),
        priceMin,
        priceMax,
        tags: value.tags,
        latitude: latitudeText ? Number(latitudeText) : place ? null : undefined,
        longitude: longitudeText ? Number(longitudeText) : place ? null : undefined,
        logoUrl: logoUrl ?? (place ? null : undefined),
        photos,
        isActive: value.isActive,
      };
      try {
        let convertedCount = 0;
        let convertedBytes = 0;
        if (pendingLogoRef.current) {
          const prepared = await prepareImageForUpload(pendingLogoRef.current.file);
          if (prepared.converted) {
            convertedCount += 1;
            convertedBytes += prepared.savedBytes;
          }
          const ticket = await requestUpload(prepared.file.type);
          const response = await fetch(ticket.uploadUrl, {
            method: "PUT",
            headers: { "Content-Type": prepared.file.type },
            body: prepared.file,
          });
          if (!response.ok)
            throw new Error(t.adminForm.errorUpload(pendingLogoRef.current.file.name));
          uploadedLogo = ticket.url;
        }
        for (const item of pendingRef.current) {
          const prepared = await prepareImageForUpload(item.file);
          if (prepared.converted) {
            convertedCount += 1;
            convertedBytes += prepared.savedBytes;
          }
          const ticket = await requestUpload(prepared.file.type);
          const response = await fetch(ticket.uploadUrl, {
            method: "PUT",
            headers: { "Content-Type": prepared.file.type },
            body: prepared.file,
          });
          if (!response.ok) throw new Error(t.adminForm.errorUpload(item.file.name));
          uploaded.push(ticket.url);
        }
        if (convertedCount > 0) {
          const savedKb = Math.round(convertedBytes / 1024);
          toast.success(formatPhotoShrinkHint(convertedCount, savedKb));
        }
        input.logoUrl = uploadedLogo ?? logoUrl ?? (place ? null : undefined);
        input.photos = [...photos, ...uploaded];
        const saved = place ? await updatePlace(place.id, input) : await createPlace(input);
        try {
          await Promise.all([
            ...removedPhotos.map((url) => removeUpload(url)),
            ...(removedLogo && removedLogo !== saved.logoUrl ? [removeUpload(removedLogo)] : []),
          ]);
        } catch {
          setError(t.adminForm.errorPhotosRemoved);
          return;
        }
        setRemovedPhotos([]);
        setRemovedLogo(null);
        pendingRef.current.forEach((item) => URL.revokeObjectURL(item.previewUrl));
        setPending([]);
        if (pendingLogoRef.current) URL.revokeObjectURL(pendingLogoRef.current.previewUrl);
        setPendingLogo(null);
        onSaved(saved);
      } catch (requestError) {
        // The place was not saved, so batch URLs would orphan — delete them.
        await Promise.allSettled([
          ...uploaded.map((url) => removeUpload(url)),
          ...(uploadedLogo ? [removeUpload(uploadedLogo)] : []),
        ]);
        setError(userError(requestError, t.adminForm.errorSave));
      } finally {
        setIsSaving(false);
      }
    },
  });

  const nameEnValue = useSelector(form.store, (state) => state.values.nameEn);
  const latitudeValue = useSelector(form.store, (state) => state.values.latitude);
  const longitudeValue = useSelector(form.store, (state) => state.values.longitude);
  useEffect(() => {
    if (!slugTouched && nameEnValue.trim()) {
      form.setFieldValue("slug", slugifyPlaceName(nameEnValue) ?? "");
    }
  }, [nameEnValue, slugTouched, form]);

  function stageLogo(file: File | undefined) {
    if (!file) return;
    setLogoError(null);
    if (!(ACCEPTED_IMAGE_TYPES as readonly string[]).includes(file.type)) {
      setLogoError(t.adminForm.errorFileType(file.name));
      return;
    }
    if (file.size > MAX_IMAGE_BYTES) {
      setLogoError(t.adminForm.errorFileSize(file.name));
      return;
    }
    if (pendingLogoRef.current) URL.revokeObjectURL(pendingLogoRef.current.previewUrl);
    setPendingLogo({ file, previewUrl: URL.createObjectURL(file) });
  }

  function clearLogo() {
    if (pendingLogoRef.current) URL.revokeObjectURL(pendingLogoRef.current.previewUrl);
    setPendingLogo(null);
    if (logoUrl) {
      setRemovedLogo(logoUrl);
      setLogoUrl(null);
    }
  }

  function stageFiles(files: File[]) {
    if (files.length === 0) return;
    setPhotoError(null);
    for (const file of files) {
      if (!(ACCEPTED_IMAGE_TYPES as readonly string[]).includes(file.type)) {
        setPhotoError(t.adminForm.errorFileType(file.name));
        continue;
      }
      if (file.size > MAX_IMAGE_BYTES) {
        setPhotoError(t.adminForm.errorFileSize(file.name));
        continue;
      }
      setPending((current) => [
        ...current,
        { id: crypto.randomUUID(), file, previewUrl: URL.createObjectURL(file) },
      ]);
    }
  }

  function removePending(id: string) {
    const item = pendingRef.current.find((entry) => entry.id === id);
    if (item) URL.revokeObjectURL(item.previewUrl);
    setPending((current) => current.filter((entry) => entry.id !== id));
  }

  function handleCancel() {
    pendingRef.current.forEach((item) => URL.revokeObjectURL(item.previewUrl));
    setPending([]);
    if (pendingLogoRef.current) URL.revokeObjectURL(pendingLogoRef.current.previewUrl);
    setPendingLogo(null);
    onCancel();
  }

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        form.handleSubmit();
      }}
      aria-label={t.adminForm.formLabel}
    >
      <FieldGroup className="gap-4 border-t pt-4">
        <p className="text-sm font-medium">{t.adminForm.details}</p>
        <form.Field name="nameMy">
          {(field) => <FormTextField id="nameMy" label={t.adminForm.nameMy} field={field} />}
        </form.Field>
        <form.Field name="nameEn">
          {(field) => <FormTextField id="nameEn" label={t.adminForm.nameEn} field={field} />}
        </form.Field>
        <form.Field name="slug">
          {(field) => {
            const messages = errorMessages(field.state.meta.errors);
            const trimmed = field.state.value.trim().toLowerCase();
            return (
              <Field data-invalid={messages.length > 0}>
                <FieldLabel htmlFor="slug">{t.adminForm.slug}</FieldLabel>
                <Input
                  id="slug"
                  name={field.name}
                  value={field.state.value}
                  onBlur={field.handleBlur}
                  onChange={(event) => {
                    setSlugTouched(true);
                    field.handleChange(event.target.value);
                  }}
                  placeholder={t.adminForm.slugPlaceholder}
                  aria-invalid={messages.length > 0}
                  aria-describedby="slug-preview"
                />
                <p id="slug-preview" className="text-xs text-muted-foreground">
                  {trimmed ? t.adminForm.slugPreview(trimmed) : t.adminForm.slugEmptyHint}
                </p>
                <FieldError errors={messages.map((message) => ({ message }))} />
              </Field>
            );
          }}
        </form.Field>
        <form.Field name="categoryId">
          {(field) => (
            <FormSelect
              id="categoryId"
              label={t.adminForm.category}
              field={field}
              placeholder={t.adminForm.categoryPlaceholder}
              options={categories.map((category) => ({
                value: category.id,
                label: displayName(category.nameMy, category.nameEn, locale),
              }))}
            />
          )}
        </form.Field>
        <form.Field name="areaId">
          {(field) => (
            <FormSelect
              id="areaId"
              label={t.adminForm.area}
              field={field}
              placeholder={t.adminForm.areaEmpty}
              options={[
                { value: EMPTY_OPTION_VALUE, label: t.adminForm.areaEmpty },
                ...areas.map((area) => ({
                  value: area.id,
                  label: displayName(area.nameMy, area.nameEn, locale),
                })),
              ]}
            />
          )}
        </form.Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <form.Field name="priceMin">
            {(field) => (
              <FormTextField
                id="priceMin"
                label={t.adminForm.priceMin}
                field={field}
                type="number"
                min="0"
                placeholder="100"
              />
            )}
          </form.Field>
          <form.Field name="priceMax">
            {(field) => (
              <FormTextField
                id="priceMax"
                label={t.adminForm.priceMax}
                field={field}
                type="number"
                min="0"
                placeholder="200"
              />
            )}
          </form.Field>
        </div>
        <form.Field name="descriptionMy">
          {(field) => {
            const messages = errorMessages(field.state.meta.errors);
            return (
              <Field data-invalid={messages.length > 0}>
                <FieldLabel htmlFor="descriptionMy">{t.adminForm.descriptionMy}</FieldLabel>
                <Textarea
                  id="descriptionMy"
                  name={field.name}
                  value={field.state.value}
                  onBlur={field.handleBlur}
                  onChange={(event) => field.handleChange(event.target.value)}
                  aria-invalid={messages.length > 0}
                />
                <FieldError errors={messages.map((message) => ({ message }))} />
              </Field>
            );
          }}
        </form.Field>
        <form.Field name="descriptionEn">
          {(field) => {
            const messages = errorMessages(field.state.meta.errors);
            return (
              <Field data-invalid={messages.length > 0}>
                <FieldLabel htmlFor="descriptionEn">{t.adminForm.descriptionEn}</FieldLabel>
                <Textarea
                  id="descriptionEn"
                  name={field.name}
                  value={field.state.value}
                  onBlur={field.handleBlur}
                  onChange={(event) => field.handleChange(event.target.value)}
                  aria-invalid={messages.length > 0}
                />
                <FieldError errors={messages.map((message) => ({ message }))} />
              </Field>
            );
          }}
        </form.Field>
        <div className="grid gap-1">
          <Label htmlFor="logo">{t.adminForm.logo}</Label>
          <Input
            id="logo"
            type="file"
            accept={ACCEPTED_IMAGE_TYPES.join(",")}
            disabled={isSaving}
            onChange={(event) => {
              stageLogo(event.target.files?.[0]);
              event.target.value = "";
            }}
          />
          <p className="text-xs text-muted-foreground">{t.adminForm.logoHint}</p>
          {logoUrl || pendingLogo ? (
            <div className="flex flex-wrap gap-2">
              <Attachment size="sm" state="done" className="min-w-0">
                <AttachmentMedia variant="image">
                  {/* oxlint-disable-next-line nextjs/no-img-element -- preview URLs may be local object URLs */}
                  <img src={pendingLogo?.previewUrl ?? logoUrl ?? ""} alt={t.adminForm.logo} />
                </AttachmentMedia>
                <AttachmentTrigger
                  onClick={() => setLogoPreviewOpen(true)}
                  aria-label={t.adminForm.previewLabel(t.adminForm.logo)}
                />
                <AttachmentActions>
                  <AttachmentAction aria-label={t.adminForm.removeLogo} onClick={clearLogo}>
                    <X />
                  </AttachmentAction>
                </AttachmentActions>
              </Attachment>
            </div>
          ) : null}
          {logoError ? (
            <p role="alert" className="text-destructive text-xs">
              {logoError}
            </p>
          ) : null}
        </div>
        <div className="grid gap-1">
          <Label htmlFor="photos">{t.adminForm.photos}</Label>
          <Input
            id="photos"
            type="file"
            accept={ACCEPTED_IMAGE_TYPES.join(",")}
            multiple
            disabled={isSaving}
            onChange={(event) => {
              const files = Array.from(event.target.files ?? []);
              event.target.value = "";
              stageFiles(files);
            }}
          />
          {allPhotos.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {[
                ...photos.map((photo, index) => ({
                  key: photo,
                  src: photo,
                  label: t.adminForm.photoLabel(index + 1),
                  onPreview: () => setPreviewIndex(index),
                  onRemove: () => {
                    setRemovedPhotos((current) => [...current, photo]);
                    setPhotos((current) => current.filter((_, i) => i !== index));
                  },
                })),
                ...pending.map((item, pendingIndex) => ({
                  key: item.id,
                  src: item.previewUrl,
                  label: t.adminForm.newPhotoLabel(pendingIndex + 1),
                  onPreview: () => setPreviewIndex(photos.length + pendingIndex),
                  onRemove: () => removePending(item.id),
                })),
              ].map((thumb) => (
                <Attachment key={thumb.key} size="sm" state="done" className="min-w-0">
                  <AttachmentMedia variant="image">
                    {/* oxlint-disable-next-line nextjs/no-img-element -- preview URLs may be local object URLs */}
                    <img src={thumb.src} alt={thumb.label} />
                  </AttachmentMedia>
                  <AttachmentTrigger
                    onClick={thumb.onPreview}
                    aria-label={t.adminForm.previewLabel(thumb.label)}
                  />
                  <AttachmentActions>
                    <AttachmentAction
                      aria-label={t.adminForm.removeLabel(thumb.label)}
                      onClick={thumb.onRemove}
                    >
                      <X />
                    </AttachmentAction>
                  </AttachmentActions>
                </Attachment>
              ))}
            </div>
          ) : null}
          {photoError ? (
            <p role="alert" className="text-destructive text-xs">
              {photoError}
            </p>
          ) : null}
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {(
            [
              ["addressText", t.adminForm.address],
              ["phone", t.adminForm.phone],
              ["phoneSecondary", t.adminForm.phoneSecondary],
              ["facebookUrl", t.adminForm.facebookUrl],
              ["tiktokUrl", t.adminForm.tiktokUrl],
              ["telegramHandle", t.adminForm.telegramHandle],
              ["hoursText", t.adminForm.hours],
            ] as const
          ).map(([key, label]) => (
            <form.Field key={key} name={key}>
              {(field) => <FormTextField id={key} label={label} field={field} />}
            </form.Field>
          ))}
          <form.Field name="googleMapsUrl">
            {(field) => {
              const url = field.state.value.trim();
              const parsedCoords = url ? parseMapsCoords(url) : null;
              let openableUrl: string | null = null;
              try {
                const parsed = new URL(url);
                if (parsed.protocol === "https:" || parsed.protocol === "http:")
                  openableUrl = parsed.toString();
              } catch {
                openableUrl = null;
              }
              const lat = Number(latitudeValue);
              const lng = Number(longitudeValue);
              const hasCoords =
                latitudeValue.trim() !== "" &&
                longitudeValue.trim() !== "" &&
                Number.isFinite(lat) &&
                Number.isFinite(lng) &&
                lat >= -90 &&
                lat <= 90 &&
                lng >= -180 &&
                lng <= 180;
              const distance =
                parsedCoords && hasCoords
                  ? distanceMeters({ latitude: lat, longitude: lng }, parsedCoords)
                  : null;
              return (
                <div className="grid gap-2">
                  <FormTextField
                    id="googleMapsUrl"
                    label={t.adminForm.googleMapsUrl}
                    field={field}
                  />
                  <p className="text-xs text-muted-foreground">{t.adminForm.googleMapsHint}</p>
                  {url && parsedCoords && !hasCoords ? (
                    <div className="flex flex-wrap items-center gap-2 rounded-md border border-amber-500/30 bg-amber-500/5 p-2 text-xs">
                      <span>{t.adminForm.googleMapsCoordsFound}</span>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          form.setFieldValue("latitude", parsedCoords.latitude.toFixed(6));
                          form.setFieldValue("longitude", parsedCoords.longitude.toFixed(6));
                        }}
                      >
                        {t.adminForm.useThisLocation}
                      </Button>
                    </div>
                  ) : null}
                  {url && parsedCoords && distance !== null && distance > 25 ? (
                    <div className="flex flex-wrap items-center gap-2 rounded-md border border-amber-500/30 bg-amber-500/5 p-2 text-xs">
                      <span>{t.adminForm.googleMapsDistanceWarning(Math.round(distance))}</span>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          form.setFieldValue("latitude", parsedCoords.latitude.toFixed(6));
                          form.setFieldValue("longitude", parsedCoords.longitude.toFixed(6));
                        }}
                      >
                        {t.adminForm.useLinkLocation}
                      </Button>
                    </div>
                  ) : null}
                  {url && !parsedCoords ? (
                    <div className="flex flex-wrap items-center gap-2 rounded-md border border-amber-500/30 bg-amber-500/5 p-2 text-xs">
                      <span>{t.adminForm.googleMapsUncheckable}</span>
                      {openableUrl ? (
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          nativeButton={false}
                          render={
                            <a
                              href={openableUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              aria-label={t.adminForm.openLink}
                            />
                          }
                        >
                          {t.adminForm.openLink}
                        </Button>
                      ) : null}
                    </div>
                  ) : null}
                </div>
              );
            }}
          </form.Field>
        </div>
        <form.Field name="tags">
          {(field) => (
            <fieldset className="grid gap-2">
              <legend className="text-sm font-medium">{t.adminForm.tags}</legend>
              <div className="flex flex-wrap gap-2">
                {PLACE_TAGS.map((tag) => {
                  const checked = field.state.value.includes(tag);
                  return (
                    <label
                      key={tag}
                      className={cn(
                        "inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border px-3 text-xs transition-colors",
                        "outline-offset-2 focus-within:outline-2",
                        checked
                          ? "border-primary bg-muted font-medium"
                          : "text-muted-foreground hover:text-foreground",
                      )}
                    >
                      <Checkbox
                        checked={checked}
                        onCheckedChange={(next) => {
                          const on = next === true;
                          field.handleChange(
                            on
                              ? [...field.state.value, tag]
                              : field.state.value.filter((item) => item !== tag),
                          );
                        }}
                        aria-label={t.tagLabels[tag]}
                      />
                      {t.tagLabels[tag]}
                    </label>
                  );
                })}
              </div>
            </fieldset>
          )}
        </form.Field>
        <div className="grid gap-2">
          <div>
            <p className="text-sm font-medium">{t.adminForm.location}</p>
            <p className="text-xs text-muted-foreground">{t.adminForm.locationHint}</p>
          </div>
          <form.Field name="latitude">
            {(latitudeField) => (
              <form.Field name="longitude">
                {(longitudeField) => (
                  <PlaceLocationPicker
                    latitude={latitudeField.state.value}
                    longitude={longitudeField.state.value}
                    latitudeError={errorMessages(latitudeField.state.meta.errors).join(" ")}
                    longitudeError={errorMessages(longitudeField.state.meta.errors).join(" ")}
                    onLatitudeChange={(value) => latitudeField.handleChange(value)}
                    onLongitudeChange={(value) => longitudeField.handleChange(value)}
                    onPick={(nextLatitude, nextLongitude) => {
                      latitudeField.handleChange(nextLatitude.toFixed(6));
                      longitudeField.handleChange(nextLongitude.toFixed(6));
                    }}
                  />
                )}
              </form.Field>
            )}
          </form.Field>
        </div>
        <form.Field name="isActive">
          {(field) => (
            <Field orientation="horizontal">
              <input
                type="checkbox"
                id="isActive"
                checked={field.state.value}
                onChange={(event) => field.handleChange(event.target.checked)}
              />
              <FieldLabel htmlFor="isActive">{t.adminForm.visible}</FieldLabel>
            </Field>
          )}
        </form.Field>
        {error ? (
          <p role="alert" className="text-destructive text-xs">
            {error}
          </p>
        ) : null}
        <div className="flex flex-wrap gap-2">
          <Button type="submit" disabled={isSaving}>
            {isSaving
              ? t.adminForm.saving
              : place
                ? t.adminForm.saveChanges
                : t.adminForm.createPlace}
          </Button>
          <Button type="button" variant="outline" onClick={handleCancel} disabled={isSaving}>
            {t.adminForm.cancel}
          </Button>
        </div>
      </FieldGroup>
      <form.Subscribe selector={(state) => state.values.nameMy}>
        {(nameMy) => (
          <>
            <PhotoPreviewDialog
              photos={allPhotos}
              index={previewIndex ?? 0}
              placeName={nameMy}
              open={previewIndex !== null}
              onOpenChange={(open) => {
                if (!open) setPreviewIndex(null);
              }}
              onIndexChange={setPreviewIndex}
            />
            <PhotoPreviewDialog
              photos={[pendingLogo?.previewUrl ?? logoUrl ?? ""]}
              index={0}
              placeName={nameMy}
              open={logoPreviewOpen && Boolean(pendingLogo?.previewUrl ?? logoUrl)}
              onOpenChange={(open) => {
                if (!open) setLogoPreviewOpen(false);
              }}
              onIndexChange={() => {}}
            />
          </>
        )}
      </form.Subscribe>
    </form>
  );
}
