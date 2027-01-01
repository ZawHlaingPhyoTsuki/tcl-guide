"use client";

import { useState } from "react";
import { FlagIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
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

import { createPlaceReport } from "../reports-actions";
import { REPORT_REASONS, type ReportReason } from "../reports-schema";

export function ReportPlaceDialog({
  placeId,
  placeName,
  className,
}: {
  placeId: string;
  placeName: string;
  className?: string;
}) {
  const t = useDictionary();
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState<ReportReason>("wrong_info");
  const [details, setDetails] = useState("");
  const [contact, setContact] = useState("");
  const [website, setWebsite] = useState(""); // honeypot
  const [status, setStatus] = useState<"idle" | "saving" | "done" | "error" | "rate_limited">(
    "idle",
  );

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("saving");
    try {
      const result = await createPlaceReport({
        placeId,
        reason,
        details,
        contact: contact || undefined,
        website,
      });
      if (!result.ok) {
        setStatus("rate_limited");
        return;
      }
      setStatus("done");
      setDetails("");
      setContact("");
      setWebsite("");
      setReason("wrong_info");
    } catch {
      setStatus("error");
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) setStatus("idle");
      }}
    >
      <DialogTrigger
        aria-label={t.detail.reportIssue}
        className={
          className ??
          "inline-flex items-center gap-1.5 text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
        }
      >
        <FlagIcon className="size-4 shrink-0" aria-hidden />
        <span className={className ? "sr-only" : "flex-1 text-left leading-relaxed"}>
          {t.detail.reportIssue}
        </span>
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>{t.report.title}</DialogTitle>
          <DialogDescription>{t.report.description(placeName)}</DialogDescription>
        </DialogHeader>

        {status === "done" ? (
          <div className="grid gap-3 py-2">
            <p className="font-medium">{t.report.successTitle}</p>
            <p className="text-sm text-muted-foreground">{t.report.successBody}</p>
            <Button
              type="button"
              variant="secondary"
              onClick={() => {
                setOpen(false);
                setStatus("idle");
              }}
            >
              {t.report.close}
            </Button>
          </div>
        ) : (
          <form onSubmit={submit} className="grid gap-4">
            <div className="grid gap-2">
              <Label htmlFor="report-reason">{t.report.reason}</Label>
              <Select
                items={REPORT_REASONS.map((r) => ({ value: r, label: t.report.reasons[r] }))}
                value={reason}
                onValueChange={(next) => setReason(next as ReportReason)}
              >
                <SelectTrigger id="report-reason" className="w-full">
                  <SelectValue placeholder={t.report.reasonPlaceholder} />
                </SelectTrigger>
                <SelectContent alignItemWithTrigger={false}>
                  {REPORT_REASONS.map((r) => (
                    <SelectItem key={r} value={r}>
                      {t.report.reasons[r]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid gap-2">
              <Label htmlFor="report-details">{t.report.details}</Label>
              <Textarea
                id="report-details"
                value={details}
                onChange={(e) => setDetails(e.target.value)}
                placeholder={t.report.detailsPlaceholder}
                required
                minLength={10}
                maxLength={1000}
                rows={4}
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="report-contact">{t.report.contact}</Label>
              <Input
                id="report-contact"
                value={contact}
                onChange={(e) => setContact(e.target.value)}
                placeholder={t.report.contactPlaceholder}
                maxLength={200}
              />
            </div>

            {/* Honeypot */}
            <div className="absolute -left-[9999px]" aria-hidden="true">
              <label htmlFor="report-website">Website</label>
              <input
                id="report-website"
                tabIndex={-1}
                autoComplete="off"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
              />
            </div>

            {status === "error" ? (
              <p className="text-sm text-destructive">{t.report.error}</p>
            ) : null}
            {status === "rate_limited" ? (
              <p className="text-sm text-destructive">{t.report.rateLimited}</p>
            ) : null}

            <Button type="submit" disabled={status === "saving"}>
              {status === "saving" ? t.report.submitting : t.report.submit}
            </Button>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
