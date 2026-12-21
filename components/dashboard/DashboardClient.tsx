"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Plus,
  Building2,
  BedDouble,
  Cloud,
  Edit3,
  Trash2,
  ExternalLink,
  MapPin,
  Search,
  CheckCircle2,
} from "lucide-react";
import DashboardShell from "./DashboardShell";
import SmartImage from "../SmartImage";
import { formatPrice } from "@/lib/utils";
import type { HostelDTO, WardenDTO } from "@/lib/types";

export default function DashboardClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const savedBanner = searchParams.get("saved") === "1";

  const [warden, setWarden] = useState<WardenDTO | null>(null);
  const [hostels, setHostels] = useState<HostelDTO[]>([]);
  const [cloudStatus, setCloudStatus] = useState<{ cloudEnabled?: boolean }>({
    cloudEnabled: false,
  });
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const token =
      typeof window !== "undefined" ? localStorage.getItem("token") : null;
    const headers: HeadersInit = token
      ? { Authorization: `Bearer ${token}` }
      : {};

    async function loadData() {
      try {
        const meRes = await fetch("/api/auth/me", { headers });
        const meData = await meRes.json();

        if (!active) return;

        if (!meRes.ok || !meData.success || !meData.data) {
          if (typeof window !== "undefined") localStorage.removeItem("token");
          router.replace("/login");
          return;
        }

        setWarden(meData.data);

        const [hostelsRes, uploadRes] = await Promise.all([
          fetch(`/api/hostels?warden=${meData.data._id}&limit=100`, { headers }),
          fetch("/api/upload", { headers }),
        ]);

        if (!active) return;

        const hostelsJson = await hostelsRes.json();
        if (hostelsJson.success && Array.isArray(hostelsJson.data)) {
          setHostels(hostelsJson.data);
        }

        if (uploadRes.ok) {
          const uploadJson = await uploadRes.json();
          setCloudStatus(uploadJson);
        }
      } catch {
        // keep existing state
      } finally {
        if (active) setLoading(false);
      }
    }

    loadData();
    return () => {
      active = false;
    };
  }, [router]);

  const handleDelete = async (hostel: HostelDTO) => {
    const confirmed = window.confirm(
      `Remove "${hostel.name}" permanently? Students will no longer see it on Qayam.`
    );
    if (!confirmed) return;

    setDeletingId(hostel._id);
    try {
      const token =
        typeof window !== "undefined" ? localStorage.getItem("token") : null;
      const headers: HeadersInit = token
        ? { Authorization: `Bearer ${token}` }
        : {};
      const res = await fetch(`/api/hostels/${hostel._id}`, {
        method: "DELETE",
        headers,
      });
      const json = await res.json();
      if (json.success) {
        setHostels((prev) => prev.filter((h) => h._id !== hostel._id));
      } else {
        alert(json.error || "Could not delete hostel.");
      }
    } catch {
      alert("Network error. Please try again.");
    } finally {
      setDeletingId(null);
    }
  };

  const totalBeds = hostels.reduce(
    (sum, h) => sum + (Number(h.capacity) || 0),
    0
  );
  const filtered = query.trim()
    ? hostels.filter(
        (h) =>
          h.name.toLowerCase().includes(query.trim().toLowerCase()) ||
          (h.area || h.location || "")
            .toLowerCase()
            .includes(query.trim().toLowerCase())
      )
    : hostels;

  return (
    <DashboardShell warden={warden}>
      <div className="space-y-7">
        {/* Top Greeting & Big Action Button */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-ink">
              {warden?.name
                ? `Assalam-o-Alaikum, ${warden.name}`
                : "My Hostels"}
            </h1>
            <p className="text-sm text-ink-muted mt-1">
              Add, edit, or update your Peshawar hostels in one place.
            </p>
          </div>

          <Link
            href="/dashboard/add"
            className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-brand hover:bg-brand-hover text-white text-sm font-bold transition-all active:scale-[0.98] shadow-xs"
          >
            <Plus className="w-4 h-4" />
            Add New Hostel
          </Link>
        </div>

        {savedBanner && (
          <div className="p-4 rounded-2xl bg-brand-soft border border-brand/20 text-brand text-sm font-semibold flex items-center gap-2 animate-fade-in">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            Hostel saved! Your listing is now live for Peshawar students.
          </div>
        )}

        {/* 3 Real, Honest Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-5 rounded-2xl bg-surface border border-border flex items-center gap-4">
            <div className="w-11 h-11 rounded-xl bg-brand-soft text-brand flex items-center justify-center shrink-0">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-medium text-ink-subtle">
                Listed Hostels
              </p>
              <p className="text-2xl font-extrabold text-ink">
                {hostels.length}
              </p>
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-surface border border-border flex items-center gap-4">
            <div className="w-11 h-11 rounded-xl bg-accent-soft text-accent flex items-center justify-center shrink-0">
              <BedDouble className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-medium text-ink-subtle">Total Beds</p>
              <p className="text-2xl font-extrabold text-ink">{totalBeds}</p>
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-surface border border-border flex items-center gap-4">
            <div className="w-11 h-11 rounded-xl bg-surface-subtle text-brand flex items-center justify-center shrink-0">
              <Cloud className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-medium text-ink-subtle">
                Photo Uploads
              </p>
              <p className="text-sm font-bold text-ink mt-0.5">
                {cloudStatus.cloudEnabled
                  ? "Cloudinary CDN Active"
                  : "Auto-Optimized Ready"}
              </p>
            </div>
          </div>
        </div>

        {/* Search bar (only when there are multiple hostels) */}
        {hostels.length > 2 && (
          <div className="relative max-w-sm">
            <Search className="w-4 h-4 text-ink-subtle absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search your hostels..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-surface border border-border text-sm text-ink focus:outline-none focus:border-brand"
            />
          </div>
        )}

        {/* Hostel Cards List (Mobile-friendly, always-visible buttons) */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[1, 2].map((n) => (
              <div
                key={n}
                className="h-40 rounded-2xl bg-surface border border-border animate-pulse"
              />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-10 sm:p-14 rounded-2xl bg-surface border border-border text-center space-y-4">
            <div className="w-14 h-14 rounded-2xl bg-brand-soft text-brand flex items-center justify-center mx-auto">
              <Building2 className="w-7 h-7" />
            </div>
            <div className="space-y-1">
              <h2 className="text-lg font-bold text-ink">
                {hostels.length === 0
                  ? "No hostels published yet"
                  : "No matching hostel found"}
              </h2>
              <p className="text-sm text-ink-muted max-w-md mx-auto">
                {hostels.length === 0
                  ? "Add your first hostel in 2 minutes so students across Peshawar can call or WhatsApp you directly."
                  : "Try clearing your search box."}
              </p>
            </div>
            {hostels.length === 0 && (
              <Link
                href="/dashboard/add"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-brand hover:bg-brand-hover text-white text-sm font-bold transition-colors"
              >
                <Plus className="w-4 h-4" />
                Add Your First Hostel
              </Link>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {filtered.map((hostel) => (
              <div
                key={hostel._id}
                className="rounded-2xl bg-surface border border-border overflow-hidden card-elevation flex flex-col justify-between"
              >
                <div className="p-4 flex gap-4 items-start">
                  <div className="relative w-24 h-24 rounded-xl overflow-hidden shrink-0 bg-surface-subtle">
                    <SmartImage
                      src={hostel.image || "/images/hero-peshawar.jpg"}
                      alt={hostel.name}
                      sizes="96px"
                      quality={70}
                      className="object-cover"
                    />
                  </div>
                  <div className="flex-1 min-w-0 space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="px-2 py-0.5 rounded-full bg-brand-soft text-brand text-[11px] font-semibold">
                        {hostel.gender}
                      </span>
                      <span className="text-[11px] font-medium text-ink-subtle">
                        {hostel.capacity} beds
                      </span>
                    </div>

                    <h3 className="text-base font-bold text-ink truncate">
                      {hostel.name}
                    </h3>

                    <p className="text-xs text-ink-muted flex items-center gap-1 truncate">
                      <MapPin className="w-3.5 h-3.5 text-brand shrink-0" />
                      {hostel.area || hostel.location}, {hostel.city}
                    </p>

                    <p className="text-sm font-extrabold text-brand pt-1">
                      {formatPrice(hostel.price)}
                      <span className="text-xs font-medium text-ink-subtle">
                        {" "}
                        / month
                      </span>
                    </p>
                  </div>
                </div>

                {/* Clear Always-Visible Action Bar */}
                <div className="px-4 py-3 bg-canvas border-t border-border/80 flex items-center justify-between gap-2">
                  <Link
                    href={`/hostel/${hostel._id}`}
                    target="_blank"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-ink-muted hover:text-ink hover:bg-surface-subtle transition-colors"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    View Live
                  </Link>

                  <div className="flex items-center gap-2">
                    <Link
                      href={`/dashboard/edit/${hostel._id}`}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-surface border border-border text-xs font-semibold text-ink hover:border-brand hover:text-brand transition-colors"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      Edit
                    </Link>

                    <button
                      type="button"
                      disabled={deletingId === hostel._id}
                      onClick={() => handleDelete(hostel)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-error-soft text-error text-xs font-semibold hover:bg-error hover:text-white transition-colors cursor-pointer disabled:opacity-50"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      {deletingId === hostel._id ? "..." : "Delete"}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardShell>
  );
}
