import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export const metadata: Metadata = {
  title: "Terms of Service",
  description:
    "Terms governing student and warden use of Qayam Peshawar hostel listings.",
  alternates: { canonical: "/terms" },
};

export default function TermsPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 max-w-3xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-14 space-y-8">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-ink">
            Terms of Service
          </h1>
          <p className="text-sm text-ink-subtle mt-1">
            Effective 2026 · Qayam Peshawar
          </p>
        </div>

        <div className="space-y-6 text-sm sm:text-base text-ink-muted leading-relaxed">
          <section className="space-y-2">
            <h2 className="text-lg font-bold text-ink">1. Platform Role</h2>
            <p>
              Qayam is a direct-connect directory helping students discover
              hostels in Peshawar and KPK. Qayam does not own, manage, or
              collect rent for listed properties.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-ink">2. Direct Agreements</h2>
            <p>
              All visits, rental terms, and security deposits are agreed
              directly between students and hostel wardens. Always inspect a
              property in person before paying any advance.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-ink">3. Warden Accuracy</h2>
            <p>
              Wardens are responsible for keeping rent, seat capacity, gender
              policy, and contact numbers accurate. Listings with misleading
              details may be removed.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-ink">4. Contact</h2>
            <p>
              For support or listing removal requests, email{" "}
              <a
                href="mailto:book@qayam.site"
                className="font-semibold text-brand hover:underline"
              >
                book@qayam.site
              </a>
              .
            </p>
          </section>
        </div>
      </main>
      <Footer />
    </div>
  );
}
