import mongoose from 'mongoose';
import { unstable_cache } from 'next/cache';
import { connectDB, isDatabaseConfigured } from './db';
import Hostel from '@/models/Hostel';
import AreaSetting from '@/models/AreaSetting';
import { PESHAWAR_AREAS, getAreaBySlug, matchHostelToArea } from './areas';
import { escapeRegex, parseNumericPrice } from './utils';

const FALLBACK_API_BASE =
  process.env.NEXT_PUBLIC_API_BASE_URL || 'https://qayam.onrender.com/api';

export const CACHE_TAGS = {
  HOSTELS: 'hostels',
  AREAS: 'areas',
  hostel: (id) => `hostel-${id}`,
};

function serializeHostel(doc) {
  if (!doc) return null;
  const fallbackImage = '/images/hero-peshawar.jpg';
  const primaryImage =
    doc.image && !String(doc.image).includes('via.placeholder.com')
      ? doc.image
      : fallbackImage;

  return {
    _id: String(doc._id),
    name: doc.name || 'Unnamed Hostel',
    location: doc.location || doc.area || doc.city || 'Peshawar',
    city: doc.city || 'Peshawar',
    area: doc.area || doc.location || 'Peshawar',
    address: doc.address || '',
    description: doc.description || '',
    furnished: doc.furnished || 'Furnished',
    coordinates:
      doc.coordinates &&
      typeof doc.coordinates.lat === 'number' &&
      typeof doc.coordinates.lng === 'number'
        ? { lat: doc.coordinates.lat, lng: doc.coordinates.lng }
        : null,
    capacity: Number(doc.capacity) || 0,
    wardenName: doc.wardenName || 'Verified Warden',
    contactNumber: doc.contactNumber || '',
    price: doc.price || 'Contact for pricing',
    numericPrice: parseNumericPrice(doc.price),
    gender: doc.gender || 'All Genders',
    image: primaryImage,
    images: Array.isArray(doc.images)
      ? doc.images.filter((img) => img && !String(img).includes('via.placeholder.com'))
      : undefined,
    tag: doc.tag || '',
    amenities: Array.isArray(doc.amenities) ? doc.amenities : [],
    warden: doc.warden ? String(doc.warden) : null,
    createdAt: doc.createdAt ? new Date(doc.createdAt).toISOString() : null,
  };
}

function applyInMemoryFilters(list, filters = {}) {
  let result = [...list];

  if (filters.warden) {
    result = result.filter((h) => h.warden === String(filters.warden));
  }

  if (filters.city && filters.city !== 'all') {
    const cNeedle = filters.city.toLowerCase();
    result = result.filter((h) => h.city.toLowerCase().includes(cNeedle));
  }

  if (filters.q && filters.q.trim()) {
    const q = filters.q.toLowerCase().trim();
    result = result.filter(
      (h) =>
        h.name.toLowerCase().includes(q) ||
        h.area.toLowerCase().includes(q) ||
        h.location.toLowerCase().includes(q) ||
        h.city.toLowerCase().includes(q) ||
        h.description.toLowerCase().includes(q) ||
        h.amenities.some((a) => a.toLowerCase().includes(q))
    );
  }

  if (filters.area && filters.area !== 'all') {
    const matchedArea = PESHAWAR_AREAS.find(
      (a) =>
        a.slug === filters.area.toLowerCase() ||
        a.name.toLowerCase() === filters.area.toLowerCase()
    );
    if (matchedArea) {
      result = result.filter((h) => matchHostelToArea(h, matchedArea));
    } else {
      const needle = filters.area.toLowerCase();
      result = result.filter(
        (h) =>
          h.area.toLowerCase().includes(needle) ||
          h.location.toLowerCase().includes(needle)
      );
    }
  }

  if (filters.gender && filters.gender !== 'all') {
    const clean = filters.gender.replace(/\s*only/i, '').toLowerCase();
    result = result.filter((h) => h.gender.toLowerCase().includes(clean));
  }

  if (filters.amenity && filters.amenity !== 'all') {
    const aNeedle = filters.amenity.toLowerCase();
    result = result.filter((h) =>
      h.amenities.some((a) => a.toLowerCase().includes(aNeedle))
    );
  }

  if (filters.maxPrice) {
    const max = Number(filters.maxPrice);
    if (Number.isFinite(max) && max > 0) {
      result = result.filter((h) => h.numericPrice !== null && h.numericPrice <= max);
    }
  }

  if (filters.sort === 'price_asc') {
    result.sort((a, b) => (a.numericPrice ?? Infinity) - (b.numericPrice ?? Infinity));
  } else if (filters.sort === 'price_desc') {
    result.sort((a, b) => (b.numericPrice ?? 0) - (a.numericPrice ?? 0));
  } else {
    result.sort((a, b) => {
      const tA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
      const tB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
      return tB - tA;
    });
  }

  return result;
}

