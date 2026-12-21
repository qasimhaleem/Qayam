import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  BadgeCheck,
  BedDouble,
  Check,
  ExternalLink,
  Home,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
  User,
} from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import HostelGallery from "@/components/HostelGallery";
import { getHostelById } from "@/lib/hostels";
import { SITE_URL } from "@/lib/areas";
import {
  formatPrice,
  formatTelHref,
  normalizePakistaniWhatsApp,
} from "@/lib/utils";

export async function generateMetadata({
  params,
}: PageProps<"/hostel/[id]">): Promise<Metadata> {
  const { id } = await params;
  const hostel = await getHostelById(id);

  if (!hostel) {
    return { title: "Hostel Not Found" };
  }

  const areaLabel = hostel.area || hostel.location || "Peshawar";
  const title = `${hostel.name} — ${hostel.gender} Hostel in ${areaLabel}`;
  const description =
    hostel.description?.slice(0, 155) ||
    `${hostel.name} in ${areaLabel}, ${hostel.city}. Monthly rent ${formatPrice(
      hostel.price
    )}, ${hostel.capacity} beds. Contact warden directly with 0% commission.`;

  return {
    title,
    description,
    alternates: {
      canonical: `/hostel/${hostel._id}`,
    },
    openGraph: {
      title,
      description,
      url: `${SITE_URL}/hostel/${hostel._id}`,
      images: [
        {
          url: hostel.image?.startsWith("data:")
            ? "/images/hero-peshawar.jpg"
            : hostel.image,
          alt: hostel.name,
        },
      ],
    },
  };
}

function HostelDetailSkeleton() {
  return (
    <div className="max-w-6xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-6">
      <div className="h-5 w-32 rounded-full bg-surface-subtle animate-pulse" />
      <div className="h-10 w-80 max-w-full rounded-xl bg-surface-subtle animate-pulse" />
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 space-y-6">
          <div className="aspect-[16/9] rounded-2xl bg-surface-subtle animate-pulse" />
          <div className="h-24 rounded-2xl bg-surface border border-border animate-pulse" />
        </div>
        <div className="lg:col-span-4">
          <div className="h-80 rounded-2xl bg-surface border border-border animate-pulse" />
        </div>
      </div>
    </div>
  );
}

