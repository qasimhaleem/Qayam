import Link from "next/link";
import { cacheLife } from "next/cache";
import { PESHAWAR_AREAS } from "@/lib/areas";

async function CurrentYear() {
  "use cache";
  cacheLife("days");
  return <>{new Date().getFullYear()}</>;
}

export default function Footer() {
  return (
    <footer className="bg-ink text-white/80 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand */}
          <div className="space-y-3">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-lg bg-brand text-white flex items-center justify-center font-extrabold text-sm">
                Q
              </span>
              <span className="text-lg font-extrabold tracking-tight text-white">
                Qayam
              </span>
            </Link>
            <p className="text-sm text-white/60 leading-relaxed max-w-xs">
              Simple, 0% commission hostel search for students and professionals
              across Peshawar.
            </p>
          </div>

          {/* Peshawar Areas */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-white/45 mb-4">
              Peshawar Areas
            </h3>
            <ul className="space-y-2.5 text-sm">
              {PESHAWAR_AREAS.map((area) => (
                <li key={area.slug}>
                  <Link
                    href={`/areas/${area.slug}`}
                    className="text-white/70 hover:text-white transition-colors"
                  >
                    {area.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Platform */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-white/45 mb-4">
              Explore
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link
                  href="/"
                  className="text-white/70 hover:text-white transition-colors"
                >
                  All Hostels
                </Link>
              </li>
              <li>
                <Link
                  href="/map"
                  className="text-white/70 hover:text-white transition-colors"
                >
                  Map View
                </Link>
              </li>
              <li>
                <Link
                  href="/signup"
                  className="text-white/70 hover:text-white transition-colors"
                >
                  List Your Hostel
                </Link>
              </li>
              <li>
                <Link
                  href="/dashboard"
                  className="text-white/70 hover:text-white transition-colors"
                >
                  Warden Portal
                </Link>
              </li>
            </ul>
          </div>

          {/* Support */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-white/45 mb-4">
              Support
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link
                  href="/contact"
                  className="text-white/70 hover:text-white transition-colors"
                >
                  Contact Us
                </Link>
              </li>
              <li>
                <a
                  href="mailto:book@qayam.site"
                  className="text-white/70 hover:text-white transition-colors"
                >
                  book@qayam.site
                </a>
              </li>
              <li>
                <Link
                  href="/privacy"
                  className="text-white/70 hover:text-white transition-colors"
                >
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link
                  href="/terms"
                  className="text-white/70 hover:text-white transition-colors"
                >
                  Terms of Service
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-white/10 flex flex-col sm:flex-row justify-between items-center gap-3 text-xs text-white/45">
          <p>
            © <CurrentYear /> Qayam. Built for students in Peshawar.
          </p>
          <p>Direct warden contact · Zero brokerage</p>
        </div>
      </div>
    </footer>
  );
}