async function fetchFallbackHostels() {
  try {
    const res = await fetch(`${FALLBACK_API_BASE}/hostels`, {
      next: { revalidate: 120, tags: [CACHE_TAGS.HOSTELS] },
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) return [];
    const json = await res.json();
    if (!json.success || !Array.isArray(json.data)) return [];
    return json.data.map((doc) => {
      const serialized = serializeHostel(doc);
      delete serialized.images;
      return serialized;
    });
  } catch {
    return [];
  }
}

// Official Next.js Data Cache for all public hostel listings (5 min TTL, instant tag invalidation)
const fetchAllHostelsCached = unstable_cache(
  async () => {
    if (isDatabaseConfigured()) {
      try {
        await connectDB();
        const rawDocs = await Hostel.find({})
          .select('-images')
          .sort({ createdAt: -1 })
          .lean();
        return {
          items: rawDocs.map(serializeHostel),
          source: 'mongodb',
        };
      } catch (err) {
        console.error('[fetchAllHostelsCached] MongoDB error:', err.message);
      }
    }
    return {
      items: await fetchFallbackHostels(),
      source: 'fallback-api',
    };
  },
  ['qayam-all-hostels-v1'],
  { revalidate: 300, tags: [CACHE_TAGS.HOSTELS] }
);

// Official Next.js Data Cache for Peshawar area photo overrides
const fetchAreaOverridesCached = unstable_cache(
  async () => {
    if (!isDatabaseConfigured()) return {};
    try {
      await connectDB();
      const docs = await AreaSetting.find({}).lean();
      const map = {};
      for (const d of docs) {
        map[d.slug] = {
          image: d.image,
          tagline: d.tagline || '',
        };
      }
      return map;
    } catch {
      return {};
    }
  },
  ['qayam-area-overrides-v1'],
  { revalidate: 300, tags: [CACHE_TAGS.AREAS] }
);

function buildAreaSummaries(hostels, overrides) {
  return PESHAWAR_AREAS.map((area) => {
    const matched = hostels.filter((h) => matchHostelToArea(h, area));
    const prices = matched
      .map((h) => h.numericPrice)
      .filter((p) => typeof p === 'number' && p > 0);
    const minPrice = prices.length ? Math.min(...prices) : null;
    const custom = overrides[area.slug];
    return {
      ...area,
      defaultImage: area.image,
      image: custom?.image || area.image,
      tagline: custom?.tagline || area.tagline,
      hasCustomPhoto: Boolean(custom?.image),
      count: matched.length,
      minPrice,
    };
  });
}

// Single cached pass for Home page (eliminates duplicate DB queries)
export async function getHomePageData() {
  const [{ items: hostels, source }, overrides] = await Promise.all([
    fetchAllHostelsCached(),
    fetchAreaOverridesCached(),
  ]);
  const areaSummaries = buildAreaSummaries(hostels, overrides);
  return { hostels, areaSummaries, source };
}

export async function getHostels(filters = {}) {
  const page = Math.max(1, Number(filters.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(filters.limit) || 24));

  // Warden dashboard queries bypass public cache so edits appear immediately
  if (filters.warden && isDatabaseConfigured() && mongoose.Types.ObjectId.isValid(filters.warden)) {
    try {
      await connectDB();
      const query = { warden: filters.warden };
      if (filters.q && filters.q.trim()) {
        const qRegex = escapeRegex(filters.q.trim());
        query.$or = [
          { name: { $regex: qRegex, $options: 'i' } },
          { area: { $regex: qRegex, $options: 'i' } },
        ];
      }
      const rawDocs = await Hostel.find(query)
        .select('-images')
        .sort({ createdAt: -1 })
        .lean();
      const items = rawDocs.map(serializeHostel);
      const start = (page - 1) * limit;
      return {
        hostels: items.slice(start, start + limit),
        total: items.length,
        page,
        totalPages: Math.max(1, Math.ceil(items.length / limit)),
        source: 'mongodb',
      };
    } catch (err) {
      console.error('[getHostels:warden] MongoDB error:', err.message);
    }
  }

  // Public listings read from Next.js Data Cache (sub-5ms on cache hit)
  const { items: allHostels, source } = await fetchAllHostelsCached();
  const filtered = applyInMemoryFilters(allHostels, filters);
  const total = filtered.length;
  const start = (page - 1) * limit;

  return {
    hostels: filtered.slice(start, start + limit),
    total,
    page,
    totalPages: Math.max(1, Math.ceil(total / limit)),
    source,
  };
}

export async function getHostelById(id) {
  if (!id) return null;

  const getCachedDetail = unstable_cache(
    async () => {
      if (isDatabaseConfigured() && mongoose.Types.ObjectId.isValid(id)) {
        try {
          await connectDB();
          const doc = await Hostel.findById(id).lean();
          if (doc) return serializeHostel(doc);
        } catch (err) {
          console.error('[getHostelById] MongoDB error:', err.message);
        }
      }

      try {
        const res = await fetch(`${FALLBACK_API_BASE}/hostels/${encodeURIComponent(id)}`, {
          next: { revalidate: 120 },
          signal: AbortSignal.timeout(5000),
        });
        if (!res.ok) return null;
        const json = await res.json();
        if (!json.success || !json.data) return null;
        return serializeHostel(json.data);
      } catch {
        return null;
      }
    },
    ['qayam-hostel-detail-v1', String(id)],
    { revalidate: 300, tags: [CACHE_TAGS.HOSTELS, CACHE_TAGS.hostel(id)] }
  );

  return getCachedDetail();
}

export async function getAreaWithOverride(slug) {
  const base = getAreaBySlug(slug);
  if (!base) return null;
  const overrides = await fetchAreaOverridesCached();
  const custom = overrides[slug];
  if (!custom) return { ...base, hasCustomPhoto: false };
  return {
    ...base,
    image: custom.image || base.image,
    tagline: custom.tagline || base.tagline,
    hasCustomPhoto: Boolean(custom.image),
  };
}

export async function getAreaSummaries() {
  const [{ items: hostels }, overrides] = await Promise.all([
    fetchAllHostelsCached(),
    fetchAreaOverridesCached(),
  ]);
  return buildAreaSummaries(hostels, overrides);
}

export async function getSitemapHostels() {
  const { items } = await fetchAllHostelsCached();
  return items.map((h) => ({
    id: h._id,
    lastModified: h.createdAt ? new Date(h.createdAt) : new Date(),
  }));
}
