"use client";

import "leaflet/dist/leaflet.css";
import type * as LeafletNS from "leaflet";
import { useEffect, useRef, useState } from "react";
import { MapPin, Navigation, RotateCcw } from "lucide-react";
import { PESHAWAR_CENTER } from "@/lib/areas";
import type { Coordinates } from "@/lib/types";

interface MapPinPickerProps {
  value: Coordinates | null;
  focusCoords: Coordinates | null;
  onChange: (coords: Coordinates | null) => void;
}

export default function MapPinPicker({
  value,
  focusCoords,
  onChange,
}: MapPinPickerProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<{ map: LeafletNS.Map; L: typeof LeafletNS } | null>(null);
  const markerRef = useRef<LeafletNS.Marker | null>(null);
  const onChangeRef = useRef(onChange);
  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  const [locating, setLocating] = useState(false);
  const [geoError, setGeoError] = useState("");
  const [mapReady, setMapReady] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function init() {
      if (!containerRef.current || mapRef.current) return;
      const L = (await import("leaflet")).default;
      if (cancelled || !containerRef.current) return;

      const startLat = value?.lat || focusCoords?.lat || PESHAWAR_CENTER.lat;
      const startLng = value?.lng || focusCoords?.lng || PESHAWAR_CENTER.lng;

      const map = L.map(containerRef.current, {
        center: [startLat, startLng],
        zoom: value?.lat ? 15 : 13,
      });

      L.tileLayer(
        "https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png",
        {
          attribution: "&copy; OpenStreetMap &copy; CARTO",
          maxZoom: 19,
        }
      ).addTo(map);

      map.on("click", (e: LeafletNS.LeafletMouseEvent) => {
        const lat = Number(e.latlng.lat.toFixed(6));
        const lng = Number(e.latlng.lng.toFixed(6));
        onChangeRef.current({ lat, lng });
      });

      mapRef.current = { map, L };
      setMapReady(true);
    }

    init();

    return () => {
      cancelled = true;
      if (mapRef.current?.map) {
        mapRef.current.map.remove();
        mapRef.current = null;
        markerRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Place or move marker whenever value or map readiness changes
  useEffect(() => {
    const ref = mapRef.current;
    if (!ref || !mapReady) return;
    const { map, L } = ref;

    if (markerRef.current) {
      markerRef.current.remove();
      markerRef.current = null;
    }

    if (value?.lat && value?.lng) {
      const icon = L.divIcon({
        className: "qayam-price-pin",
        html: `<div style="
          width:26px;height:26px;border-radius:9999px;
          background:#0e5a42;border:3px solid #ffffff;
          box-shadow:0 4px 14px rgba(0,0,0,0.3);
        "></div>`,
        iconSize: [26, 26],
        iconAnchor: [13, 13],
      });

      markerRef.current = L.marker([value.lat, value.lng], { icon }).addTo(map);
    }
  }, [value, mapReady]);

  // Smoothly pan when warden switches Peshawar area dropdown (if no pin yet)
  useEffect(() => {
    const ref = mapRef.current;
    if (!ref || !mapReady || value?.lat || !focusCoords?.lat) return;
    ref.map.flyTo([focusCoords.lat, focusCoords.lng], 14, { duration: 0.6 });
  }, [focusCoords, value, mapReady]);

  const handleUseGPS = () => {
    if (!navigator.geolocation) {
      setGeoError("GPS is not available on this device.");
      return;
    }
    setLocating(true);
    setGeoError("");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const coords = {
          lat: Number(pos.coords.latitude.toFixed(6)),
          lng: Number(pos.coords.longitude.toFixed(6)),
        };
        onChange(coords);
        if (mapRef.current?.map) {
          mapRef.current.map.flyTo([coords.lat, coords.lng], 16, {
            duration: 0.7,
          });
        }
        setLocating(false);
      },
      () => {
        setGeoError(
          "Please allow location permission or tap directly on the map."
        );
        setLocating(false);
      },
      { timeout: 8000 }
    );
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs text-ink-muted">
          Tap your hostel on the map, or press the GPS button while standing at
          your hostel.
        </p>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleUseGPS}
            disabled={locating}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-brand-soft text-brand hover:bg-brand hover:text-white text-xs font-semibold transition-colors cursor-pointer disabled:opacity-60"
          >
            <Navigation className="w-3.5 h-3.5" />
            {locating ? "Finding location..." : "Use My Location"}
          </button>

          {value?.lat && (
            <button
              type="button"
              onClick={() => onChange(null)}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full border border-border text-xs font-medium text-ink-muted hover:text-error cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              Clear pin
            </button>
          )}
        </div>
      </div>

      {geoError && (
        <p className="text-xs font-medium text-error bg-error-soft px-3 py-2 rounded-xl">
          {geoError}
        </p>
      )}

      <div className="relative h-64 sm:h-72 w-full rounded-2xl overflow-hidden border border-border bg-surface-subtle">
        <div ref={containerRef} className="w-full h-full" />
      </div>

      <div className="flex items-center gap-2 text-xs">
        <MapPin className="w-3.5 h-3.5 text-brand shrink-0" />
        {value?.lat && value?.lng ? (
          <span className="font-semibold text-brand">
            Location pinned ({value.lat.toFixed(4)}, {value.lng.toFixed(4)}) —
            students will see your hostel on the Peshawar map.
          </span>
        ) : (
          <span className="text-ink-subtle">
            Optional: tap anywhere on the map above to place a pin.
          </span>
        )}
      </div>
    </div>
  );
}
