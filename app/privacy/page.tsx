import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "How Qayam handles student and warden data across Peshawar hostel listings.",
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 max-w-3xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-14 space-y-8">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-ink">
            Privacy Policy
          </h1>
          <p className="text-sm text-ink-subtle mt-1">
            Effective 2026 · Qayam Peshawar
          </p>
        </div>

        <div className="space-y-6 text-sm sm:text-base text-ink-muted leading-relaxed">
          <section className="space-y-2">
            <h2 className="text-lg font-bold text-ink">
              1. Information We Collect
            </h2>
            <p>
              For students, browsing Qayam requires no account. If you tap
              &ldquo;Near me&rdquo;, your browser shares your location solely on
              your device to calculate distance to hostels. For wardens, we
              store account credentials and submitted hostel details.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-ink">2. How Data Is Used</h2>
            <p>
              Listing details are displayed publicly so students can compare
              monthly rent, amenities, and Peshawar locations and reach wardens
              directly by phone or WhatsApp.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-ink">
              3. No Third-Party Data Sales
            </h2>
            <p>
              Qayam operates on a 0% commission model for students and never
              sells personal data to third-party brokers or advertisers.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-ink">4. Contact</h2>
            <p>
              Questions about your data? Email{" "}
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
