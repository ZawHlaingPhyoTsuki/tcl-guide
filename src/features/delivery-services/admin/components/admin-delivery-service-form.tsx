"use client";

import { useForm, useSelector } from "@tanstack/react-form";
import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { FieldGroup } from "@/components/ui/field";
import { FormTextField } from "@/components/ui/form-text-field";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toOptional, userError } from "@/lib/form";
import { useDictionary } from "@/i18n/dictionary-provider";

import {
  createDeliveryService,
  removeDeliveryServiceUpload,
  requestDeliveryServiceUpload,
  updateDeliveryService,
} from "../../delivery-services-actions";
import {
  deliveryServiceFormSchema,
  parseLines,
  timeToInputValue,
  type DeliveryServiceFormValues,
} from "../../delivery-services-schema";
import { slugifyDeliveryServiceName } from "../../delivery-services-slug";
import type { DeliveryService } from "../../types/delivery-service";

const ACCEPTED_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/avif",
] as const;

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

export function AdminDeliveryServiceForm({
  service,
  onSaved,
  onCancel,
}: {
  service: DeliveryService | null;
  onSaved: (service: DeliveryService) => void;
  onCancel: () => void;
}) {
  const t = useDictionary();
  const [imageUrl, setImageUrl] = useState(service?.imageUrl ?? null);
  const [removedImageUrl, setRemovedImageUrl] = useState<string | null>(null);
  const [pending, setPending] = useState<{ file: File; previewUrl: string } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [slugTouched, setSlugTouched] = useState(!!service?.slug);
  const pendingRef = useRef(pending);

  useEffect(() => {
    pendingRef.current = pending;
  }, [pending]);
  useEffect(
    () => () => {
      if (pendingRef.current) URL.revokeObjectURL(pendingRef.current.previewUrl);
    },
    [],
  );

  function clearPending() {
    if (pendingRef.current) URL.revokeObjectURL(pendingRef.current.previewUrl);
    pendingRef.current = null;
    setPending(null);
  }

  const form = useForm({
    defaultValues: {
      name: service?.name ?? "",
      slug: service?.slug ?? "",
      descriptionMy: service?.descriptionMy ?? "",
      descriptionEn: service?.descriptionEn ?? "",
      servicesMyText: service?.servicesMy.join("\n") ?? "",
      servicesEnText: service?.servicesEn.join("\n") ?? "",
      phoneNumbersText: service?.phoneNumbers?.join("\n") ?? "",
      address: service?.address ?? "",
      operatingDays: service?.operatingHours?.days ?? (service ? "" : "Daily"),
      operatingOpen: timeToInputValue(service?.operatingHours?.open ?? (service ? "" : "7:00 AM")),
      operatingClose: timeToInputValue(
        service?.operatingHours?.close ?? (service ? "" : "7:00 PM"),
      ),
      telegramUrl: service?.telegramUrl ?? "",
      facebookUrl: service?.facebookUrl ?? "",
      tiktokUrl: service?.tiktokUrl ?? "",
      googleMapsUrl: service?.googleMapsUrl ?? "",
      paymentInfoMy: service?.paymentInfoMy ?? "",
      paymentInfoEn: service?.paymentInfoEn ?? "",
      coverage: service?.coverage ?? "",
      isActive: service?.isActive ?? true,
    } satisfies DeliveryServiceFormValues,
    validators: { onSubmit: deliveryServiceFormSchema },
    onSubmit: async ({ value }) => {
      setError(null);
      setPhotoError(null);

      const slug = toOptional(value.slug)?.toLowerCase();
      const servicesMy = parseLines(value.servicesMyText);
      const servicesEn = parseLines(value.servicesEnText);
      if (servicesMy.length === 0 && servicesEn.length === 0) {
        setError(t.adminDeliveryServiceForm.errorServicesRequired);
        return;
      }

      const operatingDays = value.operatingDays.trim();
      const operatingOpen = value.operatingOpen.trim();
      const operatingClose = value.operatingClose.trim();
      const hasAnyHours = operatingDays || operatingOpen || operatingClose;
      const hasAllHours = operatingDays && operatingOpen && operatingClose;
      if (hasAnyHours && !hasAllHours) {
        setError(t.adminDeliveryServiceForm.errorHoursPartial);
        return;
      }

      const phoneNumbers = parseLines(value.phoneNumbersText);
      const operatingHours = hasAllHours
        ? { days: operatingDays, open: operatingOpen, close: operatingClose }
        : undefined;

      setIsSaving(true);

      let uploadedUrl: string | undefined;
      try {
        const currentPending = pendingRef.current;
        if (currentPending) {
          const ticket = await requestDeliveryServiceUpload(currentPending.file.type);
          const response = await fetch(ticket.uploadUrl, {
            method: "PUT",
            headers: { "Content-Type": currentPending.file.type },
            body: currentPending.file,
          });
          if (!response.ok) {
            throw new Error(t.adminDeliveryServiceForm.errorUpload(currentPending.file.name));
          }
          uploadedUrl = ticket.url;
        }

        const payload = {
          name: value.name.trim(),
          slug,
          descriptionMy: toOptional(value.descriptionMy) ?? (service ? null : undefined),
          descriptionEn: toOptional(value.descriptionEn) ?? (service ? null : undefined),
          servicesMy,
          servicesEn,
          phoneNumbers: phoneNumbers.length ? phoneNumbers : service ? null : undefined,
          address: toOptional(value.address) ?? (service ? null : undefined),
          operatingHours: operatingHours ?? (service ? null : undefined),
          telegramUrl: toOptional(value.telegramUrl) ?? (service ? null : undefined),
          telegramChannelUrl: service?.telegramChannelUrl ?? (service ? null : undefined),
          facebookUrl: toOptional(value.facebookUrl) ?? (service ? null : undefined),
          tiktokUrl: toOptional(value.tiktokUrl) ?? (service ? null : undefined),
          googleMapsUrl: toOptional(value.googleMapsUrl) ?? (service ? null : undefined),
          paymentInfoMy: toOptional(value.paymentInfoMy) ?? (service ? null : undefined),
          paymentInfoEn: toOptional(value.paymentInfoEn) ?? (service ? null : undefined),
          coverage: toOptional(value.coverage) ?? (service ? null : undefined),
          imageUrl: uploadedUrl ?? imageUrl ?? (service ? null : undefined),
          isActive: value.isActive,
        };

        const saved = service
          ? await updateDeliveryService(service.id, payload)
          : await createDeliveryService(payload);

        if (removedImageUrl && removedImageUrl !== saved.imageUrl) {
          try {
            await removeDeliveryServiceUpload(removedImageUrl);
          } catch {
            clearPending();
            setImageUrl(saved.imageUrl);
            setRemovedImageUrl(null);
            setError(t.adminDeliveryServiceForm.errorPhotosRemoved);
            return;
          }
        }

        clearPending();
        setRemovedImageUrl(null);
        onSaved(saved);
      } catch (requestError) {
        if (uploadedUrl) await Promise.allSettled([removeDeliveryServiceUpload(uploadedUrl)]);
        setError(userError(requestError, t.adminDeliveryServiceForm.errorSave));
      } finally {
        setIsSaving(false);
      }
    },
  });

  const nameValue = useSelector(form.store, (state) => state.values.name);
  useEffect(() => {
    if (!slugTouched && nameValue.trim()) {
      form.setFieldValue("slug", slugifyDeliveryServiceName(nameValue) ?? "");
    }
  }, [nameValue, slugTouched, form]);

  function selectFile(file: File | undefined) {
    if (!file) return;
    if (!ACCEPTED_IMAGE_TYPES.includes(file.type as (typeof ACCEPTED_IMAGE_TYPES)[number])) {
      setPhotoError("Use a JPG, PNG, WebP, GIF, or AVIF image.");
      return;
    }
    if (file.size > MAX_IMAGE_BYTES) {
      setPhotoError("Image must be 5 MB or smaller.");
      return;
    }
    setPhotoError(null);
    if (pending) URL.revokeObjectURL(pending.previewUrl);
    setPending({ file, previewUrl: URL.createObjectURL(file) });
  }

  function clearImage() {
    if (pending) {
      clearPending();
      return;
    }
    if (imageUrl) {
      setRemovedImageUrl(imageUrl);
      setImageUrl(null);
    }
  }

  const preview = pending?.previewUrl ?? imageUrl;

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        form.handleSubmit();
      }}
      aria-label="Delivery service form"
    >
      <FieldGroup className="gap-4 border-t pt-4">
        <form.Field name="name">
          {(field) => (
            <FormTextField
              id="delivery-name"
              label={t.adminDeliveryServiceForm.name}
              field={field}
            />
          )}
        </form.Field>
        <form.Field name="slug">
          {(field) => (
            <div className="grid gap-1.5">
              <Label htmlFor="delivery-slug">{t.adminDeliveryServiceForm.slug}</Label>
              <Input
                id="delivery-slug"
                value={field.state.value}
                onBlur={field.handleBlur}
                onChange={(e) => {
                  setSlugTouched(e.target.value.trim().length > 0);
                  field.handleChange(e.target.value);
                }}
                placeholder="iu-delivery-service"
              />
              <p className="text-xs text-muted-foreground">{t.adminDeliveryServiceForm.slugHint}</p>
            </div>
          )}
        </form.Field>

        <form.Field name="descriptionMy">
          {(field) => (
            <div className="grid gap-1.5">
              <Label htmlFor="delivery-description-my">
                {t.adminDeliveryServiceForm.descriptionMy}
              </Label>
              <Textarea
                id="delivery-description-my"
                value={field.state.value}
                onBlur={field.handleBlur}
                onChange={(e) => field.handleChange(e.target.value)}
                rows={4}
              />
            </div>
          )}
        </form.Field>
        <form.Field name="descriptionEn">
          {(field) => (
            <div className="grid gap-1.5">
              <Label htmlFor="delivery-description-en">
                {t.adminDeliveryServiceForm.descriptionEn}
              </Label>
              <Textarea
                id="delivery-description-en"
                value={field.state.value}
                onBlur={field.handleBlur}
                onChange={(e) => field.handleChange(e.target.value)}
                rows={4}
              />
            </div>
          )}
        </form.Field>

        <form.Field name="servicesMyText">
          {(field) => (
            <div className="grid gap-1.5">
              <Label htmlFor="delivery-services-my">{t.adminDeliveryServiceForm.servicesMy}</Label>
              <Textarea
                id="delivery-services-my"
                value={field.state.value}
                onBlur={field.handleBlur}
                onChange={(e) => field.handleChange(e.target.value)}
                rows={5}
                placeholder={"အစားအသောက် ပို့ဆောင်ခြင်း\nဈေးဝယ်ပေးခြင်း"}
              />
              <p className="text-xs text-muted-foreground">
                {t.adminDeliveryServiceForm.servicesHint}
              </p>
            </div>
          )}
        </form.Field>
        <form.Field name="servicesEnText">
          {(field) => (
            <div className="grid gap-1.5">
              <Label htmlFor="delivery-services-en">{t.adminDeliveryServiceForm.servicesEn}</Label>
              <Textarea
                id="delivery-services-en"
                value={field.state.value}
                onBlur={field.handleBlur}
                onChange={(e) => field.handleChange(e.target.value)}
                rows={5}
                placeholder={"Food delivery\nShopping assistance"}
              />
              <p className="text-xs text-muted-foreground">
                {t.adminDeliveryServiceForm.servicesHint}
              </p>
            </div>
          )}
        </form.Field>

        <form.Field name="phoneNumbersText">
          {(field) => (
            <div className="grid gap-1.5">
              <Label htmlFor="delivery-phones">{t.adminDeliveryServiceForm.phoneNumbers}</Label>
              <Textarea
                id="delivery-phones"
                value={field.state.value}
                onBlur={field.handleBlur}
                onChange={(e) => field.handleChange(e.target.value)}
                rows={3}
                placeholder={"09 254 152 495\n09 696 186 480"}
              />
              <p className="text-xs text-muted-foreground">
                {t.adminDeliveryServiceForm.phoneNumbersHint}
              </p>
            </div>
          )}
        </form.Field>

        <div className="grid gap-4 sm:grid-cols-3">
          <form.Field name="operatingDays">
            {(field) => (
              <FormTextField
                id="delivery-days"
                label={t.adminDeliveryServiceForm.operatingDays}
                field={field}
                placeholder="Daily"
              />
            )}
          </form.Field>
          <form.Field name="operatingOpen">
            {(field) => (
              <div className="grid gap-1.5">
                <Label htmlFor="delivery-open">{t.adminDeliveryServiceForm.operatingOpen}</Label>
                <Input
                  id="delivery-open"
                  type="time"
                  step="60"
                  value={field.state.value}
                  onBlur={field.handleBlur}
                  onChange={(event) => field.handleChange(event.target.value)}
                  className="appearance-none bg-background [&::-webkit-calendar-picker-indicator]:hidden [&::-webkit-calendar-picker-indicator]:appearance-none"
                />
              </div>
            )}
          </form.Field>
          <form.Field name="operatingClose">
            {(field) => (
              <div className="grid gap-1.5">
                <Label htmlFor="delivery-close">{t.adminDeliveryServiceForm.operatingClose}</Label>
                <Input
                  id="delivery-close"
                  type="time"
                  step="60"
                  value={field.state.value}
                  onBlur={field.handleBlur}
                  onChange={(event) => field.handleChange(event.target.value)}
                  className="appearance-none bg-background [&::-webkit-calendar-picker-indicator]:hidden [&::-webkit-calendar-picker-indicator]:appearance-none"
                />
              </div>
            )}
          </form.Field>
        </div>

        <form.Field name="coverage">
          {(field) => (
            <FormTextField
              id="delivery-coverage"
              label={t.adminDeliveryServiceForm.coverage}
              field={field}
            />
          )}
        </form.Field>
        <form.Field name="address">
          {(field) => (
            <div className="grid gap-1.5">
              <Label htmlFor="delivery-address">{t.adminDeliveryServiceForm.address}</Label>
              <Textarea
                id="delivery-address"
                value={field.state.value}
                onBlur={field.handleBlur}
                onChange={(e) => field.handleChange(e.target.value)}
                rows={2}
              />
            </div>
          )}
        </form.Field>

        <form.Field name="paymentInfoMy">
          {(field) => (
            <div className="grid gap-1.5">
              <Label htmlFor="delivery-payment-my">
                {t.adminDeliveryServiceForm.paymentInfoMy}
              </Label>
              <Textarea
                id="delivery-payment-my"
                value={field.state.value}
                onBlur={field.handleBlur}
                onChange={(e) => field.handleChange(e.target.value)}
                rows={3}
              />
            </div>
          )}
        </form.Field>
        <form.Field name="paymentInfoEn">
          {(field) => (
            <div className="grid gap-1.5">
              <Label htmlFor="delivery-payment-en">
                {t.adminDeliveryServiceForm.paymentInfoEn}
              </Label>
              <Textarea
                id="delivery-payment-en"
                value={field.state.value}
                onBlur={field.handleBlur}
                onChange={(e) => field.handleChange(e.target.value)}
                rows={3}
              />
            </div>
          )}
        </form.Field>

        <form.Field name="telegramUrl">
          {(field) => (
            <FormTextField
              id="delivery-telegram"
              label={t.adminDeliveryServiceForm.telegramUrl}
              field={field}
              placeholder="https://t.me/..."
            />
          )}
        </form.Field>
        <form.Field name="facebookUrl">
          {(field) => (
            <FormTextField
              id="delivery-facebook"
              label={t.adminDeliveryServiceForm.facebookUrl}
              field={field}
              placeholder="https://facebook.com/..."
            />
          )}
        </form.Field>
        <form.Field name="tiktokUrl">
          {(field) => (
            <FormTextField
              id="delivery-tiktok"
              label={t.adminDeliveryServiceForm.tiktokUrl}
              field={field}
              placeholder="https://tiktok.com/@..."
            />
          )}
        </form.Field>
        <form.Field name="googleMapsUrl">
          {(field) => (
            <FormTextField
              id="delivery-google-maps"
              label={t.adminDeliveryServiceForm.googleMapsUrl}
              field={field}
              placeholder="https://maps.google.com/..."
            />
          )}
        </form.Field>

        <div className="grid gap-2">
          <Label htmlFor="delivery-image">{t.adminDeliveryServiceForm.image}</Label>
          <Input
            id="delivery-image"
            type="file"
            accept={ACCEPTED_IMAGE_TYPES.join(",")}
            onChange={(e) => selectFile(e.target.files?.[0])}
          />
          <p className="text-xs text-muted-foreground">{t.adminDeliveryServiceForm.imageHint}</p>
          {photoError ? <p className="text-xs text-destructive">{photoError}</p> : null}
          {preview ? (
            <div className="relative w-fit">
              {/* oxlint-disable-next-line nextjs/no-img-element -- local preview or external URL */}
              <img src={preview} alt="" className="h-28 w-28 rounded-xl border object-cover" />
              <Button
                type="button"
                variant="secondary"
                size="icon-xs"
                className="absolute -top-2 -right-2 rounded-full"
                aria-label={t.adminDeliveryServiceForm.removeImage}
                onClick={clearImage}
              >
                <X className="size-3" />
              </Button>
            </div>
          ) : null}
        </div>

        <form.Field name="isActive">
          {(field) => (
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={field.state.value}
                onChange={(e) => field.handleChange(e.target.checked)}
                className="size-4 rounded border-input"
              />
              {t.adminDeliveryServiceForm.visible}
            </label>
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
              ? t.adminDeliveryServiceForm.saving
              : service
                ? t.adminDeliveryServiceForm.saveChanges
                : t.adminDeliveryServiceForm.create}
          </Button>
          <Button type="button" variant="outline" onClick={onCancel} disabled={isSaving}>
            {t.adminDeliveryServiceForm.cancel}
          </Button>
        </div>
      </FieldGroup>
    </form>
  );
}
