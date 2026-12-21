import type { PeshawarArea } from "./types";

export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://qayam.site";

export const PESHAWAR_CENTER = {
  lat: 34.0151,
  lng: 71.5249,
};

export const PESHAWAR_AREAS: PeshawarArea[] = [
  {
    slug: "university-road",
    name: "University Road",
    matchTerms: ["University Road", "Univ Road", "UET", "Islamia"],
    tagline: "Walking distance to UET, UoP & Islamia College.",
    badge: "Most Popular",
    universities: ["UET Peshawar", "University of Peshawar", "Islamia College"],
    typicalRent: "PKR 8,000 – 18,000",
    coordinates: { lat: 34.0052, lng: 71.4847 },
    image: "/images/area-academic.jpg",
    seoTitle: "Boys & Girls Hostels in University Road Peshawar | Qayam",
    seoDescription:
      "Browse verified boys and girls hostels on University Road Peshawar near UET, University of Peshawar, and Islamia College. Direct warden contact, 0% commission.",
  },
  {
    slug: "abdara-road",
    name: "Abdara Road",
    matchTerms: ["Abdara", "Abdara Road"],
    tagline: "Student hub with BRT access, food streets & budget rooms.",
    badge: "Student Hub",
    universities: ["UET Peshawar", "University of Peshawar", "Edwards College"],
    typicalRent: "PKR 7,500 – 15,000",
    coordinates: { lat: 33.9985, lng: 71.5032 },
    image: "/images/hero-peshawar.jpg",
    seoTitle: "Hostels in Abdara Road Peshawar (Boys & Girls) | Qayam",
    seoDescription:
      "Find affordable, safe boys and girls hostels on Abdara Road Peshawar with Wi-Fi, mess, and BRT access. Contact hostel wardens directly with zero brokerage.",
  },
  {
    slug: "university-town",
    name: "University Town",
    matchTerms: ["University Town", "Lalazar"],
    tagline: "Quiet, tree-lined streets preferred by serious students.",
    badge: "Quiet & Safe",
    universities: ["University of Peshawar", "Khyber Medical College", "ICMS"],
    typicalRent: "PKR 10,000 – 22,000",
    coordinates: { lat: 33.9994, lng: 71.4981 },
    image: "/images/area-academic.jpg",
    seoTitle: "Hostels in University Town Peshawar | Safe Boys & Girls Stays",
    seoDescription:
      "Explore peaceful, secure boys and girls hostels in University Town Peshawar. Direct warden contact, verified amenities, and 0% commission on Qayam.",
  },
  {
    slug: "hayatabad",
    name: "Hayatabad",
    matchTerms: [
      "Hayatabad",
      "Phase 1",
      "Phase 2",
      "Phase 3",
      "Phase 4",
      "Phase 5",
      "Phase 6",
      "Phase 7",
    ],
    tagline: "Planned phases near KMU, IM Sciences & medical complexes.",
    badge: "KMU & Medical",
    universities: ["KMU Peshawar", "IM Sciences", "CECOS University", "RMI"],
    typicalRent: "PKR 9,000 – 20,000",
    coordinates: { lat: 33.9722, lng: 71.4418 },
    image: "/images/area-residential.jpg",
    seoTitle: "Hostels in Hayatabad Peshawar (Phase 1–7) near KMU | Qayam",
    seoDescription:
      "Discover modern boys and girls hostels in Hayatabad Phase 1 to 7 near KMU, IM Sciences, and RMI. Direct warden contact with zero agent fees.",
  },
  {
    slug: "board-bazaar",
    name: "Board Bazaar",
    matchTerms: ["Board Bazaar", "Board Bazar", "Board"],
    tagline: "Affordable student living near Agriculture University.",
    badge: "Budget Friendly",
    universities: ["Agriculture University", "Forest Institute", "BISE Peshawar"],
    typicalRent: "PKR 6,500 – 13,000",
    coordinates: { lat: 34.0091, lng: 71.4713 },
    image: "/images/hero-peshawar.jpg",
    seoTitle: "Cheap Boys & Girls Hostels in Board Bazaar Peshawar | Qayam",
    seoDescription:
      "Compare budget-friendly student hostels in Board Bazaar Peshawar near Agriculture University with mess and Wi-Fi. Contact wardens directly.",
  },
  {
    slug: "saddar",
    name: "Saddar",
    matchTerms: ["Saddar", "Sadar", "Cantt"],
    tagline: "Central Peshawar stays ideal for working men & women.",
    badge: "Central Hub",
    universities: ["Edwards College", "Islamia Collegiate", "Commercial Offices"],
    typicalRent: "PKR 9,000 – 19,000",
    coordinates: { lat: 34.0001, lng: 71.5458 },
    image: "/images/area-residential.jpg",
    seoTitle: "Hostels in Saddar Peshawar for Students & Professionals | Qayam",
    seoDescription:
      "Find verified working men, working women, and student hostels in Saddar Peshawar with central transport access and 0% commission.",
  },
];

export const COMMON_AMENITIES = [
  "WiFi",
  "AC",
  "Mess",
  "UPS/Generator",
  "CCTV",
  "Geyser",
  "Laundry",
  "Parking",
  "Study Room",
  "Kitchen",
];

export function getAreaBySlug(slug: string): PeshawarArea | null {
  return PESHAWAR_AREAS.find((a) => a.slug === slug) || null;
}

export function matchHostelToArea(
  hostel: { area?: string; location?: string; address?: string },
  area: PeshawarArea
): boolean {
  const haystack = `${hostel.area || ""} ${hostel.location || ""} ${hostel.address || ""}`.toLowerCase();
  return area.matchTerms.some((term) => haystack.includes(term.toLowerCase()));
}
