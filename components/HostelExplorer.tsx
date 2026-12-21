"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Navigation,
  SlidersHorizontal,
  RotateCcw,
  Map as MapIcon,
  Search,
} from "lucide-react";
import HostelCard from "./HostelCard";
import { PESHAWAR_AREAS, COMMON_AMENITIES, matchHostelToArea } from "@/lib/areas";
import { cn, haversineDistanceKm } from "@/lib/utils";
import type { Coordinates, HostelDTO } from "@/lib/types";

interface HostelExplorerProps {
  initialHostels?: HostelDTO[];
  lockedAreaSlug?: string | null;
  heading?: string;
}

export default function HostelExplorer({
  initialHostels = [],
  lockedAreaSlug = null,
  heading = "Available hostels in Peshawar",
}: HostelExplorerProps) {
  const searchParams = useSearchParams();
  const urlQ = searchParams.get("q") || "";
  const urlArea = searchParams.get("area") || "all";
  const urlGender = searchParams.get("gender") || "all";
  const urlKey = `${urlQ}|${urlArea}|${urlGender}|${lockedAreaSlug || ""}`;

  const [prevUrlKey, setPrevUrlKey] = useState(urlKey);
  const [search, setSearch] = useState(urlQ);
  const [area, setArea] = useState(lockedAreaSlug || urlArea);
  const [gender, setGender] = useState(urlGender);
  const [maxPrice, setMaxPrice] = useState("all");
  const [amenity, setAmenity] = useState("all");
  const [sort, setSort] = useState("newest");
  const [showMoreFilters, setShowMoreFilters] = useState(false);

  const [userCoords, setUserCoords] = useState<Coordinates | null>(null);
  const [locating, setLocating] = useState(false);
  const [locationError, setLocationError] = useState("");

  if (urlKey !== prevUrlKey) {
    setPrevUrlKey(urlKey);
    setSearch(urlQ);
    if (!lockedAreaSlug) setArea(urlArea);
    setGender(urlGender);
  }

  const handleNearMe = () => {
    if (!navigator.geolocation) {
      setLocationError("Location is not supported by your browser.");
      return;
    }
    setLocating(true);
    setLocationError("");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setUserCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setSort("nearest");
        setLocating(false);
      },
      () => {
        setLocationError("Please allow location access to sort by distance.");
        setLocating(false);
      },
      { timeout: 8000 }
    );
  };

  const resetFilters = () => {
    setSearch("");
    if (!lockedAreaSlug) setArea("all");
    setGender("all");
    setMaxPrice("all");
    setAmenity("all");
    setSort("newest");
    setLocationError("");
  };

  const filteredHostels = useMemo(() => {
    let list = initialHostels.map((h) => {
      let distanceKm: number | null = null;
      if (userCoords && h.coordinates?.lat && h.coordinates?.lng) {
        distanceKm = haversineDistanceKm(
          userCoords.lat,
          userCoords.lng,
          h.coordinates.lat,
          h.coordinates.lng
        );
      }
      return { ...h, distanceKm };
    });

    if (search.trim()) {
      const q = search.trim().toLowerCase();
      list = list.filter(
        (h) =>
          h.name.toLowerCase().includes(q) ||
          h.area.toLowerCase().includes(q) ||
          h.location.toLowerCase().includes(q) ||
          h.address.toLowerCase().includes(q) ||
          h.amenities.some((a) => a.toLowerCase().includes(q))
      );
    }

    const activeArea = lockedAreaSlug || area;
    if (activeArea && activeArea !== "all") {
      const areaObj = PESHAWAR_AREAS.find((a) => a.slug === activeArea);
      if (areaObj) {
        list = list.filter((h) => matchHostelToArea(h, areaObj));
      }
    }

    if (gender !== "all") {
      const clean = gender.toLowerCase();
      list = list.filter((h) => h.gender.toLowerCase().includes(clean));
    }

    if (maxPrice !== "all") {
      const limit = Number(maxPrice);
      list = list.filter(
        (h) => h.numericPrice !== null && h.numericPrice <= limit
      );
    }

    if (amenity !== "all") {
      const needle = amenity.toLowerCase();
      list = list.filter((h) =>
        h.amenities.some((a) => a.toLowerCase().includes(needle))
      );
    }

    if (sort === "price_asc") {
      list.sort(
        (a, b) => (a.numericPrice ?? Infinity) - (b.numericPrice ?? Infinity)
      );
    } else if (sort === "price_desc") {
      list.sort((a, b) => (b.numericPrice ?? 0) - (a.numericPrice ?? 0));
    } else if (sort === "nearest") {
      list.sort(
        (a, b) => (a.distanceKm ?? Infinity) - (b.distanceKm ?? Infinity)
      );
    }

    return list;
  }, [
    initialHostels,
    search,
    area,
    lockedAreaSlug,
    gender,
    maxPrice,
    amenity,
    sort,
    userCoords,
  ]);

  const hasActiveFilter =
    Boolean(search.trim()) ||
    (!lockedAreaSlug && area !== "all") ||
    gender !== "all" ||
    maxPrice !== "all" ||
    amenity !== "all";

  return (
    <section id="listings" className="scroll-mt-20">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
        <div>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-ink">
            {heading}
          </h2>
          <p className="text-sm text-ink-muted mt-1">
            {filteredHostels.length}{" "}
            {filteredHostels.length === 1 ? "stay" : "stays"} ready for direct
            warden contact
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleNearMe}
            disabled={locating}
            className={cn(
              "inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold border transition-all duration-200 cursor-pointer",
              sort === "nearest" && userCoords
                ? "bg-brand text-white border-brand"
                : "bg-surface text-ink border-border hover:border-brand/50 hover:text-brand"
            )}
          >
            <Navigation className={cn("w-3.5 h-3.5", locating && "animate-spin")} />
            {locating ? "Locating..." : "Near me"}
          </button>

          <Link
            href="/map"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold bg-surface text-ink border border-border hover:border-brand/50 hover:text-brand transition-all duration-200"
          >
            <MapIcon className="w-3.5 h-3.5" />
            Map view
          </Link>
        </div>
      </div>

      {/* Primary Quick Filter Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-6 border-b border-border/80">
        {/* Gender Segmented Pills */}
        <div className="flex items-center gap-1.5 flex-wrap">
          {[
            { value: "all", label: "All" },
            { value: "Boys", label: "Boys" },
            { value: "Girls", label: "Girls" },
          ].map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => setGender(opt.value)}
              className={cn(
                "px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all duration-200 cursor-pointer",
                gender === opt.value
                  ? "bg-ink text-white shadow-xs"
                  : "bg-surface text-ink-muted border border-border hover:text-ink hover:border-ink/30"
              )}
            >
              {opt.label}
            </button>
          ))}

          {/* Quick Peshawar Area Pills */}
          {!lockedAreaSlug && (
            <div className="hidden lg:flex items-center gap-1.5 ml-2 pl-3 border-l border-border">
              <button
                type="button"
                onClick={() => setArea("all")}
                className={cn(
                  "px-3 py-1.5 rounded-full text-xs font-medium transition-all duration-200 cursor-pointer",
                  area === "all"
                    ? "bg-brand-soft text-brand font-semibold"
                    : "text-ink-muted hover:bg-surface-subtle hover:text-ink"
                )}
              >
                All Areas
              </button>
              {PESHAWAR_AREAS.slice(0, 5).map((a) => (
                <button
                  key={a.slug}
                  type="button"
                  onClick={() => setArea(a.slug)}
                  className={cn(
                    "px-3 py-1.5 rounded-full text-xs font-medium transition-all duration-200 cursor-pointer",
                    area === a.slug
                      ? "bg-brand-soft text-brand font-semibold"
                      : "text-ink-muted hover:bg-surface-subtle hover:text-ink"
                  )}
                >
                  {a.name}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Sort & More Filters */}
        <div className="flex items-center gap-2">
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            aria-label="Sort hostels"
            className="px-3 py-1.5 rounded-full bg-surface border border-border text-xs font-semibold text-ink focus:outline-none focus:border-brand cursor-pointer"
          >
            <option value="newest">Newest</option>
            <option value="price_asc">Rent: Low to High</option>
            <option value="price_desc">Rent: High to Low</option>
            {userCoords && <option value="nearest">Nearest to Me</option>}
          </select>

          <button
            type="button"
            onClick={() => setShowMoreFilters((prev) => !prev)}
            className={cn(
              "inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-all duration-200 cursor-pointer",
              showMoreFilters
                ? "bg-brand-soft text-brand border-brand/30"
                : "bg-surface text-ink border-border hover:border-ink/30"
            )}
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            Filters
          </button>

          {hasActiveFilter && (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-xs font-semibold text-ink-muted hover:text-error transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              Reset
            </button>
          )}
        </div>
      </div>

      {/* Expandable Secondary Filters */}
      <div
        className={cn(
          "grid transition-all duration-300 ease-out overflow-hidden",
          showMoreFilters
            ? "grid-rows-[1fr] opacity-100 mb-6"
            : "grid-rows-[0fr] opacity-0"
        )}
      >
        <div className="min-h-0">
          <div className="p-4 rounded-2xl bg-surface border border-border grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="relative">
              <Search className="w-4 h-4 text-ink-subtle absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Filter by keyword..."
                className="w-full pl-9 pr-3 py-2 rounded-xl bg-canvas border border-border text-sm text-ink focus:outline-none focus:border-brand"
              />
            </div>

            {!lockedAreaSlug && (
              <select
                value={area}
                onChange={(e) => setArea(e.target.value)}
                className="px-3 py-2 rounded-xl bg-canvas border border-border text-sm font-medium text-ink focus:outline-none focus:border-brand"
              >
                <option value="all">All Peshawar Areas</option>
                {PESHAWAR_AREAS.map((a) => (
                  <option key={a.slug} value={a.slug}>
                    {a.name}
                  </option>
                ))}
              </select>
            )}

            <select
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
              className="px-3 py-2 rounded-xl bg-canvas border border-border text-sm font-medium text-ink focus:outline-none focus:border-brand"
            >
              <option value="all">Any Monthly Rent</option>
              <option value="10000">Up to PKR 10,000</option>
              <option value="15000">Up to PKR 15,000</option>
              <option value="20000">Up to PKR 20,000</option>
              <option value="30000">Up to PKR 30,000</option>
            </select>

            <select
              value={amenity}
              onChange={(e) => setAmenity(e.target.value)}
              className="px-3 py-2 rounded-xl bg-canvas border border-border text-sm font-medium text-ink focus:outline-none focus:border-brand"
            >
              <option value="all">Any Amenity</option>
              {COMMON_AMENITIES.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {locationError && (
        <p className="mb-4 text-xs font-medium text-error bg-error-soft px-3.5 py-2 rounded-xl inline-block">
          {locationError}
        </p>
      )}

      {/* Results Grid */}
      {filteredHostels.length === 0 ? (
        <div className="rounded-2xl border border-border bg-surface p-12 text-center space-y-3">
          <p className="text-lg font-bold text-ink">
            No hostels match these filters yet
          </p>
          <p className="text-sm text-ink-muted max-w-md mx-auto">
            Try clearing a filter or exploring nearby Peshawar neighborhoods.
          </p>
          <div className="pt-2 flex justify-center gap-3">
            {hasActiveFilter && (
              <button
                type="button"
                onClick={resetFilters}
                className="px-5 py-2.5 rounded-full bg-brand text-white text-sm font-semibold hover:bg-brand-hover transition-colors cursor-pointer"
              >
                Show all hostels
              </button>
            )}
            <Link
              href="/areas"
              className="px-5 py-2.5 rounded-full border border-border text-ink text-sm font-semibold hover:bg-surface-subtle transition-colors"
            >
              Browse areas
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredHostels.map((hostel, idx) => (
            <HostelCard
              key={hostel._id}
              hostel={hostel}
              distanceKm={hostel.distanceKm}
              priority={idx < 3}
            />
          ))}
        </div>
      )}
    </section>
  );
}
