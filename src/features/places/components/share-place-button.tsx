"use client";

import { useState } from "react";
import { Share2 } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";

export function SharePlaceButton({
  title,
  label,
  copiedLabel,
}: {
  title: string;
  label: string;
  copiedLabel: string;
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
      className={buttonVariants({ variant: "outline", size: "sm" })}
    >
      <Share2 aria-hidden />
      {copied ? copiedLabel : label}
    </button>
  );
}
