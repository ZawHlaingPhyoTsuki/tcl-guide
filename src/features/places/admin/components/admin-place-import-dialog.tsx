"use client";

import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Textarea } from "@/components/ui/textarea";
import { useDictionary } from "@/i18n/dictionary-provider";

import {
  commitPlaceImport,
  previewPlaceImport,
  type PlaceImportPreview,
  type PlaceImportResult,
} from "../../places-actions";

const IMPORT_TEMPLATE = `[
  {
    "nameMy": "မြန်မာအမည်",
    "nameEn": "English name",
    "slug": "optional-custom-slug",
    "categorySlug": "cafe",
    "areaSlug": "downtown",
    "descriptionMy": null,
    "descriptionEn": null,
    "addressText": null,
    "phone": null,
    "phoneSecondary": null,
    "facebookUrl": "https://facebook.com/...",
    "tiktokUrl": "https://www.tiktok.com/@...",
    "googleMapsUrl": "https://maps.app.goo.gl/...",
    "telegramHandle": "channel_or_handle",
    "hoursText": "09:00-18:00",
    "priceMin": 100,
    "priceMax": 300,
    "tags": ["dine-in", "takeaway"],
    "latitude": 20.4448,
    "longitude": 99.8796,
    "photos": []
  }
]`;

type PreviewState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "ready"; preview: PlaceImportPreview; fileName: string };

