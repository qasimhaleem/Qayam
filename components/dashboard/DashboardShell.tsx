"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Suspense, type ReactNode } from "react";
import {
  Building2,
  PlusCircle,
  Images,
  HelpCircle,
  LogOut,
  ExternalLink,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { WardenDTO } from "@/lib/types";

const MENU_ITEMS = [
  { href: "/dashboard", label: "My Hostels", icon: Building2, exact: true },
  { href: "/dashboard/add", label: "Add Hostel", icon: PlusCircle },
  { href: "/dashboard/areas", label: "Area Photos", icon: Images },
  { href: "/dashboard/guide", label: "Help Guide", icon: HelpCircle },
];

function DesktopNav() {
  const pathname = usePathname();
  return (
    <nav className="space-y-1 flex-1">
      {MENU_ITEMS.map((item) => {
        const active = item.exact
          ? pathname === item.href
          : pathname.startsWith(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200",
              active
                ? "bg-brand text-white shadow-xs"
                : "text-ink-muted hover:bg-surface-subtle hover:text-ink"
            )}
          >
            <item.icon className="w-4 h-4 shrink-0" />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}

function DesktopNavFallback() {
  return (
    <nav className="space-y-1 flex-1">
      {MENU_ITEMS.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold text-ink-muted hover:bg-surface-subtle hover:text-ink transition-all duration-200"
        >
          <item.icon className="w-4 h-4 shrink-0" />
          {item.label}
        </Link>
      ))}
    </nav>
  );
}

function MobileNav() {
  const pathname = usePathname();
  return (
    <nav className="px-3 pb-2.5 flex items-center gap-1.5 overflow-x-auto hide-scrollbar">
      {MENU_ITEMS.map((item) => {
        const active = item.exact
          ? pathname === item.href
          : pathname.startsWith(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-colors",
              active
                ? "bg-brand text-white"
                : "bg-surface-subtle text-ink-muted hover:text-ink"
            )}
          >
            <item.icon className="w-3.5 h-3.5" />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}

interface DashboardShellProps {
  warden: WardenDTO | null;
  children: ReactNode;
}

export default function DashboardShell({
  warden,
  children,
}: DashboardShellProps) {
  const router = useRouter();

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } catch {
      // ignore
    }
    if (typeof window !== "undefined") {
      localStorage.removeItem("token");
      window.dispatchEvent(new Event("qayam-auth"));
    }
    router.push("/");
    router.refresh();
  };

  return (
    <div className="min-h-screen bg-canvas flex flex-col lg:flex-row">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 bg-surface border-r border-border px-4 py-6">
        <Link href="/" className="flex items-center gap-2.5 px-3 mb-8">
          <span className="w-8 h-8 rounded-lg bg-brand text-white flex items-center justify-center font-extrabold text-sm">
            Q
          </span>
          <div>
            <p className="text-base font-extrabold tracking-tight text-ink leading-none">
              Qayam
            </p>
            <p className="text-[11px] font-medium text-ink-subtle mt-0.5">
              Warden Portal
            </p>
          </div>
        </Link>

        <Suspense fallback={<DesktopNavFallback />}>
          <DesktopNav />
        </Suspense>

        <div className="pt-4 mt-4 border-t border-border space-y-2">
          <Link
            href="/"
            className="flex items-center justify-between px-3.5 py-2 rounded-xl text-xs font-semibold text-ink-muted hover:bg-surface-subtle hover:text-ink transition-colors"
          >
            <span>View Student Site</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>

          <div className="p-3 rounded-xl bg-canvas border border-border/80 flex items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="text-xs font-bold text-ink truncate">
                {warden?.name || "Warden"}
              </p>
              <p className="text-[11px] text-ink-subtle truncate">
                {warden?.email || ""}
              </p>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              title="Sign out"
              aria-label="Sign out"
              className="p-2 rounded-lg text-ink-muted hover:text-error hover:bg-error-soft transition-colors cursor-pointer shrink-0"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile Header + Simple Tab Navigation */}
      <header className="lg:hidden sticky top-0 z-30 bg-surface/95 backdrop-blur-md border-b border-border">
        <div className="px-4 h-14 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <span className="w-7 h-7 rounded-lg bg-brand text-white flex items-center justify-center font-extrabold text-xs">
              Q
            </span>
            <span className="font-extrabold text-sm text-ink">Warden Portal</span>
          </Link>

          <div className="flex items-center gap-2">
            <Link
              href="/"
              className="px-2.5 py-1.5 rounded-lg text-xs font-semibold text-ink-muted hover:bg-surface-subtle"
            >
              Public Site
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-error bg-error-soft cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              Out
            </button>
          </div>
        </div>

        <Suspense fallback={null}>
          <MobileNav />
        </Suspense>
      </header>

      {/* Main Content */}
      <main className="flex-1 lg:pl-64">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
          {children}
        </div>
      </main>
    </div>
  );
}
