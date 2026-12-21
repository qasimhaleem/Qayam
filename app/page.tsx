import { Suspense } from "react";
import Link from "next/link";
import { ArrowRight, ShieldCheck, PhoneCall, Percent } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SmartImage from "@/components/SmartImage";
import HeroSearch from "@/components/HeroSearch";
import HostelExplorer from "@/components/HostelExplorer";
import HomeFaq from "@/components/HomeFaq";
import { getHomePageData } from "@/lib/hostels";

export default async function HomePage() {
  const { hostels, areaSummaries } = await getHomePageData();

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <main className="flex-1">
        {/* Clean American-Style Hero */}
        <section className="relative overflow-hidden border-b border-border">
          <div className="absolute inset-0">
            <SmartImage
              src="/images/hero-peshawar.jpg"
              alt="Student hostel residences in Peshawar"
              sizes="100vw"
              priority
              quality={80}
              className="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-ink/70 via-ink/60 to-ink/75" />
          </div>

          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-28 flex flex-col items-center text-center">
            <span className="animate-fade-up inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-white/15 backdrop-blur-md border border-white/20 text-white text-xs font-semibold mb-5">
              Peshawar Student Housing · 0% Commission
            </span>

            <h1 className="animate-fade-up text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white max-w-3xl leading-[1.08]">
              Find your hostel in Peshawar.
            </h1>

            <p className="animate-fade-up-delay-1 mt-4 text-base sm:text-lg text-white/85 max-w-xl font-normal">
              Compare verified boys &amp; girls hostels near UET, UoP, KMU, and
              Saddar. Talk directly to wardens.
            </p>

            <div className="animate-fade-up-delay-2 mt-8 w-full flex justify-center">
              <Suspense
                fallback={
                  <div className="w-full max-w-3xl h-14 rounded-full bg-surface/90 animate-pulse" />
                }
              >
                <HeroSearch />
              </Suspense>
            </div>

            {/* Clean Quick Area Chips */}
            <div className="animate-fade-up-delay-2 mt-6 flex flex-wrap justify-center gap-2">
              {areaSummaries.map((area) => (
                <Link
                  key={area.slug}
                  href={`/areas/${area.slug}`}
                  className="px-3.5 py-1.5 rounded-full bg-white/12 hover:bg-white text-white hover:text-ink border border-white/20 text-xs font-medium backdrop-blur-md transition-all duration-200"
                >
                  {area.name}
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* Primary Student Listings */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16">
          <Suspense
            fallback={
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {[1, 2, 3].map((n) => (
                  <div
                    key={n}
                    className="h-80 rounded-2xl bg-surface border border-border animate-pulse"
                  />
                ))}
              </div>
            }
          >
            <HostelExplorer initialHostels={hostels} />
          </Suspense>
        </div>

        {/* Peshawar Areas Showcase */}
        <section className="border-t border-border bg-surface py-16 sm:py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
              <div>
                <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-ink">
                  Explore Peshawar neighborhoods
                </h2>
                <p className="text-sm text-ink-muted mt-1">
                  Pick an area close to your university or workplace.
                </p>
              </div>
              <Link
                href="/areas"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand hover:text-brand-hover transition-colors"
              >
                All areas
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {areaSummaries.map((area) => (
                <Link
                  key={area.slug}
                  href={`/areas/${area.slug}`}
                  className="group relative rounded-2xl overflow-hidden border border-border bg-surface-subtle aspect-[16/10] flex flex-col justify-end p-5 card-elevation hover:card-elevation-hover transition-all duration-300"
                >
                  <SmartImage
                    src={area.image}
                    alt={`${area.name} Peshawar hostels`}
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/30 to-transparent" />
                  <div className="relative z-10 text-white space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-white/80">
                        {area.badge}
                      </span>
                      {area.count > 0 && (
                        <span className="px-2.5 py-0.5 rounded-full bg-white/20 backdrop-blur-md text-[11px] font-semibold">
                          {area.count}{" "}
                          {area.count === 1 ? "hostel" : "hostels"}
                        </span>
                      )}
                    </div>
                    <h3 className="text-xl font-bold tracking-tight">
                      {area.name}
                    </h3>
                    <p className="text-xs text-white/80 line-clamp-1">
                      {area.tagline}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* Minimal Trust Strip */}
        <section className="border-t border-border py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                {
                  icon: Percent,
                  title: "0% agent commission",
                  desc: "Students never pay brokerage fees. Monthly rent goes straight to your hostel.",
                },
                {
                  icon: PhoneCall,
                  title: "Direct warden contact",
                  desc: "Call or message the warden on WhatsApp in one tap to check seat availability.",
                },
                {
                  icon: ShieldCheck,
                  title: "Clear Peshawar listings",
                  desc: "Honest monthly rent, real facilities, and exact area details before you visit.",
                },
              ].map((item) => (
                <div
                  key={item.title}
                  className="p-6 rounded-2xl bg-surface border border-border flex flex-col gap-3"
                >
                  <div className="w-10 h-10 rounded-xl bg-brand-soft text-brand flex items-center justify-center">
                    <item.icon className="w-5 h-5" />
                  </div>
                  <h3 className="text-base font-bold text-ink">{item.title}</h3>
                  <p className="text-sm text-ink-muted leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Compact FAQ */}
        <section className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 pb-8">
          <div className="text-center mb-8">
            <h2 className="text-2xl font-extrabold tracking-tight text-ink">
              Quick answers
            </h2>
          </div>
          <HomeFaq />
        </section>
      </main>

      <Footer />
    </div>
  );
}
