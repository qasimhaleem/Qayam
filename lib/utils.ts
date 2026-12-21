import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function parseNumericPrice(price: string | number | null | undefined): number | null {
  if (typeof price === "number") return Number.isFinite(price) ? price : null;
  if (!price) return null;
  const digits = String(price).replace(/[^\d]/g, "");
  if (!digits) return null;
  const num = Number(digits);
  return Number.isFinite(num) && num > 0 ? num : null;
}

export function formatPrice(price: string | number | null | undefined): string {
  const num = parseNumericPrice(price);
  if (num) return `PKR ${num.toLocaleString("en-PK")}`;
  if (price && String(price).trim()) return String(price);
  return "Contact for rent";
}

export function normalizePakistaniWhatsApp(phone: string | null | undefined): string | null {
  if (!phone) return null;
  let digits = String(phone).replace(/\D/g, "");
  if (!digits) return null;
  if (digits.startsWith("0092")) {
    digits = digits.slice(2);
  } else if (digits.startsWith("03") && digits.length === 11) {
    digits = `92${digits.slice(1)}`;
  } else if (digits.startsWith("3") && digits.length === 10) {
    digits = `92${digits}`;
  } else if (digits.startsWith("0") && digits.length >= 10) {
    digits = `92${digits.slice(1)}`;
  }
  return digits;
}

export function formatTelHref(phone: string | null | undefined): string {
  if (!phone) return "#";
  const cleaned = String(phone).replace(/[^\d+]/g, "");
  return cleaned ? `tel:${cleaned}` : "#";
}

export function haversineDistanceKm(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  return R * (2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
}

export function escapeRegex(str: string): string {
  return String(str).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
