"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Check, Loader2, Save } from "lucide-react";
import PhotoUploader from "./PhotoUploader";
import MapPinPicker from "./MapPinPicker";
import { PESHAWAR_AREAS, COMMON_AMENITIES } from "@/lib/areas";
import { cn } from "@/lib/utils";
import type { Coordinates, HostelDTO } from "@/lib/types";

const PESHAWAR_AREA_NAMES = PESHAWAR_AREAS.map((a) => a.name);

function detectAreaDropdown(initialArea?: string): string {
  if (!initialArea) return "University Road";
  const match = PESHAWAR_AREA_NAMES.find(
    (name) => name.toLowerCase() === String(initialArea).trim().toLowerCase()
  );
  return match || "Other";
}

interface HostelEditorFormProps {
  initialHostel?: HostelDTO | null;
  wardenName?: string;
}

export default function HostelEditorForm({
  initialHostel = null,
  wardenName = "",
}: HostelEditorFormProps) {
  const router = useRouter();
  const isEditing = Boolean(initialHostel?._id);

  const initialAreaChoice = detectAreaDropdown(
    initialHostel?.area || initialHostel?.location
  );

  const [name, setName] = useState(initialHostel?.name || "");
  const [gender, setGender] = useState(
    initialHostel?.gender?.toLowerCase().includes("girl") ? "Girls" : "Boys"
  );
  const [furnished, setFurnished] = useState(
    initialHostel?.furnished || "Furnished"
  );
  const [price, setPrice] = useState(
    initialHostel?.price
      ? String(initialHostel.price).replace(/[^\d]/g, "") || initialHostel.price
      : ""
  );
  const [capacity, setCapacity] = useState(
    initialHostel?.capacity ? String(initialHostel.capacity) : ""
  );
  const [contactNumber, setContactNumber] = useState(
    initialHostel?.contactNumber || ""
  );
  const [city, setCity] = useState(initialHostel?.city || "Peshawar");
  const [areaChoice, setAreaChoice] = useState(initialAreaChoice);
  const [customArea, setCustomArea] = useState(
    initialAreaChoice === "Other"
      ? initialHostel?.area || initialHostel?.location || ""
      : ""
  );
  const [address, setAddress] = useState(initialHostel?.address || "");
  const [description, setDescription] = useState(
    initialHostel?.description || ""
  );
  const [amenities, setAmenities] = useState<string[]>(
    Array.isArray(initialHostel?.amenities)
      ? initialHostel.amenities
      : ["WiFi", "UPS/Generator"]
  );
  const [coordinates, setCoordinates] = useState<Coordinates | null>(
    initialHostel?.coordinates || null
  );

  const initialPhotos = (() => {
    const list: string[] = [];
    if (
      initialHostel?.image &&
      !initialHostel.image.includes("placeholder") &&
      initialHostel.image !== "/images/hero-peshawar.jpg"
    ) {
      list.push(initialHostel.image);
    }
    if (Array.isArray(initialHostel?.images)) {
      for (const img of initialHostel.images) {
        if (img && !list.includes(img) && !img.includes("placeholder")) {
          list.push(img);
        }
      }
    }
    return list;
  })();

  const [images, setImages] = useState<string[]>(initialPhotos);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const selectedAreaObj =
    PESHAWAR_AREAS.find((a) => a.name === areaChoice) || null;
  const resolvedArea = areaChoice === "Other" ? customArea.trim() : areaChoice;

  const toggleAmenity = (item: string) => {
    setAmenities((prev) =>
      prev.includes(item) ? prev.filter((a) => a !== item) : [...prev, item]
    );
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");

    if (!resolvedArea) {
      setError("Please enter your Peshawar area name.");
      return;
    }

    setSaving(true);

    try {
      const token =
        typeof window !== "undefined" ? localStorage.getItem("token") : null;
      const headers: HeadersInit = {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      };

      const payload = {
        name: name.trim(),
        gender,
        furnished,
        price: String(price).trim(),
        capacity: Number(capacity) || 0,
        contactNumber: contactNumber.trim(),
        city: city.trim() || "Peshawar",
        area: resolvedArea,
        location: resolvedArea,
        address: address.trim(),
        description: description.trim(),
        amenities,
        coordinates: coordinates || undefined,
        wardenName:
          initialHostel?.wardenName || wardenName || "Verified Warden",
        image: images[0] || "/images/hero-peshawar.jpg",
        images,
      };

      const endpoint =
        isEditing && initialHostel
          ? `/api/hostels/${initialHostel._id}`
          : "/api/hostels";
      const method = isEditing ? "PUT" : "POST";

      const res = await fetch(endpoint, {
        method,
        headers,
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(
          data.error || "Could not save hostel. Please check the form."
        );
      }

      router.push("/dashboard?saved=1");
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong while saving."
      );
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 pb-10">
      <div className="flex items-center justify-between gap-4">
        <div>
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-muted hover:text-brand mb-2"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to My Hostels
          </Link>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-ink">
            {isEditing ? "Edit Hostel Details" : "Add a New Hostel"}
          </h1>
          <p className="text-sm text-ink-muted mt-1">
            Fill these 4 simple sections — your hostel goes live for students
            immediately.
          </p>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-2xl bg-error-soft border border-error/20 text-error text-sm font-semibold">
          {error}
        </div>
      )}

      {/* Step 1: Basic Info */}
      <section className="p-6 rounded-2xl bg-surface border border-border card-elevation space-y-5">
        <div className="flex items-center gap-2.5">
          <span className="w-6 h-6 rounded-full bg-brand text-white text-xs font-bold flex items-center justify-center">
            1
          </span>
          <h2 className="text-base font-bold text-ink">Basic Details</h2>
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="hostel-name"
            className="block text-xs font-semibold text-ink"
          >
            Hostel Name *
          </label>
          <input
            id="hostel-name"
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Al-Noor Boys Hostel"
            className="w-full px-4 py-3 rounded-xl bg-canvas border border-border text-sm font-medium text-ink focus:outline-none focus:border-brand"
          />
        </div>

        {/* Big Clear Gender & Furnished Toggles */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <span className="block text-xs font-semibold text-ink">
              Who can stay? *
            </span>
            <div className="grid grid-cols-2 gap-2">
              {["Boys", "Girls"].map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setGender(opt)}
                  className={cn(
                    "py-3 rounded-xl text-sm font-bold border transition-all cursor-pointer",
                    gender === opt
                      ? "bg-brand text-white border-brand shadow-xs"
                      : "bg-canvas text-ink-muted border-border hover:border-brand/40"
                  )}
                >
                  {opt} Only
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <span className="block text-xs font-semibold text-ink">
              Room Setup *
            </span>
            <div className="grid grid-cols-2 gap-2">
              {["Furnished", "Unfurnished"].map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setFurnished(opt)}
                  className={cn(
                    "py-3 rounded-xl text-sm font-bold border transition-all cursor-pointer",
                    furnished === opt
                      ? "bg-ink text-white border-ink shadow-xs"
                      : "bg-canvas text-ink-muted border-border hover:border-ink/40"
                  )}
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="space-y-1.5">
            <label htmlFor="rent" className="block text-xs font-semibold text-ink">
              Monthly Rent per Bed (PKR) *
            </label>
            <input
              id="rent"
              type="number"
              min={1000}
              required
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              placeholder="e.g. 12000"
              className="w-full px-4 py-3 rounded-xl bg-canvas border border-border text-sm font-medium text-ink focus:outline-none focus:border-brand"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="capacity"
              className="block text-xs font-semibold text-ink"
            >
              Total Beds *
            </label>
            <input
              id="capacity"
              type="number"
              min={1}
              required
              value={capacity}
              onChange={(e) => setCapacity(e.target.value)}
              placeholder="e.g. 40"
              className="w-full px-4 py-3 rounded-xl bg-canvas border border-border text-sm font-medium text-ink focus:outline-none focus:border-brand"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="phone"
              className="block text-xs font-semibold text-ink"
            >
              WhatsApp / Phone Number *
            </label>
            <input
              id="phone"
              type="tel"
              required
              value={contactNumber}
              onChange={(e) => setContactNumber(e.target.value)}
              placeholder="0303 8843954"
              className="w-full px-4 py-3 rounded-xl bg-canvas border border-border text-sm font-medium text-ink focus:outline-none focus:border-brand"
            />
          </div>
        </div>
      </section>

      {/* Step 2: Peshawar Location */}
      <section className="p-6 rounded-2xl bg-surface border border-border card-elevation space-y-5">
        <div className="flex items-center gap-2.5">
          <span className="w-6 h-6 rounded-full bg-brand text-white text-xs font-bold flex items-center justify-center">
            2
          </span>
          <h2 className="text-base font-bold text-ink">Peshawar Location</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label
              htmlFor="area-select"
              className="block text-xs font-semibold text-ink"
            >
              Peshawar Area *
            </label>
            <select
              id="area-select"
              value={areaChoice}
              onChange={(e) => setAreaChoice(e.target.value)}
              className="w-full px-4 py-3 rounded-xl bg-canvas border border-border text-sm font-medium text-ink focus:outline-none focus:border-brand cursor-pointer"
            >
              {PESHAWAR_AREA_NAMES.map((areaName) => (
                <option key={areaName} value={areaName}>
                  {areaName}
                </option>
              ))}
              <option value="Other">Other Area...</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="city" className="block text-xs font-semibold text-ink">
              City *
            </label>
            <input
              id="city"
              type="text"
              required
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="Peshawar"
              className="w-full px-4 py-3 rounded-xl bg-canvas border border-border text-sm font-medium text-ink focus:outline-none focus:border-brand"
            />
          </div>
        </div>

        {areaChoice === "Other" && (
          <div className="space-y-1.5">
            <label
              htmlFor="custom-area"
              className="block text-xs font-semibold text-ink"
            >
              Type Your Area Name *
            </label>
            <input
              id="custom-area"
              type="text"
              required
              value={customArea}
              onChange={(e) => setCustomArea(e.target.value)}
              placeholder="e.g. Gulbahar, Ring Road, Dalazak Road"
              className="w-full px-4 py-3 rounded-xl bg-canvas border border-border text-sm font-medium text-ink focus:outline-none focus:border-brand"
            />
          </div>
        )}

        <div className="space-y-1.5">
          <label
            htmlFor="address"
            className="block text-xs font-semibold text-ink"
          >
            Street Address &amp; Nearby Landmark *
          </label>
          <input
            id="address"
            type="text"
            required
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="e.g. Street 4, near Abdara BRT Station, Peshawar"
            className="w-full px-4 py-3 rounded-xl bg-canvas border border-border text-sm font-medium text-ink focus:outline-none focus:border-brand"
          />
        </div>

        <MapPinPicker
          value={coordinates}
          focusCoords={selectedAreaObj?.coordinates || null}
          onChange={setCoordinates}
        />
      </section>

      {/* Step 3: Facilities & Short Note */}
      <section className="p-6 rounded-2xl bg-surface border border-border card-elevation space-y-5">
        <div className="flex items-center gap-2.5">
          <span className="w-6 h-6 rounded-full bg-brand text-white text-xs font-bold flex items-center justify-center">
            3
          </span>
          <h2 className="text-base font-bold text-ink">Facilities Included</h2>
        </div>

        <p className="text-xs text-ink-muted -mt-2">
          Tap everything your hostel provides.
        </p>

        <div className="flex flex-wrap gap-2">
          {COMMON_AMENITIES.map((item) => {
            const active = amenities.includes(item);
            return (
              <button
                key={item}
                type="button"
                onClick={() => toggleAmenity(item)}
                className={cn(
                  "inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold border transition-all cursor-pointer",
                  active
                    ? "bg-brand text-white border-brand"
                    : "bg-canvas text-ink-muted border-border hover:border-brand/40 hover:text-ink"
                )}
              >
                {active && <Check className="w-3.5 h-3.5" />}
                {item}
              </button>
            );
          })}
        </div>

        <div className="space-y-1.5 pt-2">
          <label
            htmlFor="description"
            className="block text-xs font-semibold text-ink"
          >
            Short Description (Optional)
          </label>
          <textarea
            id="description"
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Mention meal timings, 2-seater / 3-seater rooms, gate timings, or walking distance to UET/UoP/KMU..."
            className="w-full px-4 py-3 rounded-xl bg-canvas border border-border text-sm text-ink focus:outline-none focus:border-brand resize-y"
          />
        </div>
      </section>

      {/* Step 4: Photos */}
      <section className="p-6 rounded-2xl bg-surface border border-border card-elevation space-y-4">
        <div className="flex items-center gap-2.5">
          <span className="w-6 h-6 rounded-full bg-brand text-white text-xs font-bold flex items-center justify-center">
            4
          </span>
          <h2 className="text-base font-bold text-ink">Hostel Photos</h2>
        </div>

        <PhotoUploader images={images} onChange={setImages} maxPhotos={8} />
      </section>

      {/* Sticky Bottom Save Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-end gap-3 pt-2">
        <Link
          href="/dashboard"
          className="w-full sm:w-auto text-center px-6 py-3.5 rounded-xl border border-border text-sm font-semibold text-ink hover:bg-surface-subtle transition-colors"
        >
          Cancel
        </Link>
        <button
          type="submit"
          disabled={saving}
          className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-brand hover:bg-brand-hover text-white text-sm font-bold flex items-center justify-center gap-2 transition-all active:scale-[0.98] cursor-pointer disabled:opacity-60 shadow-sm"
        >
          {saving ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Saving...
            </>
          ) : (
            <>
              <Save className="w-4 h-4" />
              {isEditing ? "Save Changes" : "Publish Hostel"}
            </>
          )}
        </button>
      </div>
    </form>
  );
}
