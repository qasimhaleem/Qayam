import Link from "next/link";
import { MapPin, BadgeCheck, BedDouble, ArrowUpRight } from "lucide-react";
import SmartImage from "./SmartImage";
import { cn, formatPrice } from "@/lib/utils";
import type { HostelDTO } from "@/lib/types";

interface HostelCardProps {
  hostel: HostelDTO;
  distanceKm?: number | null;
  priority?: boolean;
}

export default function HostelCard({
  hostel,
  distanceKm = null,
  priority = false,
}: HostelCardProps) {
  const isGirls =
    hostel.gender?.toLowerCase().includes("girl") ||
    hostel.gender?.toLowerCase().includes("female");
  const isBoys =
    hostel.gender?.toLowerCase().includes("boy") ||
    hostel.gender?.toLowerCase().includes("male");

  const topAmenities = Array.isArray(hostel.amenities)
    ? hostel.amenities.slice(0, 3)
    : [];
  const extraCount =
    Array.isArray(hostel.amenities) && hostel.amenities.length > 3
      ? hostel.amenities.length - 3
      : 0;

  return (
    <Link
      href={`/hostel/${hostel._id}`}
      className="group flex flex-col bg-surface rounded-2xl border border-border/90 overflow-hidden card-elevation hover:card-elevation-hover hover:-translate-y-1 transition-all duration-300 ease-out"
    >
      {/* Optimized Next.js Image */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-surface-subtle">
        <SmartImage
          src={hostel.image || "/images/hero-peshawar.jpg"}
          alt={`${hostel.name} in ${hostel.area || hostel.city}`}
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          priority={priority}
          className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.05]"
        />

        <div className="absolute top-3 left-3 flex items-center gap-1.5 z-10">
          <span
            className={cn(
              "px-2.5 py-1 rounded-full text-[11px] font-semibold backdrop-blur-md shadow-xs",
              isGirls
                ? "bg-accent/95 text-white"
                : isBoys
                ? "bg-surface/95 text-ink"
                : "bg-brand/95 text-white"
            )}
          >
            {hostel.gender || "All Genders"}
          </span>
        </div>

        {distanceKm !== null && Number.isFinite(distanceKm) && (
          <span className="absolute bottom-3 left-3 z-10 px-2.5 py-1 rounded-full bg-ink/80 text-white text-[11px] font-medium backdrop-blur-md">
            {distanceKm.toFixed(1)} km away
          </span>
        )}
      </div>

      {/* Details */}
      <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex items-start justify-between gap-2">
            <h3 className="text-base font-bold text-ink tracking-tight leading-snug group-hover:text-brand transition-colors line-clamp-1">
              {hostel.name}
            </h3>
            <BadgeCheck
              className="w-4 h-4 text-brand shrink-0 mt-0.5"
              aria-label="Verified listing"
            />
          </div>

          <p className="text-sm text-ink-muted flex items-center gap-1 line-clamp-1">
            <MapPin className="w-3.5 h-3.5 text-ink-subtle shrink-0" />
            <span>
              {hostel.area || hostel.location}
              {hostel.city &&
              !String(hostel.area || hostel.location)
                .toLowerCase()
                .includes(hostel.city.toLowerCase())
                ? `, ${hostel.city}`
                : ""}
            </span>
          </p>
        </div>

        {topAmenities.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5">
            {topAmenities.map((item) => (
              <span
                key={item}
                className="px-2.5 py-0.5 rounded-md bg-surface-subtle text-ink-muted text-xs font-medium"
              >
                {item}
              </span>
            ))}
            {extraCount > 0 && (
              <span className="text-xs font-medium text-ink-subtle pl-0.5">
                +{extraCount}
              </span>
            )}
          </div>
        )}

        <div className="pt-3 border-t border-border/70 flex items-end justify-between gap-2">
          <div>
            <p className="text-lg font-extrabold text-ink tracking-tight leading-none">
              {formatPrice(hostel.price)}
            </p>
            <span className="text-[11px] text-ink-subtle font-medium">
              per month
            </span>
          </div>

          <div className="flex items-center gap-2 text-xs text-ink-muted font-medium">
            {hostel.capacity > 0 && (
              <span className="inline-flex items-center gap-1">
                <BedDouble className="w-3.5 h-3.5 text-ink-subtle" />
                {hostel.capacity} beds
              </span>
            )}
            <span className="w-7 h-7 rounded-full bg-surface-subtle group-hover:bg-brand group-hover:text-white flex items-center justify-center transition-colors duration-200">
              <ArrowUpRight className="w-3.5 h-3.5" />
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}