export function AdminPlaceImportDialog() {
  const t = useDictionary();
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  const [state, setState] = useState<PreviewState>({ status: "idle" });
  const [rawRows, setRawRows] = useState<unknown>(null);
  const [result, setResult] = useState<PlaceImportResult | null>(null);
  const [importError, setImportError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [jsonText, setJsonText] = useState("");
  const [isPending, startTransition] = useTransition();

  function reset() {
    setState({ status: "idle" });
    setRawRows(null);
    setResult(null);
    setImportError(null);
    setJsonText("");
    if (inputRef.current) inputRef.current.value = "";
  }

  async function loadPreview(text: string, sourceName: string) {
    setResult(null);
    setImportError(null);
    setState({ status: "loading" });
    let parsed: unknown;
    try {
      parsed = JSON.parse(text);
    } catch {
      setState({ status: "error", message: t.adminImport.invalidJson });
      return;
    }
    setRawRows(parsed);
    try {
      const preview = await previewPlaceImport(parsed);
      if ("error" in preview) {
        setState({ status: "error", message: preview.error });
        return;
      }
      setState({ status: "ready", preview, fileName: sourceName });
    } catch {
      setState({ status: "error", message: t.adminImport.previewFailed });
    }
  }

  async function handleFile(file: File | undefined) {
    if (!file) {
      setState({ status: "idle" });
      setRawRows(null);
      return;
    }
    try {
      const text = await file.text();
      setJsonText(text);
      await loadPreview(text, file.name);
    } catch {
      setState({ status: "error", message: t.adminImport.previewFailed });
    }
  }

  async function handlePastePreview() {
    const text = jsonText.trim();
    if (!text) return;
    await loadPreview(text, t.adminImport.pastedJson);
  }

  function handleImport() {
    if (!rawRows) return;
    setImportError(null);
    startTransition(async () => {
      const response = await commitPlaceImport(rawRows);
      if ("error" in response) {
        setImportError(response.error);
        return;
      }
      setResult(response);
      if (response.imported > 0) router.refresh();
    });
  }

  const preview = state.status === "ready" ? state.preview : null;

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) reset();
      }}
    >
      <DialogTrigger render={<Button variant="outline" />}>{t.adminImport.button}</DialogTrigger>
      <DialogContent className="max-h-[calc(100dvh-2rem)] gap-0 overflow-hidden p-0 sm:max-w-4xl">
        <DialogHeader className="border-b px-6 py-4">
          <DialogTitle>{t.adminImport.title}</DialogTitle>
          <DialogDescription>{t.adminImport.description}</DialogDescription>
        </DialogHeader>
        <ScrollArea className="max-h-[calc(100dvh-10rem)] px-6 py-4">
          <div className="grid gap-4">
            <div className="grid gap-2">
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-medium">{t.adminImport.templateLabel}</p>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(IMPORT_TEMPLATE);
                      setCopied(true);
                      setTimeout(() => setCopied(false), 1500);
                    } catch {
                      // Clipboard can be blocked; template remains visible for manual copy.
                    }
                  }}
                >
                  {copied ? t.adminImport.copied : t.adminImport.copyTemplate}
                </Button>
              </div>
              <p className="text-xs text-muted-foreground">{t.adminImport.templateHint}</p>
              <pre className="max-h-48 overflow-auto rounded-md border bg-muted/30 p-3 text-xs">
                <code>{IMPORT_TEMPLATE}</code>
              </pre>
            </div>

            <div className="grid gap-2">
              <label htmlFor="import-json" className="text-sm font-medium">
                {t.adminImport.pasteLabel}
              </label>
              <Textarea
                id="import-json"
                value={jsonText}
                onChange={(event) => setJsonText(event.target.value)}
                placeholder={t.adminImport.pastePlaceholder}
                className="max-h-56 min-h-32 font-mono text-xs"
              />
              <div className="flex flex-wrap items-center gap-2">
                <Button
                  type="button"
                  variant="secondary"
                  onClick={handlePastePreview}
                  disabled={state.status === "loading" || !jsonText.trim()}
                >
                  {t.adminImport.checkJson}
                </Button>
                <label className="text-xs text-muted-foreground">
                  {t.adminImport.orUploadFile}{" "}
                  <input
                    ref={inputRef}
                    type="file"
                    accept=".json,application/json"
                    className="sr-only"
                    onChange={(event) => handleFile(event.target.files?.[0])}
                  />
                  <span className="cursor-pointer underline underline-offset-4">
                    {t.adminImport.chooseFile}
                  </span>
                </label>
              </div>
            </div>

            {state.status === "loading" ? (
              <p className="text-sm text-muted-foreground">{t.adminImport.checking}</p>
            ) : null}
            {state.status === "error" ? (
              <p role="alert" className="text-sm text-destructive">
                {state.message}
              </p>
            ) : null}

            {preview ? (
              <div className="grid gap-3">
                <div className="flex flex-wrap gap-2 text-sm">
                  <Badge variant="outline">{t.adminImport.total(preview.summary.total)}</Badge>
                  <Badge>{t.adminImport.valid(preview.summary.valid)}</Badge>
                  <Badge variant="secondary">
                    {t.adminImport.duplicate(preview.summary.duplicate)}
                  </Badge>
                  <Badge variant="destructive">
                    {t.adminImport.invalid(preview.summary.invalid)}
                  </Badge>
                </div>

                <div className="overflow-x-auto rounded-md border">
                  <table className="w-full text-sm">
                    <thead className="bg-muted/50 text-left">
                      <tr>
                        <th className="px-3 py-2 font-medium">{t.adminImport.colRow}</th>
                        <th className="px-3 py-2 font-medium">{t.adminImport.colName}</th>
                        <th className="px-3 py-2 font-medium">{t.adminImport.colCategory}</th>
                        <th className="px-3 py-2 font-medium">{t.adminImport.colArea}</th>
                        <th className="px-3 py-2 font-medium">{t.adminImport.colPhone}</th>
                        <th className="px-3 py-2 font-medium">{t.adminImport.colStatus}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {preview.rows.map((row) => (
                        <tr key={row.index} className="border-t align-top">
                          <td className="px-3 py-2 tabular-nums text-muted-foreground">
                            {row.index + 1}
                          </td>
                          <td className="px-3 py-2">
                            <div className="font-medium">{row.nameMy || "—"}</div>
                            {row.nameEn ? (
                              <div className="text-xs text-muted-foreground">{row.nameEn}</div>
                            ) : null}
                          </td>
                          <td className="px-3 py-2">{row.category || "—"}</td>
                          <td className="px-3 py-2">{row.area || "—"}</td>
                          <td className="px-3 py-2">{row.phone || "—"}</td>
                          <td className="px-3 py-2">
                            <div className="flex items-center gap-2">
                              <Badge
                                variant={
                                  row.status === "valid"
                                    ? "default"
                                    : row.status === "duplicate"
                                      ? "secondary"
                                      : "destructive"
                                }
                              >
                                {row.status === "valid"
                                  ? t.adminImport.statusValid
                                  : row.status === "duplicate"
                                    ? t.adminImport.statusDuplicate
                                    : t.adminImport.statusInvalid}
                              </Badge>
                            </div>
                            {row.duplicateReason ? (
                              <p className="mt-1 text-xs text-muted-foreground">
                                {row.duplicateReason}
                              </p>
                            ) : null}
                            {row.errors.length > 0 ? (
                              <ul className="mt-1 grid gap-1 text-xs text-destructive">
                                {row.errors.map((error, i) => (
                                  <li key={i}>{error}</li>
                                ))}
                              </ul>
                            ) : null}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {importError ? (
                  <p role="alert" className="text-sm text-destructive">
                    {importError}
                  </p>
                ) : null}

                {result ? (
                  <div className="rounded-md border bg-muted/30 p-3 text-sm">
                    <p className="font-medium">{t.adminImport.resultTitle}</p>
                    <p className="text-muted-foreground">{t.adminImport.resultSummary(result)}</p>
                    {result.errors.length > 0 ? (
                      <ul className="mt-2 grid gap-1 text-xs text-destructive">
                        {result.errors.map((error, i) => (
                          <li key={i}>{error}</li>
                        ))}
                      </ul>
                    ) : null}
                  </div>
                ) : null}

                <div className="flex flex-wrap gap-2">
                  <Button
                    onClick={handleImport}
                    disabled={isPending || preview.summary.valid === 0 || result !== null}
                  >
                    {isPending
                      ? t.adminImport.importing
                      : t.adminImport.importValid(preview.summary.valid)}
                  </Button>
                  <Button type="button" variant="outline" onClick={reset} disabled={isPending}>
                    {t.adminImport.clear}
                  </Button>
                </div>
              </div>
            ) : null}
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}
