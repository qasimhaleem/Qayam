"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useState, useSyncExternalStore } from "react";
import { Menu, X, MapPin } from "lucide-react";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { href: "/", label: "Hostels" },
  { href: "/areas", label: "Peshawar Areas" },
  { href: "/map", label: "Map" },
  { href: "/contact", label: "Contact" },
];

function subscribeAuth(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener("qayam-auth", callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener("qayam-auth", callback);
  };
}

function getAuthSnapshot() {
  return Boolean(localStorage.getItem("token"));
}

function getAuthServerSnapshot() {
  return false;
}

function NavbarInteractive() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const isLoggedIn = useSyncExternalStore(
    subscribeAuth,
    getAuthSnapshot,
    getAuthServerSnapshot
  );

  return (
    <>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Brand */}
        <Link
          href="/"
          className="flex items-center gap-2.5 group focus:outline-none"
        >
          <span className="w-8 h-8 rounded-lg bg-brand text-white flex items-center justify-center font-extrabold text-sm tracking-tight transition-transform duration-300 group-hover:scale-105">
            Q
          </span>
          <div className="flex items-baseline gap-1.5">
            <span className="text-lg font-extrabold tracking-tight text-ink">
              Qayam
            </span>
            <span className="hidden sm:inline-flex items-center gap-0.5 text-[11px] font-medium text-ink-subtle">
              <MapPin className="w-3 h-3 text-brand" />
              Peshawar
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-1">
          {NAV_LINKS.map((item) => {
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "px-3.5 py-2 rounded-full text-sm font-medium transition-all duration-200",
                  active
                    ? "bg-brand-soft text-brand font-semibold"
                    : "text-ink-muted hover:text-ink hover:bg-surface-subtle"
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Actions */}
        <div className="hidden md:flex items-center gap-2.5">
          {isLoggedIn ? (
            <Link
              href="/dashboard"
              className="px-4 py-2 rounded-full bg-brand text-white text-sm font-semibold hover:bg-brand-hover transition-all duration-200 active:scale-[0.98]"
            >
              Warden Portal
            </Link>
          ) : (
            <>
              <Link
                href="/signup"
                className="px-3.5 py-2 rounded-full text-sm font-semibold text-ink-muted hover:text-brand hover:bg-brand-soft/60 transition-all duration-200"
              >
                List your hostel
              </Link>
              <Link
                href="/login"
                className="px-4 py-2 rounded-full bg-ink text-white text-sm font-semibold hover:bg-brand transition-all duration-200 active:scale-[0.98]"
              >
                Sign in
              </Link>
            </>
          )}
        </div>

        {/* Mobile Toggle */}
        <button
          type="button"
          aria-label="Toggle menu"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="md:hidden p-2 rounded-lg text-ink hover:bg-surface-subtle transition-colors"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      <div
        className={cn(
          "md:hidden overflow-hidden transition-all duration-300 ease-out bg-surface border-b border-border",
          mobileOpen ? "max-h-96 opacity-100" : "max-h-0 opacity-0 border-b-0"
        )}
      >
        <div className="px-4 py-4 space-y-1">
          {NAV_LINKS.map((item) => {
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={cn(
                  "block px-4 py-2.5 rounded-xl text-sm font-semibold transition-colors",
                  active
                    ? "bg-brand-soft text-brand"
                    : "text-ink-muted hover:bg-surface-subtle hover:text-ink"
                )}
              >
                {item.label}
              </Link>
            );
          })}
          <div className="pt-3 mt-2 border-t border-border flex flex-col gap-2">
            {isLoggedIn ? (
              <Link
                href="/dashboard"
                onClick={() => setMobileOpen(false)}
                className="w-full text-center py-2.5 rounded-xl bg-brand text-white text-sm font-semibold"
              >
                Warden Portal
              </Link>
            ) : (
              <>
                <Link
                  href="/signup"
                  onClick={() => setMobileOpen(false)}
                  className="w-full text-center py-2.5 rounded-xl border border-border text-ink text-sm font-semibold hover:bg-surface-subtle transition-colors"
                >
                  List your hostel
                </Link>
                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className="w-full text-center py-2.5 rounded-xl bg-ink text-white text-sm font-semibold"
                >
                  Sign in
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </>
  );
}

function NavbarFallback() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
      <Link href="/" className="flex items-center gap-2.5">
        <span className="w-8 h-8 rounded-lg bg-brand text-white flex items-center justify-center font-extrabold text-sm tracking-tight">
          Q
        </span>
        <div className="flex items-baseline gap-1.5">
          <span className="text-lg font-extrabold tracking-tight text-ink">
            Qayam
          </span>
          <span className="hidden sm:inline-flex items-center gap-0.5 text-[11px] font-medium text-ink-subtle">
            <MapPin className="w-3 h-3 text-brand" />
            Peshawar
          </span>
        </div>
      </Link>

      <nav className="hidden md:flex items-center gap-1">
        {NAV_LINKS.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="px-3.5 py-2 rounded-full text-sm font-medium text-ink-muted hover:text-ink hover:bg-surface-subtle transition-all duration-200"
          >
            {item.label}
          </Link>
        ))}
      </nav>

      <div className="hidden md:flex items-center gap-2.5">
        <Link
          href="/signup"
          className="px-3.5 py-2 rounded-full text-sm font-semibold text-ink-muted hover:text-brand hover:bg-brand-soft/60 transition-all duration-200"
        >
          List your hostel
        </Link>
        <Link
          href="/login"
          className="px-4 py-2 rounded-full bg-ink text-white text-sm font-semibold hover:bg-brand transition-all duration-200"
        >
          Sign in
        </Link>
      </div>
    </div>
  );
}

export default function Navbar() {
  return (
    <header className="sticky top-0 z-40 w-full bg-surface/85 backdrop-blur-lg border-b border-border/80 transition-colors">
      <Suspense fallback={<NavbarFallback />}>
        <NavbarInteractive />
      </Suspense>
    </header>
  );
}
