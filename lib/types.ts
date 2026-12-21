export interface Coordinates {
  lat: number;
  lng: number;
}

export interface HostelDTO {
  _id: string;
  name: string;
  location: string;
  city: string;
  area: string;
  address: string;
  description: string;
  furnished: string;
  coordinates: Coordinates | null;
  capacity: number;
  wardenName: string;
  contactNumber: string;
  price: string;
  numericPrice: number | null;
  gender: string;
  image: string;
  images?: string[];
  tag: string;
  amenities: string[];
  warden: string | null;
  createdAt: string | null;
}

export interface WardenDTO {
  _id: string;
  name: string;
  email: string;
  createdAt?: string | null;
}

export interface PeshawarArea {
  slug: string;
  name: string;
  matchTerms: string[];
  tagline: string;
  badge: string;
  universities: string[];
  typicalRent: string;
  coordinates: Coordinates;
  image: string;
  seoTitle: string;
  seoDescription: string;
}

export interface AreaSummary extends PeshawarArea {
  defaultImage: string;
  hasCustomPhoto: boolean;
  count: number;
  minPrice: number | null;
}

export interface HostelFilters {
  q?: string;
  city?: string;
  area?: string;
  gender?: string;
  amenity?: string;
  maxPrice?: string | number;
  warden?: string;
  sort?: string;
  page?: string | number;
  limit?: string | number;
}
