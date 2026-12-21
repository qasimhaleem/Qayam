import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import InteractiveMapClient from "@/components/InteractiveMapClient";
import { getHostels } from "@/lib/hostels";

export const metadata: Metadata = {
  title: "Peshawar Hostel Map — Interactive Location & Rent View",
  description:
    "Explore verified boys and girls hostels across Peshawar on an interactive map — University Road, Abdara Road, University Town, Hayatabad, Board Bazaar & Saddar.",
  alternates: {
    canonical: "/map",
  },
};

export default async function MapPage() {
  const { hostels } = await getHostels({ limit: 100 });

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <InteractiveMapClient hostels={hostels} />
    </div>
  );
}
