"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import SmartImage from "./SmartImage";
import { cn } from "@/lib/utils";

interface HostelGalleryProps {
  images?: string[];
  name?: string;
}

export default function HostelGallery({
  images = [],
  name = "Hostel",
}: HostelGalleryProps) {
  const validImages = images.length > 0 ? images : ["/images/hero-peshawar.jpg"];
  const [activeIndex, setActiveIndex] = useState(0);

  const prev = () =>
    setActiveIndex((i) => (i === 0 ? validImages.length - 1 : i - 1));
  const next = () =>
    setActiveIndex((i) => (i === validImages.length - 1 ? 0 : i + 1));

  return (
    <div className="space-y-3">
      <div className="relative aspect-[16/10] sm:aspect-[16/9] w-full rounded-2xl overflow-hidden bg-surface-subtle border border-border">
        <SmartImage
          src={validImages[activeIndex]}
          alt={`${name} — photo ${activeIndex + 1}`}
          sizes="(max-width: 1024px) 100vw, 66vw"
          priority
          quality={82}
          className="object-cover transition-opacity duration-300"
        />

        {validImages.length > 1 && (
          <>
            <button
              type="button"
              onClick={prev}
              aria-label="Previous photo"
              className="absolute left-3 top-1/2 -translate-y-1/2 z-10 w-9 h-9 rounded-full bg-surface/90 hover:bg-surface text-ink shadow-md flex items-center justify-center transition-all cursor-pointer"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={next}
              aria-label="Next photo"
              className="absolute right-3 top-1/2 -translate-y-1/2 z-10 w-9 h-9 rounded-full bg-surface/90 hover:bg-surface text-ink shadow-md flex items-center justify-center transition-all cursor-pointer"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
            <span className="absolute bottom-3 right-3 z-10 px-2.5 py-1 rounded-full bg-ink/75 text-white text-xs font-medium backdrop-blur-md">
              {activeIndex + 1} / {validImages.length}
            </span>
          </>
        )}
      </div>

      {validImages.length > 1 && (
        <div className="flex gap-2.5 overflow-x-auto pb-1 hide-scrollbar">
          {validImages.map((img, idx) => (
            <button
              key={`${idx}-${img.slice(0, 24)}`}
              type="button"
              onClick={() => setActiveIndex(idx)}
              className={cn(
                "relative shrink-0 w-20 h-16 rounded-xl overflow-hidden border-2 transition-all duration-200 cursor-pointer",
                activeIndex === idx
                  ? "border-brand ring-2 ring-brand/20"
                  : "border-transparent opacity-65 hover:opacity-100"
              )}
            >
              <SmartImage
                src={img}
                alt={`${name} thumbnail ${idx + 1}`}
                sizes="80px"
                quality={65}
                className="object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
