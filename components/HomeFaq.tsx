"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

const FAQS = [
  {
    q: "Is Qayam free for students?",
    a: "Yes. Qayam charges 0% commission. You compare hostels and message or call the warden directly.",
  },
  {
    q: "How do I book a room?",
    a: "Open any hostel page and tap WhatsApp or Call to speak directly with the hostel warden and schedule a visit.",
  },
  {
    q: "Are there separate hostels for boys and girls?",
    a: "Yes. Use the Boys or Girls filter at the top of the page to view dedicated hostels only.",
  },
  {
    q: "How can a hostel owner list a property?",
    a: 'Click "List your hostel" in the navigation bar to create a free warden account and publish your rooms.',
  },
];

export default function HomeFaq() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="divide-y divide-border rounded-2xl border border-border bg-surface overflow-hidden">
      {FAQS.map((item, idx) => {
        const isOpen = openIndex === idx;
        return (
          <div key={item.q}>
            <button
              type="button"
              onClick={() => setOpenIndex(isOpen ? null : idx)}
              className="w-full px-6 py-4 text-left flex items-center justify-between gap-4 hover:bg-surface-subtle/50 transition-colors cursor-pointer"
            >
              <span className="text-sm sm:text-base font-semibold text-ink">
                {item.q}
              </span>
              <ChevronDown
                className={cn(
                  "w-4 h-4 text-ink-muted shrink-0 transition-transform duration-300",
                  isOpen && "rotate-180 text-brand"
                )}
              />
            </button>
            <div
              className={cn(
                "grid transition-all duration-300 ease-out",
                isOpen
                  ? "grid-rows-[1fr] opacity-100"
                  : "grid-rows-[0fr] opacity-0"
              )}
            >
              <div className="overflow-hidden">
                <p className="px-6 pb-4 text-sm text-ink-muted leading-relaxed">
                  {item.a}
                </p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
