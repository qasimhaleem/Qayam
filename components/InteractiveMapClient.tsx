"use client";

import "leaflet/dist/leaflet.css";
import type * as LeafletNS from "leaflet";
import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { MapPin, Search, List, Map as MapIcon, ArrowUpRight } from "lucide-react";
import SmartImage from "./SmartImage";
import { PESHAWAR_AREAS, PESHAWAR_CENTER, matchHostelToArea } from "@/lib/areas";
import { cn, formatPrice } from "@/lib/utils";
import type { HostelDTO } from "@/lib/types";

interface MappedHostel extends HostelDTO {
  mapPos: { lat: number; lng: number; exact: boolean };
}

function resolveCoordinates(hostel: HostelDTO, index: number) {
  if (hostel.coordinates?.lat && hostel.coordinates?.lng) {
    return { lat: hostel.coordinates.lat, lng: hostel.coordinates.lng, exact: true };
  }
  const area = PESHAWAR_AREAS.find((a) => matchHostelToArea(hostel, a));
  const base = area ? area.coordinates : PESHAWAR_CENTER;
  // Deterministic small offset so area pins do not stack identically
  const angle = (index * 137.5 * Math.PI) / 180;
  const radius = 0.0025 + (index % 4) * 0.0012;
  return {
    lat: base.lat + Math.cos(angle) * radius,
    lng: base.lng + Math.sin(angle) * radius,
    exact: false,
  };
}

interface InteractiveMapClientProps {
  hostels?: HostelDTO[];
}

