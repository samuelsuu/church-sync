"use client";

/**
 * ImageUpload — a reusable avatar/photo upload control.
 *
 * Click (or drag-and-drop) to pick an image, which is validated client-side
 * (JPEG/PNG/WebP, ≤ 5 MB) and handed to the caller's `onUpload`. The actual
 * request lives with the caller so this stays endpoint-agnostic.
 */

import * as React from "react";
import { toast } from "sonner";
import { Camera, ImageIcon, Loader2, Trash2, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getErrorMessage } from "@/lib/errors";
import { cn, initials } from "@/lib/utils";

/** Matches the backend: JPEG / PNG / WebP, max 5 MB. */
const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp"];
const ACCEPT_ATTR = ACCEPTED_TYPES.join(",");
const MAX_BYTES = 5 * 1024 * 1024;

interface ImageUploadProps {
  /** Display name — drives the initials fallback when there's no image. */
  name: string;
  /** Current image URL to preview. */
  value?: string | null;
  /** Performs the upload. Resolve on success; throw to surface an error. */
  onUpload: (file: File) => Promise<void>;
  /** Optional remove handler — a "Remove" button shows when both this and a value exist. */
  onRemove?: () => Promise<void> | void;
  /** "circle" for avatars, "rounded" for member photos. */
  shape?: "circle" | "rounded";
  disabled?: boolean;
  uploadLabel?: string;
}

export function ImageUpload({
  name,
  value,
  onUpload,
  onRemove,
  shape = "circle",
  disabled = false,
  uploadLabel = "Upload photo",
}: ImageUploadProps) {
  const inputRef = React.useRef<HTMLInputElement>(null);
  const [busy, setBusy] = React.useState<"upload" | "remove" | null>(null);
  const [dragOver, setDragOver] = React.useState(false);
  const isBusy = busy !== null;
  const locked = disabled || isBusy;

  async function handleFile(file: File | null | undefined) {
    if (!file) return;
    if (!ACCEPTED_TYPES.includes(file.type)) {
      toast.error("Unsupported file — use a JPEG, PNG, or WebP image.");
      return;
    }
    if (file.size > MAX_BYTES) {
      toast.error("That image is too large — the limit is 5 MB.");
      return;
    }
    setBusy("upload");
    try {
      await onUpload(file);
      toast.success("Photo uploaded.");
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setBusy(null);
    }
  }

  async function handleRemove() {
    if (!onRemove) return;
    setBusy("remove");
    try {
      await onRemove();
      toast.success("Photo removed.");
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setBusy(null);
    }
  }

  const radius = shape === "circle" ? "rounded-full" : "rounded-2xl";

  return (
    <div className="flex items-center gap-4">
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        disabled={locked}
        onDragOver={(e) => {
          if (locked) return;
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          if (locked) return;
          e.preventDefault();
          setDragOver(false);
          void handleFile(e.dataTransfer.files?.[0]);
        }}
        aria-label={uploadLabel}
        className={cn(
          "group relative flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden border-2 border-dashed bg-surface-muted/60 transition-all",
          radius,
          dragOver
            ? "border-primary bg-primary-soft"
            : "border-border hover:border-primary/50",
          locked && "cursor-not-allowed opacity-80",
        )}
      >
        {value ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={value}
            alt={name}
            className="h-full w-full object-cover"
          />
        ) : (
          <span className="flex flex-col items-center gap-1 text-muted-foreground">
            <ImageIcon className="h-5 w-5" />
            <span className="text-lg font-semibold">{initials(name)}</span>
          </span>
        )}

        {/* Hover prompt */}
        {!isBusy && (
          <span className="absolute inset-0 flex items-center justify-center bg-black/45 text-white opacity-0 transition-opacity group-hover:opacity-100">
            <Camera className="h-5 w-5" />
          </span>
        )}

        {/* Busy overlay */}
        {isBusy && (
          <span className="absolute inset-0 flex items-center justify-center bg-black/55 text-white">
            <Loader2 className="h-5 w-5 animate-spin" />
          </span>
        )}
      </button>

      <div className="space-y-2">
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => inputRef.current?.click()}
            disabled={locked}
          >
            <Upload className="h-3.5 w-3.5" />
            {uploadLabel}
          </Button>
          {value && onRemove && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => void handleRemove()}
              disabled={locked}
            >
              <Trash2 className="h-3.5 w-3.5" />
              Remove
            </Button>
          )}
        </div>
        <p className="text-xs text-muted-foreground">
          JPEG, PNG, or WebP · up to 5 MB. Drag &amp; drop works too.
        </p>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept={ACCEPT_ATTR}
        className="hidden"
        onChange={(e) => {
          void handleFile(e.target.files?.[0]);
          // Reset so picking the same file again still fires `change`.
          e.target.value = "";
        }}
      />
    </div>
  );
}
