'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Search, MapPin, Users } from 'lucide-react';
import { PESHAWAR_AREAS } from '@/lib/areas';

export default function HeroSearch({ initialQuery = '', initialArea = 'all', initialGender = 'all' }) {
  const router = useRouter();
  const [query, setQuery] = useState(initialQuery);
  const [area, setArea] = useState(initialArea);
  const [gender, setGender] = useState(initialGender);

  const handleSubmit = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (query.trim()) params.set('q', query.trim());
    if (area && area !== 'all') params.set('area', area);
    if (gender && gender !== 'all') params.set('gender', gender);
    const qs = params.toString();
    router.push(qs ? `/?${qs}#listings` : '/#listings');
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="w-full max-w-3xl bg-surface rounded-2xl sm:rounded-full p-2 shadow-xl shadow-black/15 border border-white/80 flex flex-col sm:flex-row items-stretch sm:items-center gap-1.5"
    >
      {/* Search Input */}
      <div className="flex-1 flex items-center gap-2.5 px-4 py-2.5 sm:py-2">
        <Search className="w-4 h-4 text-ink-subtle shrink-0" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Hostel name, university, or road..."
          aria-label="Search hostels in Peshawar"
          className="w-full bg-transparent text-sm font-medium text-ink placeholder:text-ink-subtle focus:outline-none"
        />
      </div>

      <div className="hidden sm:block h-7 w-px bg-border" />

      {/* Peshawar Area */}
      <div className="flex items-center gap-2 px-4 py-2.5 sm:py-2 sm:w-44">
        <MapPin className="w-4 h-4 text-brand shrink-0" />
        <select
          value={area}
          onChange={(e) => setArea(e.target.value)}
          aria-label="Peshawar area"
          className="w-full bg-transparent text-sm font-medium text-ink focus:outline-none cursor-pointer"
        >
          <option value="all">All Peshawar</option>
          {PESHAWAR_AREAS.map((a) => (
            <option key={a.slug} value={a.slug}>
              {a.name}
            </option>
          ))}
        </select>
      </div>

      <div className="hidden sm:block h-7 w-px bg-border" />

      {/* Gender */}
      <div className="flex items-center gap-2 px-4 py-2.5 sm:py-2 sm:w-36">
        <Users className="w-4 h-4 text-brand shrink-0" />
        <select
          value={gender}
          onChange={(e) => setGender(e.target.value)}
          aria-label="Hostel type"
          className="w-full bg-transparent text-sm font-medium text-ink focus:outline-none cursor-pointer"
        >
          <option value="all">Boys & Girls</option>
          <option value="Boys">Boys Only</option>
          <option value="Girls">Girls Only</option>
        </select>
      </div>

      {/* Submit */}
      <button
        type="submit"
        className="px-6 py-3 sm:py-2.5 rounded-xl sm:rounded-full bg-brand hover:bg-brand-hover text-white text-sm font-semibold transition-all duration-200 active:scale-[0.98] cursor-pointer shrink-0"
      >
        Search
      </button>
    </form>
  );
}
