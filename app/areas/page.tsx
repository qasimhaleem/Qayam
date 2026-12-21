import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { Map as MapIcon, ArrowRight } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import AreasSearchClient from "@/components/AreasSearchClient";
import { getAreaSummaries } from "@/lib/hostels";

export const metadata: Metadata = {
  title:
    "Peshawar Hostel Areas — University Road, Abdara, Town, Hayatabad & Saddar",
  description:
    "Browse verified boys and girls hostel areas in Peshawar near UET, University of Peshawar, Islamia College, KMU, and Saddar. Compare monthly rent and nearby campuses.",
  alternates: {
    canonical: "/areas",
  },
};

export default async function AreasPage() {
  const areaSummaries = await getAreaSummaries();

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-brand mb-2">
              Peshawar Neighborhoods
            </p>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-ink">
              Choose the right area for your commute.
            </h1>
            <p className="mt-2.5 text-sm sm:text-base text-ink-muted">
              Every major Peshawar student hub organized by nearby universities
              and typical rent.
            </p>
          </div>

          <Link
            href="/map"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-ink text-white text-sm font-semibold hover:bg-brand transition-colors self-start sm:self-auto"
          >
            <MapIcon className="w-4 h-4" />
            Open Map
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <Suspense
          fallback={
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[1, 2, 3].map((n) => (
                <div
                  key={n}
                  className="h-72 rounded-2xl bg-surface border border-border animate-pulse"
                />
              ))}
            </div>
          }
        >
          <AreasSearchClient areas={areaSummaries} />
        </Suspense>
      </main>

      <Footer />
    </div>
  );
}
