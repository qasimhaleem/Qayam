"use client";

import { useState, type ChangeEvent } from "react";
import { CloudUpload, Star, Trash2, Loader2, CheckCircle2 } from "lucide-react";
import SmartImage from "../SmartImage";
import { uploadImageToCloud } from "@/lib/imageUpload";
import { cn } from "@/lib/utils";

interface PhotoUploaderProps {
  images?: string[];
  onChange: (next: string[]) => void;
  maxPhotos?: number;
}

export default function PhotoUploader({
  images = [],
  onChange,
  maxPhotos = 8,
}: PhotoUploaderProps) {
  const [uploading, setUploading] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");
  const [error, setError] = useState("");

  const handleFiles = async (e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    e.target.value = "";
    if (!files.length) return;

    const remaining = maxPhotos - images.length;
    if (remaining <= 0) {
      setError(`Maximum ${maxPhotos} photos allowed.`);
      return;
    }

    const batch = files.slice(0, remaining);
    setUploading(true);
    setError("");
    setStatusMsg("");

    try {
      const uploadedUrls: string[] = [];
      let usedCloud = false;

      for (const file of batch) {
        const res = await uploadImageToCloud(file, "hostels");
        uploadedUrls.push(res.url);
        if (res.storage === "cloudinary") usedCloud = true;
      }

      onChange([...images, ...uploadedUrls]);
      setStatusMsg(
        usedCloud
          ? `${uploadedUrls.length} photo${
              uploadedUrls.length > 1 ? "s" : ""
            } uploaded to cloud CDN.`
          : `${uploadedUrls.length} photo${
              uploadedUrls.length > 1 ? "s" : ""
            } optimized and added.`
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to upload photos. Please try again."
      );
    } finally {
      setUploading(false);
    }
  };

  const makeCover = (index: number) => {
    if (index === 0) return;
    const next = [...images];
    const [picked] = next.splice(index, 1);
    next.unshift(picked);
    onChange(next);
  };

  const removePhoto = (index: number) => {
    onChange(images.filter((_, idx) => idx !== index));
  };

  return (
    <div className="space-y-4">
      <label
        className={cn(
          "flex flex-col items-center justify-center gap-2.5 p-7 rounded-2xl border-2 border-dashed transition-all text-center",
          uploading || images.length >= maxPhotos
            ? "border-border bg-surface-subtle opacity-60 cursor-not-allowed"
            : "border-brand/35 bg-brand-soft/35 hover:bg-brand-soft/60 cursor-pointer"
        )}
      >
        <input
          type="file"
          accept="image/*"
          multiple
          disabled={uploading || images.length >= maxPhotos}
          onChange={handleFiles}
          className="hidden"
        />

        {uploading ? (
          <>
            <Loader2 className="w-8 h-8 text-brand animate-spin" />
            <p className="text-sm font-semibold text-ink">
              Optimizing &amp; uploading photos...
            </p>
          </>
        ) : (
          <>
            <div className="w-11 h-11 rounded-full bg-surface text-brand flex items-center justify-center shadow-xs">
              <CloudUpload className="w-5 h-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-ink">
                Tap to choose photos ({images.length}/{maxPhotos})
              </p>
              <p className="text-xs text-ink-muted mt-0.5">
                Add clear photos of rooms, building front, and dining area.
                Auto-compressed for fast loading.
              </p>
            </div>
          </>
        )}
      </label>

      {error && (
        <p className="text-xs font-semibold text-error bg-error-soft px-3.5 py-2.5 rounded-xl">
          {error}
        </p>
      )}

      {statusMsg && !error && (
        <p className="text-xs font-semibold text-brand bg-brand-soft px-3.5 py-2 rounded-xl inline-flex items-center gap-1.5">
          <CheckCircle2 className="w-3.5 h-3.5" />
          {statusMsg}
        </p>
      )}

      {images.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {images.map((src, idx) => (
            <div
              key={`${idx}-${src.slice(0, 28)}`}
              className={cn(
                "rounded-xl overflow-hidden border bg-surface flex flex-col",
                idx === 0
                  ? "border-brand ring-2 ring-brand/15"
                  : "border-border"
              )}
            >
              <div className="relative aspect-[4/3] bg-surface-subtle">
                <SmartImage
                  src={src}
                  alt={`Hostel photo ${idx + 1}`}
                  sizes="(max-width: 640px) 50vw, 25vw"
                  quality={70}
                  className="object-cover"
                />
                {idx === 0 && (
                  <span className="absolute top-2 left-2 z-10 px-2 py-0.5 rounded-full bg-brand text-white text-[10px] font-bold">
                    Main Cover
                  </span>
                )}
              </div>

              {/* Always-visible mobile-friendly controls */}
              <div className="p-1.5 flex items-center justify-between gap-1 bg-surface border-t border-border/70">
                {idx === 0 ? (
                  <span className="text-[11px] font-semibold text-brand px-1.5">
                    Cover photo
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => makeCover(idx)}
                    className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-semibold text-ink-muted hover:text-brand hover:bg-brand-soft transition-colors cursor-pointer"
                  >
                    <Star className="w-3 h-3" />
                    Set cover
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => removePhoto(idx)}
                  aria-label="Remove photo"
                  className="p-1.5 rounded-lg text-ink-muted hover:text-error hover:bg-error-soft transition-colors cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
