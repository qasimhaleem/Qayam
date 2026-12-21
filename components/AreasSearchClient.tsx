"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Search, ArrowRight, GraduationCap, MapPin } from "lucide-react";
import SmartImage from "./SmartImage";
import type { AreaSummary } from "@/lib/types";

interface AreasSearchClientProps {
  areas?: AreaSummary[];
}

export default function AreasSearchClient({ areas = [] }: AreasSearchClientProps) {
  const searchParams = useSearchParams();
  const urlSearch = searchParams.get("search") || "";
  const [prevUrlSearch, setPrevUrlSearch] = useState(urlSearch);
  const [query, setQuery] = useState(urlSearch);

  if (urlSearch !== prevUrlSearch) {
    setPrevUrlSearch(urlSearch);
    setQuery(urlSearch);
  }

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return areas;
    return areas.filter(
      (a) =>
        a.name.toLowerCase().includes(q) ||
        a.tagline.toLowerCase().includes(q) ||
        a.universities.some((u) => u.toLowerCase().includes(q)) ||
        a.matchTerms.some((t) => t.toLowerCase().includes(q))
    );
  }, [areas, query]);

  return (
    <div className="space-y-8">
      <div className="max-w-xl relative">
        <Search className="w-4 h-4 text-ink-subtle absolute left-4 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search area or university (e.g. UET, KMU, Abdara)..."
          className="w-full pl-11 pr-4 py-3 rounded-full bg-surface border border-border text-sm font-medium text-ink placeholder:text-ink-subtle focus:outline-none focus:border-brand transition-colors card-elevation"
        />
      </div>

      {filtered.length === 0 ? (
        <div className="p-10 rounded-2xl bg-surface border border-border text-center space-y-2">
          <p className="font-bold text-ink">
            No Peshawar area matched &ldquo;{query}&rdquo;
          </p>
          <button
            type="button"
            onClick={() => setQuery("")}
            className="text-sm font-semibold text-brand hover:underline cursor-pointer"
          >
            Show all areas
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((area, idx) => (
            <Link
              key={area.slug}
              href={`/areas/${area.slug}`}
              className="group flex flex-col bg-surface rounded-2xl border border-border overflow-hidden card-elevation hover:card-elevation-hover hover:-translate-y-1 transition-all duration-300"
            >
              <div className="relative aspect-[16/10] overflow-hidden bg-surface-subtle">
                <SmartImage
                  src={area.image}
                  alt={`${area.name} Peshawar`}
                  sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  priority={idx < 3}
                  className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-ink/60 via-transparent to-transparent" />
                <span className="absolute top-3 left-3 z-10 px-2.5 py-1 rounded-full bg-surface/95 text-ink text-[11px] font-semibold backdrop-blur-md">
                  {area.badge}
                </span>
                <span className="absolute bottom-3 left-3 z-10 inline-flex items-center gap-1 text-white text-xs font-semibold">
                  <MapPin className="w-3.5 h-3.5" />
                  {area.count > 0 ? `${area.count} listed` : "Explore stays"}
                </span>
              </div>

              <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-lg font-bold text-ink group-hover:text-brand transition-colors">
                      {area.name}
                    </h2>
                    <span className="text-xs font-semibold text-brand">
                      {area.minPrice
                        ? `From PKR ${area.minPrice.toLocaleString("en-PK")}`
                        : area.typicalRent}
                    </span>
                  </div>
                  <p className="text-sm text-ink-muted leading-relaxed">
                    {area.tagline}
                  </p>
                </div>

                <div className="space-y-3 pt-3 border-t border-border/70">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <GraduationCap className="w-3.5 h-3.5 text-ink-subtle shrink-0" />
                    {area.universities.slice(0, 3).map((uni) => (
                      <span
                        key={uni}
                        className="px-2 py-0.5 rounded-md bg-surface-subtle text-[11px] font-medium text-ink-muted"
                      >
                        {uni}
                      </span>
                    ))}
                  </div>

                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand">
                    View hostels in {area.name}
                    <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-1" />
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
