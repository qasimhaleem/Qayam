"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ImagePlus,
  RotateCcw,
  Loader2,
  CheckCircle2,
  ExternalLink,
} from "lucide-react";
import DashboardShell from "@/components/dashboard/DashboardShell";
import SmartImage from "@/components/SmartImage";
import { uploadImageToCloud } from "@/lib/imageUpload";
import type { AreaSummary, WardenDTO } from "@/lib/types";

export default function AreaPhotoSwapsPage() {
  const router = useRouter();
  const [warden, setWarden] = useState<WardenDTO | null>(null);
  const [areas, setAreas] = useState<AreaSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [busySlug, setBusySlug] = useState<string | null>(null);
  const [toast, setToast] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    const token =
      typeof window !== "undefined" ? localStorage.getItem("token") : null;
    const headers: HeadersInit = token
      ? { Authorization: `Bearer ${token}` }
      : {};

    async function loadAreas() {
      try {
        const [meRes, areasRes] = await Promise.all([
          fetch("/api/auth/me", { headers }),
          fetch("/api/areas"),
        ]);

        if (!active) return;

        const meData = await meRes.json();
        if (!meRes.ok || !meData.success || !meData.data) {
          router.replace("/login");
          return;
        }
        setWarden(meData.data);

        const areasData = await areasRes.json();
        if (areasData.success && Array.isArray(areasData.data)) {
          setAreas(areasData.data);
        }
      } catch {
        if (active) setError("Could not load Peshawar areas.");
      } finally {
        if (active) setLoading(false);
      }
    }

    loadAreas();
    return () => {
      active = false;
    };
  }, [router]);

  const handleSwapPhoto = async (area: AreaSummary, file: File) => {
    if (!file) return;
    setBusySlug(area.slug);
    setError("");
    setToast("");

    try {
      const uploaded = await uploadImageToCloud(file, "areas");
      const token =
        typeof window !== "undefined" ? localStorage.getItem("token") : null;
      const headers: HeadersInit = {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      };

      const saveRes = await fetch(`/api/areas/${area.slug}`, {
        method: "PUT",
        headers,
        body: JSON.stringify({ image: uploaded.url }),
      });
      const saveJson = await saveRes.json();

      if (!saveRes.ok || !saveJson.success) {
        throw new Error(saveJson.error || "Could not save area photo.");
      }

      setAreas((prev) =>
        prev.map((a) =>
          a.slug === area.slug
            ? { ...a, image: saveJson.data.image, hasCustomPhoto: true }
            : a
        )
      );
      setToast(`${area.name} photo updated live across the website.`);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Photo swap failed. Please try again."
      );
    } finally {
      setBusySlug(null);
    }
  };

  const handleResetPhoto = async (area: AreaSummary) => {
    setBusySlug(area.slug);
    setError("");
    setToast("");

    try {
      const token =
        typeof window !== "undefined" ? localStorage.getItem("token") : null;
      const headers: HeadersInit = token
        ? { Authorization: `Bearer ${token}` }
        : {};
      const res = await fetch(`/api/areas/${area.slug}`, {
        method: "DELETE",
        headers,
      });
      const json = await res.json();

      if (!res.ok || !json.success) {
        throw new Error(json.error || "Could not reset photo.");
      }

      setAreas((prev) =>
        prev.map((a) =>
          a.slug === area.slug
            ? { ...a, image: json.data.image, hasCustomPhoto: false }
            : a
        )
      );
      setToast(`${area.name} restored to its default photo.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Reset failed.");
    } finally {
      setBusySlug(null);
    }
  };

  return (
    <DashboardShell warden={warden}>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-ink">
            Peshawar Area Photos
          </h1>
          <p className="text-sm text-ink-muted mt-1">
            Tap &ldquo;Swap Photo&rdquo; on any neighborhood to update its cover
            picture across the homepage and area pages instantly.
          </p>
        </div>

        {toast && (
          <div className="p-4 rounded-2xl bg-brand-soft border border-brand/20 text-brand text-sm font-semibold flex items-center gap-2 animate-fade-in">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            {toast}
          </div>
        )}

        {error && (
          <div className="p-4 rounded-2xl bg-error-soft text-error text-sm font-semibold">
            {error}
          </div>
        )}

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div
                key={n}
                className="h-64 rounded-2xl bg-surface border border-border animate-pulse"
              />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {areas.map((area) => {
              const isBusy = busySlug === area.slug;
              return (
                <div
                  key={area.slug}
                  className="rounded-2xl bg-surface border border-border overflow-hidden card-elevation flex flex-col"
                >
                  <div className="relative aspect-[16/10] bg-surface-subtle overflow-hidden">
                    <SmartImage
                      src={area.image}
                      alt={area.name}
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      className="object-cover"
                    />
                    {area.hasCustomPhoto && (
                      <span className="absolute top-2.5 left-2.5 z-10 px-2.5 py-0.5 rounded-full bg-brand text-white text-[10px] font-bold shadow-xs">
                        Custom Photo
                      </span>
                    )}
                    <Link
                      href={`/areas/${area.slug}`}
                      target="_blank"
                      title={`View ${area.name} page`}
                      className="absolute top-2.5 right-2.5 z-10 p-1.5 rounded-full bg-surface/90 text-ink hover:text-brand shadow-xs transition-colors"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                    </Link>
                  </div>

                  <div className="p-4 flex-1 flex flex-col justify-between gap-4">
                    <div>
                      <h2 className="text-base font-bold text-ink">
                        {area.name}
                      </h2>
                      <p className="text-xs text-ink-muted mt-0.5 line-clamp-2">
                        {area.tagline}
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <label className="flex-1 inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-brand hover:bg-brand-hover text-white text-xs font-bold transition-colors cursor-pointer">
                        <input
                          type="file"
                          accept="image/*"
                          disabled={isBusy}
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            e.target.value = "";
                            if (f) handleSwapPhoto(area, f);
                          }}
                          className="hidden"
                        />
                        {isBusy ? (
                          <>
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            Uploading...
                          </>
                        ) : (
                          <>
                            <ImagePlus className="w-3.5 h-3.5" />
                            Swap Photo
                          </>
                        )}
                      </label>

                      {area.hasCustomPhoto && (
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleResetPhoto(area)}
                          title="Reset to default photo"
                          className="p-2.5 rounded-xl border border-border text-ink-muted hover:text-error hover:border-error/40 transition-colors cursor-pointer disabled:opacity-50"
                        >
                          <RotateCcw className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </DashboardShell>
  );
}
