"use client";

import { useDict } from "@/components/i18n/use-dict";
import { ImageUp } from "lucide-react";
import { useId, useState, type DragEvent } from "react";
import { cn } from "@/lib/cn";

type DropzoneProps = {
  /** Accessible name, e.g. "Upload a photo of the QR code". */
  label: string;
  /** MIME types, e.g. ["image/png","image/jpeg","image/webp"]. */
  accept: string[];
  maxBytes: number;
  /** Plain-language statement of where the file goes (DESIGN.md §8: provider disclosure). */
  disclosure: string;
  onFile: (file: File) => void;
  disabled?: boolean;
};

function formatBytes(n: number): string {
  return n >= 1024 * 1024 ? `${Math.round(n / (1024 * 1024))} MB` : `${Math.round(n / 1024)} KB`;
}

/** Drop area backed by a native file input. Validates type and size client-side (server re-validates). */
export function Dropzone({ label, accept, maxBytes, disclosure, onFile, disabled }: DropzoneProps) {
  const hintId = useId();
  const t = useDict().dropzone;
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const accepts = accept.map((type) => type.split("/")[1]?.toUpperCase()).join(", ");

  const take = (file: File | undefined) => {
    if (!file) return;
    if (!accept.includes(file.type)) {
      setError(t.badType(accepts));
      return;
    }
    if (file.size > maxBytes) {
      setError(t.tooBig(formatBytes(maxBytes)));
      return;
    }
    setError(null);
    onFile(file);
  };

  const onDrop = (e: DragEvent) => {
    e.preventDefault();
    setDragging(false);
    if (!disabled) take(e.dataTransfer.files[0]);
  };

  return (
    <div className="flex flex-col gap-2">
      {/* A native file input inside a <label>: keyboard, screen readers and clicks all work
          without custom roles. The visible text is the accessible name. */}
      <label
        onDragOver={(e) => {
          e.preventDefault();
          if (!disabled) setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        className={cn(
          "flex min-h-44 cursor-pointer flex-col items-center justify-center gap-3 rounded-[var(--radius-card)] border-2 border-dashed px-6 py-8 text-center",
          "transition-colors duration-[var(--dur-small)]",
          "has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-offset-2 has-[input:focus-visible]:outline-[var(--brand-600)]",
          dragging ? "border-brand bg-brand-tint" : "border-line-strong bg-surface hover:bg-paper-sunken",
          disabled && "cursor-not-allowed opacity-50",
        )}
      >
        <ImageUp aria-hidden="true" className="size-7 text-brand" strokeWidth={1.75} />
        <span className="font-medium text-ink-900">
          <span className="sr-only">{label}: </span>
          {t.drop} <span className="text-brand underline underline-offset-2">{t.choose}</span>
        </span>
        <span id={hintId} className="text-sm text-ink-500">
          {accepts} · {t.upTo(formatBytes(maxBytes))}
        </span>
        <input
          type="file"
          accept={accept.join(",")}
          disabled={disabled}
          aria-describedby={hintId}
          className="sr-only"
          onChange={(e) => {
            take(e.target.files?.[0]);
            e.target.value = "";
          }}
        />
      </label>
      {error && (
        <p role="alert" className="text-sm text-risk-critical">
          {error}
        </p>
      )}
      <p className="text-sm text-ink-500">{disclosure}</p>
    </div>
  );
}
