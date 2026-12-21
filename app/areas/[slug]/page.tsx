import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, GraduationCap, Wallet, MapPin } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SmartImage from "@/components/SmartImage";
import HostelExplorer from "@/components/HostelExplorer";
import { PESHAWAR_AREAS, SITE_URL } from "@/lib/areas";
import { getHostels, getAreaWithOverride } from "@/lib/hostels";

export function generateStaticParams() {
  return PESHAWAR_AREAS.map((area) => ({ slug: area.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/areas/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const area = await getAreaWithOverride(slug);
  if (!area) return { title: "Area Not Found" };

  return {
    title: area.seoTitle,
    description: area.seoDescription,
    alternates: {
      canonical: `/areas/${area.slug}`,
    },
    openGraph: {
      title: area.seoTitle,
      description: area.seoDescription,
      url: `${SITE_URL}/areas/${area.slug}`,
      images: [{ url: area.image, alt: `${area.name} Peshawar Hostels` }],
    },
  };
}

async function AreaDetailContent({
  params,
}: Pick<PageProps<"/areas/[slug]">, "params">) {
  const { slug } = await params;
  const area = await getAreaWithOverride(slug);
  if (!area) notFound();

  const { hostels } = await getHostels({ area: area.slug, limit: 100 });

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: `Hostels in ${area.name}, Peshawar`,
    description: area.seoDescription,
    url: `${SITE_URL}/areas/${area.slug}`,
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Clean Area Header */}
      <section className="bg-surface border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
          <Link
            href="/areas"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-muted hover:text-brand transition-colors mb-5"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            All Peshawar Areas
          </Link>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-4">
              <span className="inline-block px-3 py-1 rounded-full bg-brand-soft text-brand text-xs font-semibold">
                {area.badge} · Peshawar
              </span>
              <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-ink">
                Hostels in {area.name}
              </h1>
              <p className="text-base text-ink-muted max-w-xl leading-relaxed">
                {area.tagline}
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-2 text-xs font-medium text-ink-muted">
                <span className="inline-flex items-center gap-1.5">
                  <Wallet className="w-4 h-4 text-brand" />
                  Typical rent:{" "}
                  <strong className="text-ink">{area.typicalRent}</strong>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-brand" />
                  0% student commission
                </span>
              </div>

              <div className="flex items-center gap-2 flex-wrap pt-1">
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-ink-subtle">
                  <GraduationCap className="w-3.5 h-3.5" /> Nearby:
                </span>
                {area.universities.map((uni) => (
                  <span
                    key={uni}
                    className="px-2.5 py-1 rounded-md bg-surface-subtle text-xs font-medium text-ink"
                  >
                    {uni}
                  </span>
                ))}
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="relative aspect-[16/10] rounded-2xl overflow-hidden border border-border card-elevation">
                <SmartImage
                  src={area.image}
                  alt={`${area.name}, Peshawar`}
                  sizes="(max-width: 1024px) 100vw, 42vw"
                  priority
                  className="object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Filtered Listings */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <Suspense
          fallback={<div className="h-64 rounded-2xl bg-surface animate-pulse" />}
        >
          <HostelExplorer
            initialHostels={hostels}
            lockedAreaSlug={area.slug}
            heading={`Stays in ${area.name}`}
          />
        </Suspense>
      </div>
    </>
  );
}

export default function AreaDetailPage({
  params,
}: PageProps<"/areas/[slug]">) {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1">
        <Suspense
          fallback={
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
              <div className="h-56 rounded-2xl bg-surface-subtle animate-pulse" />
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {[1, 2, 3].map((n) => (
                  <div
                    key={n}
                    className="h-80 rounded-2xl bg-surface border border-border animate-pulse"
                  />
                ))}
              </div>
            </div>
          }
        >
          <AreaDetailContent params={params} />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
