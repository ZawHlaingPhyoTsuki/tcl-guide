"use client";

import { useState } from "react";
import { Share2 } from "lucide-react";

import type { VariantProps } from "class-variance-authority";
import { cn } from "cn";

import { buttonVariants } from "@/components/ui/button";

export function SharePlaceButton({
  title,
  label,
  copiedLabel,
  variant = "outline",
}: {
  title: string;
  label: string;
  copiedLabel: string;
  variant?: VariantProps<typeof buttonVariants>["variant"];
}) {
  const [copied, setCopied] = useState(false);

  async function share() {
    const url = window.location.href;
    if (navigator.share) {
      await navigator.share({ title, url });
      return;
    }
    await navigator.clipboard.writeText(url);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  }

  return (
    <button
      type="button"
      onClick={() => void share()}
      className={cn(buttonVariants({ variant }), "h-11 rounded-full px-4")}
    >
      <Share2 aria-hidden />
      {copied ? copiedLabel : label}
    </button>
  );
}
