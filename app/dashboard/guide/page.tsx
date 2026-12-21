"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Camera, MapPin, Wallet, MessageCircle, Plus } from "lucide-react";
import DashboardShell from "@/components/dashboard/DashboardShell";
import type { WardenDTO } from "@/lib/types";

const TIPS = [
  {
    icon: Camera,
    title: "1. Take bright, clear photos",
    body: "Open curtains and turn on lights before taking photos of a clean room, study table, washroom, and building gate. Clear photos get 2x more WhatsApp inquiries.",
  },
  {
    icon: Wallet,
    title: "2. Write real monthly rent",
    body: "Enter the exact monthly rent per bed in PKR. In the description, clearly mention if mess/meals or electricity bills are included or separate.",
  },
  {
    icon: MapPin,
    title: "3. Drop your pin on the map",
    body: 'While inside your hostel, press "Use My Location" in the Add Hostel form. Students searching near UET, UoP, or KMU will find your hostel immediately.',
  },
  {
    icon: MessageCircle,
    title: "4. Keep your WhatsApp active",
    body: "Enter your active mobile number (like 0303 8843954). Students tap one button to message or call you directly with zero middleman.",
  },
];

export default function WardenGuidePage() {
  const router = useRouter();
  const [warden, setWarden] = useState<WardenDTO | null>(null);

  useEffect(() => {
    const token =
      typeof window !== "undefined" ? localStorage.getItem("token") : null;
    const headers: HeadersInit = token
      ? { Authorization: `Bearer ${token}` }
      : {};

    fetch("/api/auth/me", { headers })
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.data) {
          setWarden(data.data);
        } else {
          router.replace("/login");
        }
      })
      .catch(() => {});
  }, [router]);

  return (
    <DashboardShell warden={warden}>
      <div className="space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-ink">
              Simple Warden Guide
            </h1>
            <p className="text-sm text-ink-muted mt-1">
              4 quick tips to fill your empty beds faster on Qayam.
            </p>
          </div>
          <Link
            href="/dashboard/add"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-brand hover:bg-brand-hover text-white text-sm font-bold transition-colors self-start sm:self-auto"
          >
            <Plus className="w-4 h-4" />
            Add a Hostel
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {TIPS.map((tip) => (
            <div
              key={tip.title}
              className="p-6 rounded-2xl bg-surface border border-border card-elevation space-y-3"
            >
              <div className="w-10 h-10 rounded-xl bg-brand-soft text-brand flex items-center justify-center">
                <tip.icon className="w-5 h-5" />
              </div>
              <h2 className="text-base font-bold text-ink">{tip.title}</h2>
              <p className="text-sm text-ink-muted leading-relaxed">
                {tip.body}
              </p>
            </div>
          ))}
        </div>

        <div className="p-6 rounded-2xl bg-brand-soft/60 border border-brand/20 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-bold text-ink">
              Need help listing your hostel?
            </h2>
            <p className="text-sm text-ink-muted mt-0.5">
              Message the Qayam Peshawar team on WhatsApp and we&apos;ll help
              you publish it for free.
            </p>
          </div>
          <a
            href="https://wa.me/923038843954"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-brand hover:bg-brand-hover text-white text-sm font-bold transition-colors shrink-0"
          >
            <MessageCircle className="w-4 h-4" />
            WhatsApp Support
          </a>
        </div>
      </div>
    </DashboardShell>
  );
}