async function HostelDetailContent({
  params,
}: Pick<PageProps<"/hostel/[id]">, "params">) {
  const { id } = await params;
  const hostel = await getHostelById(id);

  if (!hostel) {
    notFound();
  }

  const gallery: string[] = [];
  if (hostel.image) gallery.push(hostel.image);
  if (Array.isArray(hostel.images)) {
    for (const img of hostel.images) {
      if (img && !gallery.includes(img)) gallery.push(img);
    }
  }

  const waNumber = normalizePakistaniWhatsApp(hostel.contactNumber);
  const waText = encodeURIComponent(
    `Assalam-o-Alaikum, I found ${hostel.name} on Qayam and want to ask about bed availability.`
  );
  const whatsappUrl = waNumber
    ? `https://wa.me/${waNumber}?text=${waText}`
    : null;
  const telHref = formatTelHref(hostel.contactNumber);
  const googleMapsUrl =
    hostel.coordinates?.lat && hostel.coordinates?.lng
      ? `https://www.google.com/maps?q=${hostel.coordinates.lat},${hostel.coordinates.lng}`
      : null;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Hostel",
    name: hostel.name,
    description:
      hostel.description ||
      `${hostel.gender} hostel in ${hostel.area || hostel.location}, ${
        hostel.city
      }.`,
    url: `${SITE_URL}/hostel/${hostel._id}`,
    telephone: hostel.contactNumber || undefined,
    priceRange: formatPrice(hostel.price),
    address: {
      "@type": "PostalAddress",
      streetAddress: hostel.address || hostel.area || hostel.location,
      addressLocality: hostel.city || "Peshawar",
      addressRegion: "Khyber Pakhtunkhwa",
      addressCountry: "PK",
    },
    ...(hostel.coordinates
      ? {
          geo: {
            "@type": "GeoCoordinates",
            latitude: hostel.coordinates.lat,
            longitude: hostel.coordinates.lng,
          },
        }
      : {}),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <main className="flex-1 max-w-6xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink-muted hover:text-brand transition-colors mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to hostels
        </Link>

        {/* Title Header */}
        <div className="mb-6 space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-3 py-1 rounded-full bg-brand-soft text-brand text-xs font-semibold">
              {hostel.gender}
            </span>
            {hostel.furnished && (
              <span className="px-3 py-1 rounded-full bg-surface-subtle text-ink-muted text-xs font-medium">
                {hostel.furnished}
              </span>
            )}
            {hostel.tag && (
              <span className="px-3 py-1 rounded-full bg-accent-soft text-accent text-xs font-semibold">
                {hostel.tag}
              </span>
            )}
          </div>

          <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-ink flex items-center gap-2.5 flex-wrap">
            {hostel.name}
            <BadgeCheck className="w-6 h-6 text-brand shrink-0" />
          </h1>

          <p className="text-sm sm:text-base text-ink-muted flex items-center gap-1.5">
            <MapPin className="w-4 h-4 text-brand shrink-0" />
            <span>
              {hostel.area || hostel.location}
              {hostel.city ? `, ${hostel.city}` : ""}
            </span>
          </p>
        </div>

        {/* Two-Column Airbnb Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Left Content */}
          <div className="lg:col-span-8 space-y-8">
            <HostelGallery images={gallery} name={hostel.name} />

            {/* Quick Facts Row */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 p-5 rounded-2xl bg-surface border border-border">
              <div className="space-y-1">
                <span className="text-xs text-ink-subtle font-medium flex items-center gap-1">
                  <BedDouble className="w-3.5 h-3.5 text-brand" /> Capacity
                </span>
                <p className="text-sm font-bold text-ink">
                  {hostel.capacity > 0
                    ? `${hostel.capacity} Beds`
                    : "Ask warden"}
                </p>
              </div>
              <div className="space-y-1">
                <span className="text-xs text-ink-subtle font-medium flex items-center gap-1">
                  <Home className="w-3.5 h-3.5 text-brand" /> Setup
                </span>
                <p className="text-sm font-bold text-ink">
                  {hostel.furnished || "Furnished"}
                </p>
              </div>
              <div className="space-y-1 col-span-2 sm:col-span-1">
                <span className="text-xs text-ink-subtle font-medium flex items-center gap-1">
                  <User className="w-3.5 h-3.5 text-brand" /> Warden
                </span>
                <p className="text-sm font-bold text-ink">{hostel.wardenName}</p>
              </div>
            </div>

            {/* About / Description */}
            {hostel.description && (
              <section className="space-y-2.5">
                <h2 className="text-lg font-bold text-ink">About this hostel</h2>
                <p className="text-sm sm:text-base text-ink-muted leading-relaxed whitespace-pre-line">
                  {hostel.description}
                </p>
              </section>
            )}

            {/* Full Address */}
            {hostel.address && (
              <section className="space-y-2">
                <h2 className="text-lg font-bold text-ink">
                  Location &amp; address
                </h2>
                <p className="text-sm text-ink-muted leading-relaxed">
                  {hostel.address}
                </p>
                {googleMapsUrl && (
                  <a
                    href={googleMapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand hover:underline pt-1"
                  >
                    Open in Google Maps
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
              </section>
            )}

            {/* Amenities */}
            <section className="space-y-4">
              <h2 className="text-lg font-bold text-ink">What&apos;s included</h2>
              {hostel.amenities && hostel.amenities.length > 0 ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {hostel.amenities.map((item) => (
                    <div
                      key={item}
                      className="flex items-center gap-2.5 px-4 py-3 rounded-xl bg-surface border border-border text-sm font-medium text-ink"
                    >
                      <span className="w-5 h-5 rounded-full bg-brand-soft text-brand flex items-center justify-center shrink-0">
                        <Check className="w-3 h-3" />
                      </span>
                      {item}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-ink-muted">
                  Contact the warden directly for full facility details.
                </p>
              )}
            </section>
          </div>

          {/* Right Sticky Contact Card */}
          <aside className="lg:col-span-4 lg:sticky lg:top-24">
            <div className="p-6 rounded-2xl bg-surface border border-border card-elevation space-y-6">
              <div className="pb-5 border-b border-border">
                <p className="text-xs font-medium text-ink-subtle uppercase tracking-wider">
                  Monthly Rent
                </p>
                <div className="flex items-baseline gap-1.5 mt-1">
                  <span className="text-3xl font-extrabold text-ink tracking-tight">
                    {formatPrice(hostel.price)}
                  </span>
                  <span className="text-sm text-ink-muted">/ month</span>
                </div>
              </div>

              <div className="space-y-3 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-ink-muted">Warden</span>
                  <span className="font-semibold text-ink">
                    {hostel.wardenName}
                  </span>
                </div>
                {hostel.contactNumber && (
                  <div className="flex items-center justify-between">
                    <span className="text-ink-muted">Phone</span>
                    <span className="font-semibold text-ink">
                      {hostel.contactNumber}
                    </span>
                  </div>
                )}
                <div className="flex items-center justify-between">
                  <span className="text-ink-muted">Agent fee</span>
                  <span className="font-semibold text-brand">
                    PKR 0 (Free)
                  </span>
                </div>
              </div>

              <div className="space-y-2.5">
                {whatsappUrl && (
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full py-3.5 px-4 rounded-xl bg-brand hover:bg-brand-hover text-white font-semibold text-sm flex items-center justify-center gap-2 transition-all duration-200 active:scale-[0.98]"
                  >
                    <MessageCircle className="w-4 h-4" />
                    Message Warden on WhatsApp
                  </a>
                )}

                {hostel.contactNumber && (
                  <a
                    href={telHref}
                    className="w-full py-3 px-4 rounded-xl bg-surface-subtle hover:bg-border/60 text-ink font-semibold text-sm flex items-center justify-center gap-2 transition-colors"
                  >
                    <Phone className="w-4 h-4 text-brand" />
                    Call {hostel.contactNumber}
                  </a>
                )}
              </div>

              <p className="text-xs text-ink-subtle flex items-start gap-2 pt-2 border-t border-border/70 leading-relaxed">
                <ShieldCheck className="w-4 h-4 text-brand shrink-0 mt-0.5" />
                Visit the hostel in person before paying any advance or security
                deposit.
              </p>
            </div>
          </aside>
        </div>
      </main>
    </>
  );
}

export default function HostelDetailPage({
  params,
}: PageProps<"/hostel/[id]">) {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <Suspense fallback={<HostelDetailSkeleton />}>
        <HostelDetailContent params={params} />
      </Suspense>
      <Footer />
    </div>
  );
}
