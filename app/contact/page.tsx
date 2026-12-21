import type { Metadata } from "next";
import { Mail, MapPin, MessageCircle } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ContactForm from "@/components/ContactForm";

export const metadata: Metadata = {
  title: "Contact Qayam — Peshawar Hostel Support",
  description:
    "Contact Qayam for help finding a verified hostel in Peshawar or listing your boys/girls hostel directly with zero commission.",
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-5xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="max-w-xl mb-10">
          <p className="text-xs font-semibold uppercase tracking-wider text-brand mb-2">
            Support
          </p>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-ink">
            Get in touch.
          </h1>
          <p className="mt-2.5 text-sm sm:text-base text-ink-muted">
            Questions about a hostel in Peshawar or need help listing your
            property? Message us directly.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-5 space-y-4">
            <div className="p-5 rounded-2xl bg-surface border border-border flex items-start gap-4">
              <div className="w-10 h-10 rounded-xl bg-brand-soft text-brand flex items-center justify-center shrink-0">
                <MessageCircle className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <h2 className="text-sm font-bold text-ink">WhatsApp Support</h2>
                <p className="text-xs text-ink-muted">
                  Mon–Fri, 9:00 AM – 6:00 PM
                </p>
                <a
                  href="https://wa.me/923038843954"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-block text-sm font-semibold text-brand hover:underline pt-1"
                >
                  +92 303 8843954
                </a>
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-surface border border-border flex items-start gap-4">
              <div className="w-10 h-10 rounded-xl bg-brand-soft text-brand flex items-center justify-center shrink-0">
                <Mail className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <h2 className="text-sm font-bold text-ink">Email</h2>
                <a
                  href="mailto:book@qayam.site"
                  className="inline-block text-sm font-semibold text-brand hover:underline"
                >
                  book@qayam.site
                </a>
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-surface border border-border flex items-start gap-4">
              <div className="w-10 h-10 rounded-xl bg-brand-soft text-brand flex items-center justify-center shrink-0">
                <MapPin className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <h2 className="text-sm font-bold text-ink">Office</h2>
                <p className="text-sm text-ink-muted">
                  Main University Road, Peshawar, KPK 25000
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <ContactForm />
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