export default function InteractiveMapClient({
  hostels = [],
}: InteractiveMapClientProps) {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<{ map: LeafletNS.Map; L: typeof LeafletNS } | null>(
    null
  );
  const markersRef = useRef<LeafletNS.Marker[]>([]);

  const [search, setSearch] = useState("");
  const [gender, setGender] = useState("all");
  const [areaSlug, setAreaSlug] = useState("all");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [mobileView, setMobileView] = useState<"map" | "list">("map");
  const [mapReady, setMapReady] = useState(false);

  const mappedHostels = useMemo<MappedHostel[]>(() => {
    let list = hostels.map((h, idx) => ({
      ...h,
      mapPos: resolveCoordinates(h, idx),
    }));

    if (search.trim()) {
      const q = search.trim().toLowerCase();
      list = list.filter(
        (h) =>
          h.name.toLowerCase().includes(q) ||
          h.area.toLowerCase().includes(q) ||
          h.location.toLowerCase().includes(q)
      );
    }

    if (gender !== "all") {
      list = list.filter((h) =>
        h.gender.toLowerCase().includes(gender.toLowerCase())
      );
    }

    if (areaSlug !== "all") {
      const areaObj = PESHAWAR_AREAS.find((a) => a.slug === areaSlug);
      if (areaObj) {
        list = list.filter((h) => matchHostelToArea(h, areaObj));
      }
    }

    return list;
  }, [hostels, search, gender, areaSlug]);

  // Initialize Leaflet dynamically (client-only)
  useEffect(() => {
    let cancelled = false;

    async function initMap() {
      if (!mapContainerRef.current || mapInstanceRef.current) return;
      const L = (await import("leaflet")).default;
      if (cancelled || !mapContainerRef.current) return;

      const map = L.map(mapContainerRef.current, {
        center: [PESHAWAR_CENTER.lat, PESHAWAR_CENTER.lng],
        zoom: 12,
        zoomControl: true,
      });

      L.tileLayer(
        "https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png",
        {
          attribution: "&copy; OpenStreetMap &copy; CARTO",
          maxZoom: 19,
        }
      ).addTo(map);

      mapInstanceRef.current = { map, L };
      setMapReady(true);
    }

    initMap();

    return () => {
      cancelled = true;
      if (mapInstanceRef.current?.map) {
        mapInstanceRef.current.map.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  // Sync markers whenever filtered list, selected hostel, or map readiness changes
  useEffect(() => {
    const ref = mapInstanceRef.current;
    if (!ref || !mapReady) return;
    const { map, L } = ref;

    markersRef.current.forEach((m) => m.remove());
    markersRef.current = [];

    mappedHostels.forEach((hostel) => {
      const isSelected = selectedId === hostel._id;
      const shortPrice = hostel.numericPrice
        ? `₨${(hostel.numericPrice / 1000).toFixed(
            hostel.numericPrice % 1000 === 0 ? 0 : 1
          )}k`
        : "View";

      const icon = L.divIcon({
        className: "qayam-price-pin",
        html: `<div style="
          background:${isSelected ? "#111916" : "#0e5a42"};
          color:#ffffff;
          padding:5px 10px;
          border-radius:9999px;
          font-weight:700;
          font-size:12px;
          white-space:nowrap;
          box-shadow:0 4px 12px rgba(0,0,0,0.22);
          border:2px solid #ffffff;
          transform:${isSelected ? "scale(1.12)" : "scale(1)"};
          transition:transform 0.2s ease;
        ">${shortPrice}</div>`,
        iconSize: [64, 30],
        iconAnchor: [32, 15],
      });

      const marker = L.marker([hostel.mapPos.lat, hostel.mapPos.lng], { icon })
        .addTo(map)
        .on("click", () => {
          setSelectedId(hostel._id);
        });

      marker.bindTooltip(`${hostel.name} · ${formatPrice(hostel.price)}`, {
        direction: "top",
        offset: [0, -14],
      });

      markersRef.current.push(marker);
    });
  }, [mappedHostels, selectedId, mapReady]);

  // Recenter map when area dropdown changes
  useEffect(() => {
    const ref = mapInstanceRef.current;
    if (!ref) return;
    const areaObj = PESHAWAR_AREAS.find((a) => a.slug === areaSlug);
    if (areaObj) {
      ref.map.flyTo([areaObj.coordinates.lat, areaObj.coordinates.lng], 14, {
        duration: 0.7,
      });
    } else {
      ref.map.flyTo([PESHAWAR_CENTER.lat, PESHAWAR_CENTER.lng], 12, {
        duration: 0.7,
      });
    }
  }, [areaSlug]);

  const focusHostel = (hostel: MappedHostel) => {
    setSelectedId(hostel._id);
    const ref = mapInstanceRef.current;
    if (ref) {
      ref.map.flyTo([hostel.mapPos.lat, hostel.mapPos.lng], 15, { duration: 0.6 });
    }
  };

  return (
    <div className="flex-1 flex flex-col lg:flex-row h-[calc(100vh-4rem)] overflow-hidden bg-surface">
      {/* Left / Sidebar Listings Panel */}
      <section
        className={cn(
          "w-full lg:w-[430px] xl:w-[460px] flex flex-col border-r border-border bg-canvas shrink-0",
          mobileView === "map" ? "hidden lg:flex" : "flex h-full"
        )}
      >
        {/* Filter Header */}
        <div className="p-4 bg-surface border-b border-border space-y-3">
          <div className="relative">
            <Search className="w-4 h-4 text-ink-subtle absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search Peshawar hostels..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-canvas border border-border text-sm font-medium text-ink focus:outline-none focus:border-brand"
            />
          </div>

          <div className="flex items-center gap-2">
            <select
              value={areaSlug}
              onChange={(e) => setAreaSlug(e.target.value)}
              className="flex-1 px-3 py-2 rounded-xl bg-canvas border border-border text-xs font-semibold text-ink focus:outline-none focus:border-brand"
            >
              <option value="all">All Peshawar</option>
              {PESHAWAR_AREAS.map((a) => (
                <option key={a.slug} value={a.slug}>
                  {a.name}
                </option>
              ))}
            </select>

            <div className="flex rounded-xl bg-surface-subtle p-0.5">
              {["all", "Boys", "Girls"].map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => setGender(g)}
                  className={cn(
                    "px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer",
                    gender === g
                      ? "bg-surface text-ink shadow-xs"
                      : "text-ink-muted hover:text-ink"
                  )}
                >
                  {g === "all" ? "All" : g}
                </button>
              ))}
            </div>
          </div>

          <p className="text-xs font-medium text-ink-muted">
            Showing {mappedHostels.length}{" "}
            {mappedHostels.length === 1 ? "hostel" : "hostels"} on map
          </p>
        </div>

        {/* Scrollable Hostel List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {mappedHostels.length === 0 ? (
            <div className="p-8 text-center rounded-2xl bg-surface border border-border text-sm text-ink-muted">
              No hostels found for this filter.
            </div>
          ) : (
            mappedHostels.map((hostel) => {
              const active = selectedId === hostel._id;
              return (
                <div
                  key={hostel._id}
                  onClick={() => focusHostel(hostel)}
                  className={cn(
                    "p-3 rounded-2xl bg-surface border transition-all duration-200 cursor-pointer flex gap-3.5 items-center",
                    active
                      ? "border-brand ring-2 ring-brand/15"
                      : "border-border hover:border-brand/40"
                  )}
                >
                  <div className="relative w-24 h-20 rounded-xl overflow-hidden shrink-0 bg-surface-subtle">
                    <SmartImage
                      src={hostel.image || "/images/hero-peshawar.jpg"}
                      alt={hostel.name}
                      sizes="96px"
                      quality={70}
                      className="object-cover"
                    />
                  </div>
                  <div className="flex-1 min-w-0 space-y-1">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-sm font-bold text-ink truncate">
                        {hostel.name}
                      </h3>
                      <span className="px-2 py-0.5 rounded-full bg-surface-subtle text-[10px] font-semibold text-ink-muted shrink-0">
                        {hostel.gender}
                      </span>
                    </div>
                    <p className="text-xs text-ink-muted flex items-center gap-1 truncate">
                      <MapPin className="w-3 h-3 text-brand shrink-0" />
                      {hostel.area || hostel.location}
                    </p>
                    <div className="flex items-center justify-between pt-1">
                      <span className="text-sm font-extrabold text-brand">
                        {formatPrice(hostel.price)}
                        <span className="text-[10px] font-medium text-ink-subtle">
                          {" "}
                          /mo
                        </span>
                      </span>
                      <Link
                        href={`/hostel/${hostel._id}`}
                        onClick={(e) => e.stopPropagation()}
                        className="inline-flex items-center gap-0.5 text-xs font-semibold text-ink hover:text-brand"
                      >
                        Details <ArrowUpRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </section>

      {/* Right Interactive Leaflet Map */}
      <section
        className={cn(
          "relative flex-1 bg-surface-subtle",
          mobileView === "list" ? "hidden lg:block" : "block h-full"
        )}
      >
        <div ref={mapContainerRef} className="w-full h-full" />

        {/* Mobile Floating Switcher */}
        <button
          type="button"
          onClick={() => setMobileView((v) => (v === "map" ? "list" : "map"))}
          className="lg:hidden fixed bottom-6 left-1/2 -translate-x-1/2 z-[1000] px-5 py-2.5 rounded-full bg-ink text-white text-xs font-semibold shadow-xl flex items-center gap-2"
        >
          {mobileView === "map" ? (
            <>
              <List className="w-4 h-4" /> Show List ({mappedHostels.length})
            </>
          ) : (
            <>
              <MapIcon className="w-4 h-4" /> Show Map
            </>
          )}
        </button>
      </section>
    </div>
  );
}
