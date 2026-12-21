import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 flex flex-col items-center justify-center px-4 py-20 text-center space-y-4">
        <span className="text-xs font-semibold uppercase tracking-widest text-brand">
          404
        </span>
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-ink">
          Page not found
        </h1>
        <p className="text-sm text-ink-muted max-w-md">
          The hostel or page you&apos;re looking for may have moved or is no
          longer listed.
        </p>
        <div className="pt-2 flex gap-3">
          <Link
            href="/"
            className="px-5 py-2.5 rounded-full bg-brand text-white text-sm font-semibold hover:bg-brand-hover transition-colors"
          >
            Browse Peshawar hostels
          </Link>
          <Link
            href="/areas"
            className="px-5 py-2.5 rounded-full border border-border text-ink text-sm font-semibold hover:bg-surface-subtle transition-colors"
          >
            Explore areas
          </Link>
        </div>
      </main>
      <Footer />
    </div>
  );
}
