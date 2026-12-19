import mongoose from 'mongoose';
import { connectDB, isDatabaseConfigured } from './db';
import Hostel from '@/models/Hostel';
import AreaSetting from '@/models/AreaSetting';
import { PESHAWAR_AREAS, getAreaBySlug, matchHostelToArea } from './areas';
import { escapeRegex, parseNumericPrice } from './utils';

const FALLBACK_API_BASE =
  process.env.NEXT_PUBLIC_API_BASE_URL || 'https://qayam.onrender.com/api';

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

  if (filters.q) {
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
      next: { revalidate: 60 },
      signal: AbortSignal.timeout(6000),
    });
    if (!res.ok) return [];
    const json = await res.json();
    if (!json.success || !Array.isArray(json.data)) return [];
    return json.data.map((doc) => {
      const serialized = serializeHostel(doc);
      // Drop gallery array on list views to keep payloads fast
      delete serialized.images;
      return serialized;
    });
  } catch {
    return [];
  }
}

export async function getHostels(filters = {}) {
  const page = Math.max(1, Number(filters.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(filters.limit) || 24));

  if (isDatabaseConfigured()) {
    try {
      await connectDB();
      const query = {};

      if (filters.city && filters.city !== 'all') {
        query.city = { $regex: escapeRegex(filters.city), $options: 'i' };
      }

      if (filters.gender && filters.gender !== 'all') {
        const cleanGender = escapeRegex(filters.gender.replace(/\s*only/i, '').trim());
        query.gender = { $regex: cleanGender, $options: 'i' };
      }

      if (filters.warden && mongoose.Types.ObjectId.isValid(filters.warden)) {
        query.warden = filters.warden;
      }

      if (filters.amenity && filters.amenity !== 'all') {
        query.amenities = { $regex: escapeRegex(filters.amenity), $options: 'i' };
      }

      if (filters.area && filters.area !== 'all') {
        const matchedArea = PESHAWAR_AREAS.find(
          (a) =>
            a.slug === filters.area.toLowerCase() ||
            a.name.toLowerCase() === filters.area.toLowerCase()
        );
        const terms = matchedArea ? matchedArea.matchTerms : [filters.area];
        const regexStr = terms.map(escapeRegex).join('|');
        query.$or = [
          { area: { $regex: regexStr, $options: 'i' } },
          { location: { $regex: regexStr, $options: 'i' } },
          { address: { $regex: regexStr, $options: 'i' } },
        ];
      }

      if (filters.q && filters.q.trim()) {
        const qRegex = escapeRegex(filters.q.trim());
        const qOr = [
          { name: { $regex: qRegex, $options: 'i' } },
          { area: { $regex: qRegex, $options: 'i' } },
          { location: { $regex: qRegex, $options: 'i' } },
          { city: { $regex: qRegex, $options: 'i' } },
          { description: { $regex: qRegex, $options: 'i' } },
          { amenities: { $regex: qRegex, $options: 'i' } },
        ];
        if (query.$or) {
          query.$and = [{ $or: query.$or }, { $or: qOr }];
          delete query.$or;
        } else {
          query.$or = qOr;
        }
      }

      // Exclude heavy base64 images array on list queries for fast processing
      const rawDocs = await Hostel.find(query)
        .select('-images')
        .sort({ createdAt: -1 })
        .lean();

      let items = rawDocs.map(serializeHostel);

      if (filters.maxPrice) {
        const max = Number(filters.maxPrice);
        if (Number.isFinite(max) && max > 0) {
          items = items.filter((h) => h.numericPrice !== null && h.numericPrice <= max);
        }
      }

      if (filters.sort === 'price_asc') {
        items.sort((a, b) => (a.numericPrice ?? Infinity) - (b.numericPrice ?? Infinity));
      } else if (filters.sort === 'price_desc') {
        items.sort((a, b) => (b.numericPrice ?? 0) - (a.numericPrice ?? 0));
      }

      const total = items.length;
      const start = (page - 1) * limit;
      const paginated = items.slice(start, start + limit);

      return {
        hostels: paginated,
        total,
        page,
        totalPages: Math.max(1, Math.ceil(total / limit)),
        source: 'mongodb',
      };
    } catch (err) {
      console.error('[getHostels] MongoDB query failed, falling back to API:', err.message);
    }
  }

  const fallbackAll = await fetchFallbackHostels();
  const filtered = applyInMemoryFilters(fallbackAll, filters);
  const total = filtered.length;
  const start = (page - 1) * limit;

  return {
    hostels: filtered.slice(start, start + limit),
    total,
    page,
    totalPages: Math.max(1, Math.ceil(total / limit)),
    source: 'fallback-api',
  };
}

export async function getHostelById(id) {
  if (!id) return null;

  if (isDatabaseConfigured() && mongoose.Types.ObjectId.isValid(id)) {
    try {
      await connectDB();
      const doc = await Hostel.findById(id).lean();
      if (doc) return serializeHostel(doc);
    } catch (err) {
      console.error('[getHostelById] MongoDB query failed:', err.message);
    }
  }

  try {
    const res = await fetch(`${FALLBACK_API_BASE}/hostels/${encodeURIComponent(id)}`, {
      next: { revalidate: 60 },
      signal: AbortSignal.timeout(6000),
    });
    if (!res.ok) return null;
    const json = await res.json();
    if (!json.success || !json.data) return null;
    return serializeHostel(json.data);
  } catch {
    return null;
  }
}

async function getAreaOverridesMap() {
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
}

export async function getAreaWithOverride(slug) {
  const base = getAreaBySlug(slug);
  if (!base) return null;
  const overrides = await getAreaOverridesMap();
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
  const [{ hostels }, overrides] = await Promise.all([
    getHostels({ limit: 100 }),
    getAreaOverridesMap(),
  ]);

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

export async function getSitemapHostels() {
  if (isDatabaseConfigured()) {
    try {
      await connectDB();
      const docs = await Hostel.find({}).select('_id createdAt').lean();
      return docs.map((d) => ({
        id: String(d._id),
        lastModified: d.createdAt ? new Date(d.createdAt) : new Date(),
      }));
    } catch {
      // fall through
    }
  }

  const fallback = await fetchFallbackHostels();
  return fallback.map((h) => ({
    id: h._id,
    lastModified: h.createdAt ? new Date(h.createdAt) : new Date(),
  }));
}
