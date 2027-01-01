"use client";

import { useState } from "react";
import { useForm } from "@tanstack/react-form";
import { MessageSquarePlusIcon } from "lucide-react";

import { Button, buttonVariants } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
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
import { useDictionary } from "@/i18n/dictionary-provider";

import { createPublicSubmission } from "../reports-actions";

type SubmissionKind = "new_place" | "new_delivery_service" | "other";

function FieldError({ errors }: { errors: Array<string | { message?: string } | undefined> }) {
  return (
    <>
      {errors.map((error) => {
        const message = typeof error === "string" ? error : error?.message;
        return message ? (
          <p key={message} className="text-sm text-destructive">
            {message}
          </p>
        ) : null;
      })}
    </>
  );
}

export function PublicSubmissionDialog() {
  const t = useDictionary();
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState<"idle" | "done" | "error" | "rate_limited">("idle");

  const kindOptions = [
    { value: "new_place", label: t.submission.kinds.new_place },
    { value: "new_delivery_service", label: t.submission.kinds.new_delivery_service },
    { value: "other", label: t.submission.kinds.other },
  ];

  const form = useForm({
    defaultValues: {
      kind: "new_place" as SubmissionKind,
      placeName: "",
      details: "",
      contact: "",
      website: "", // honeypot
    },
    onSubmit: async ({ value }) => {
      setStatus("idle");
      try {
        const result = await createPublicSubmission({
          kind: value.kind,
          placeName: value.placeName || undefined,
          details: value.details,
          contact: value.contact || undefined,
          website: value.website,
        });
        if (!result.ok) {
          setStatus("rate_limited");
          return;
        }
        setStatus("done");
        form.reset();
      } catch {
        setStatus("error");
      }
    },
  });

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) setStatus("idle");
      }}
    >
      <DialogTrigger className={buttonVariants({ size: "lg" })}>
        <MessageSquarePlusIcon className="size-4" aria-hidden />
        {t.submission.ctaButton}
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>{t.submission.title}</DialogTitle>
          <DialogDescription>{t.submission.description}</DialogDescription>
        </DialogHeader>

        {status === "done" ? (
          <div className="grid gap-3 py-2">
            <p className="font-medium">{t.submission.successTitle}</p>
            <p className="text-sm text-muted-foreground">{t.submission.successBody}</p>
            <Button
              type="button"
              variant="secondary"
              onClick={() => {
                setOpen(false);
                setStatus("idle");
              }}
            >
              {t.submission.close}
            </Button>
          </div>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              e.stopPropagation();
              void form.handleSubmit();
            }}
            className="grid gap-4"
          >
            <form.Field name="kind">
              {(field) => (
                <div className="grid gap-2">
                  <Label htmlFor={field.name}>{t.submission.kind}</Label>
                  <Select
                    items={kindOptions}
                    value={field.state.value}
                    onValueChange={(next) =>
                      field.handleChange((next as SubmissionKind) ?? "new_place")
                    }
                    onOpenChange={(nextOpen) => {
                      if (!nextOpen) field.handleBlur();
                    }}
                  >
                    <SelectTrigger id={field.name} className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent alignItemWithTrigger={false}>
                      {kindOptions.map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}
            </form.Field>

            <form.Subscribe selector={(state) => state.values.kind}>
              {(kind) =>
                kind === "new_place" || kind === "new_delivery_service" ? (
                  <form.Field
                    name="placeName"
                    validators={{
                      onSubmit: ({ value }) =>
                        value.trim()
                          ? undefined
                          : kind === "new_delivery_service"
                            ? t.submission.deliveryServiceNameRequired
                            : t.submission.placeNameRequired,
                    }}
                  >
                    {(field) => (
                      <div className="grid gap-2">
                        <Label htmlFor={field.name}>
                          {kind === "new_delivery_service"
                            ? t.submission.deliveryServiceName
                            : t.submission.placeName}
                        </Label>
                        <Input
                          id={field.name}
                          value={field.state.value}
                          onBlur={field.handleBlur}
                          onChange={(e) => field.handleChange(e.target.value)}
                          placeholder={
                            kind === "new_delivery_service"
                              ? t.submission.deliveryServiceNamePlaceholder
                              : t.submission.placeNamePlaceholder
                          }
                          maxLength={200}
                        />
                        <FieldError errors={field.state.meta.errors} />
                      </div>
                    )}
                  </form.Field>
                ) : null
              }
            </form.Subscribe>

            <form.Subscribe selector={(state) => state.values.kind}>
              {(kind) => (
                <form.Field
                  name="details"
                  validators={{
                    onSubmit: ({ value }) =>
                      value.trim().length >= 10 ? undefined : t.submission.detailsRequired,
                  }}
                >
                  {(field) => (
                    <div className="grid gap-2">
                      <Label htmlFor={field.name}>{t.submission.details}</Label>
                      <Textarea
                        id={field.name}
                        value={field.state.value}
                        onBlur={field.handleBlur}
                        onChange={(e) => field.handleChange(e.target.value)}
                        placeholder={
                          kind === "other"
                            ? t.submission.detailsOtherPlaceholder
                            : t.submission.detailsPlaceholder
                        }
                        maxLength={1000}
                        rows={4}
                      />
                      <FieldError errors={field.state.meta.errors} />
                    </div>
                  )}
                </form.Field>
              )}
            </form.Subscribe>

            <form.Field name="contact">
              {(field) => (
                <div className="grid gap-2">
                  <Label htmlFor={field.name}>{t.submission.contact}</Label>
                  <Input
                    id={field.name}
                    value={field.state.value}
                    onBlur={field.handleBlur}
                    onChange={(e) => field.handleChange(e.target.value)}
                    placeholder={t.submission.contactPlaceholder}
                    maxLength={200}
                  />
                </div>
              )}
            </form.Field>

            {/* Honeypot */}
            <form.Field name="website">
              {(field) => (
                <div className="absolute -left-[9999px]" aria-hidden="true">
                  <label htmlFor={field.name}>Website</label>
                  <input
                    id={field.name}
                    tabIndex={-1}
                    autoComplete="off"
                    value={field.state.value}
                    onChange={(e) => field.handleChange(e.target.value)}
                  />
                </div>
              )}
            </form.Field>

            {status === "error" ? (
              <p className="text-sm text-destructive">{t.submission.error}</p>
            ) : null}
            {status === "rate_limited" ? (
              <p className="text-sm text-destructive">{t.submission.rateLimited}</p>
            ) : null}

            <form.Subscribe selector={(state) => state.isSubmitting}>
              {(isSubmitting) => (
                <Button type="submit" disabled={isSubmitting}>
                  {isSubmitting ? t.submission.submitting : t.submission.submit}
                </Button>
              )}
            </form.Subscribe>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
