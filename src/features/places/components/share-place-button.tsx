"use client";

import { useState } from "react";
import { Check, Link2, Share2 } from "lucide-react";
import type { VariantProps } from "class-variance-authority";
import { cn } from "cn";

import { FacebookIcon, TelegramIcon, WhatsAppIcon, XIcon } from "@/components/icons/social-icons";
import { buttonVariants } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useDictionary } from "@/i18n/dictionary-provider";

export function SharePlaceButton({
  url,
  title,
  label,
  copiedLabel,
  variant = "outline",
}: {
  url: string;
  title: string;
  label: string;
  copiedLabel: string;
  variant?: VariantProps<typeof buttonVariants>["variant"];
}) {
  const t = useDictionary();
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [canNativeShare, setCanNativeShare] = useState(false);

  const encodedUrl = encodeURIComponent(url);
  const encodedTitle = encodeURIComponent(title);
  const encodedText = encodeURIComponent(`${title} ${url}`);

  const targets = [
    {
      label: "Facebook",
      icon: FacebookIcon,
      href: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}&quote=${encodedTitle}`,
    },
    {
      label: "WhatsApp",
      icon: WhatsAppIcon,
      href: `https://wa.me/?text=${encodedText}`,
    },
    {
      label: "Telegram",
      icon: TelegramIcon,
      href: `https://t.me/share/url?url=${encodedUrl}&text=${encodedTitle}`,
    },
    {
      label: "X",
      icon: XIcon,
      href: `https://twitter.com/intent/tweet?url=${encodedUrl}&text=${encodedTitle}`,
    },
  ];

  async function copyLink() {
    await navigator.clipboard.writeText(url);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  }

  async function nativeShare() {
    try {
      await navigator.share({ title, url });
      setOpen(false);
    } catch {
      // User dismissed the share sheet.
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (next) {
          setCopied(false);
          setCanNativeShare(typeof navigator.share === "function");
        }
      }}
    >
      <DialogTrigger
        aria-label={label}
        className={cn(buttonVariants({ variant }), "size-11 shrink-0 rounded-full bg-card p-0")}
      >
        <Share2 aria-hidden />
        <span className="sr-only">{label}</span>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{t.detail.share}</DialogTitle>
          <DialogDescription>{title}</DialogDescription>
        </DialogHeader>

        <div className="grid grid-cols-2 gap-2">
          {targets.map(({ label: targetLabel, icon: Icon, href }) => (
            <a
              key={targetLabel}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setOpen(false)}
              className="flex h-12 items-center gap-2.5 rounded-2xl border border-border bg-card px-3 text-sm font-medium transition-colors hover:border-primary/40 hover:bg-muted/50 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
            >
              <span className="grid size-8 shrink-0 place-items-center rounded-full bg-secondary text-primary">
                <Icon className="size-4" aria-hidden />
              </span>
              {targetLabel}
            </a>
          ))}
        </div>

        <div className="grid gap-2">
          <button
            type="button"
            onClick={() => void copyLink()}
            className={cn(
              buttonVariants({ variant: "outline" }),
              "h-11 w-full justify-start gap-2 rounded-2xl px-3",
            )}
          >
            {copied ? <Check aria-hidden /> : <Link2 className="size-4" aria-hidden />}
            {copied ? copiedLabel : t.detail.copyLink}
          </button>
          {canNativeShare ? (
            <button
              type="button"
              onClick={() => void nativeShare()}
              className={cn(
                buttonVariants({ variant: "outline" }),
                "h-11 w-full justify-start gap-2 rounded-2xl px-3",
              )}
            >
              <Share2 aria-hidden />
              {t.detail.moreShare}
            </button>
          ) : null}
        </div>
      </DialogContent>
    </Dialog>
  );
}
