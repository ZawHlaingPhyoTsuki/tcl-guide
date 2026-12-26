"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";

import { Button } from "@/components/ui/button";

export function CopyUrl({
  url,
  copyLabel,
  copiedLabel,
}: {
  url: string;
  copyLabel: string;
  copiedLabel: string;
}) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // Clipboard may be unavailable (non-HTTPS/denied); user can still copy manually.
    }
  }

  return (
    <div className="flex flex-col gap-3 rounded-2xl border bg-card p-4 sm:flex-row sm:items-center sm:justify-between">
      <code className="min-w-0 break-all text-sm text-foreground">{url}</code>
      <Button
        type="button"
        variant="outline"
        size="sm"
        className="shrink-0 gap-2 self-start sm:self-auto"
        onClick={handleCopy}
        aria-label={copyLabel}
      >
        {copied ? <Check aria-hidden /> : <Copy aria-hidden />}
        {copied ? copiedLabel : copyLabel}
      </Button>
    </div>
  );
}
