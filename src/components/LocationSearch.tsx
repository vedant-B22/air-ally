import React, { useState, useEffect, useRef } from "react";
import { GeocodedLocation } from "@/lib/aqi/geocoding";
import { Language, translations } from "@/lib/i18n/translations";

interface LocationSearchProps {
  currentCity: string;
  onSelectLocation: (loc: { name: string; lat: number; lon: number; country: string }) => void;
  currentLang: Language;
}

const POPULAR_CHIPS = [
  { name: "Delhi", lat: 28.6139, lon: 77.209, country: "India" },
  { name: "Mumbai", lat: 19.076, lon: 72.8777, country: "India" },
  { name: "Kolkata", lat: 22.5726, lon: 88.3639, country: "India" },
  { name: "Lahore", lat: 31.5204, lon: 74.3587, country: "Pakistan" },
];

export const LocationSearch: React.FC<LocationSearchProps> = ({
  currentCity,
  onSelectLocation,
  currentLang,
}) => {
  const t = translations[currentLang];
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<GeocodedLocation[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [geoStatus, setGeoStatus] = useState<string | null>(null);

  const containerRef = useRef<HTMLDivElement>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  // Close dropdown on outside click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Debounced search
  useEffect(() => {
    if (query.trim().length < 2) {
      setResults([]);
      setIsLoading(false);
      return;
    }

    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    const controller = new AbortController();
    abortControllerRef.current = controller;

    const timer = setTimeout(async () => {
      setIsLoading(true);
      try {
        const res = await fetch(`/api/geocode?q=${encodeURIComponent(query.trim())}`, {
          signal: controller.signal,
        });
        if (res.ok) {
          const data = await res.json();
          setResults(data.locations || []);
          setIsOpen(true);
        }
      } catch (err) {
        if ((err as Error)?.name !== "AbortError") {
          console.warn("Geocode query failed:", err);
        }
      } finally {
        setIsLoading(false);
      }
    }, 280);

    return () => clearTimeout(timer);
  }, [query]);

  // Geolocation handler with graceful permission denial
  const handleUseMyLocation = () => {
    if (!navigator.geolocation) {
      setGeoStatus("Geolocation is not supported by your browser.");
      return;
    }

    setGeoStatus(t.detectingLocation);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setGeoStatus(null);
        onSelectLocation({
          name: "My Location",
          lat: pos.coords.latitude,
          lon: pos.coords.longitude,
          country: "Local",
        });
      },
      (err) => {
        console.warn("Geolocation denied or unavailable:", err.message);
        setGeoStatus(t.locationDenied);
        setTimeout(() => setGeoStatus(null), 4000);
      },
      { timeout: 8000, enableHighAccuracy: false }
    );
  };

  return (
    <div className="w-full flex flex-col gap-3" ref={containerRef}>
      <div className="flex flex-col sm:flex-row gap-2.5 items-stretch sm:items-center">
        {/* Search Input */}
        <div className="relative flex-1">
          <label htmlFor="city-search" className="sr-only">
            {t.citySearchPlaceholder}
          </label>
          <div className="relative">
            <span
              className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400"
              aria-hidden="true"
            >
              📍
            </span>
            <input
              id="city-search"
              type="text"
              role="combobox"
              aria-expanded={isOpen}
              aria-autocomplete="list"
              aria-controls="city-search-results"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setIsOpen(true);
              }}
              placeholder={`${t.citySearchPlaceholder} (Current: ${currentCity})`}
              className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 shadow-xs"
            />
            {isLoading && (
              <span
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-xs text-slate-400"
                aria-hidden="true"
              >
                ⏳
              </span>
            )}
          </div>

          {/* Autocomplete Dropdown */}
          {isOpen && results.length > 0 && (
            <ul
              id="city-search-results"
              role="listbox"
              className="absolute z-50 mt-1 w-full rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-lg max-h-60 overflow-auto py-1 text-sm focus:outline-none"
            >
              {results.map((item) => (
                <li
                  key={item.id}
                  role="option"
                  aria-selected={false}
                  onClick={() => {
                    onSelectLocation({
                      name: item.name,
                      lat: item.latitude,
                      lon: item.longitude,
                      country: item.country,
                    });
                    setQuery("");
                    setIsOpen(false);
                  }}
                  className="px-4 py-2.5 hover:bg-teal-50 dark:hover:bg-slate-700 cursor-pointer flex items-center justify-between transition-colors text-slate-800 dark:text-slate-100"
                >
                  <span className="font-medium">{item.name}</span>
                  <span className="text-xs text-slate-400">
                    {item.admin1 ? `${item.admin1}, ` : ""}
                    {item.country}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Use My Location Button */}
        <button
          type="button"
          onClick={handleUseMyLocation}
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-sm font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-teal-500 whitespace-nowrap min-h-[44px]"
          aria-label={t.useMyLocation}
        >
          <span aria-hidden="true">🎯</span>
          <span>{t.useMyLocation}</span>
        </button>
      </div>

      {/* Geolocation Status Alert */}
      {geoStatus && (
        <div
          role="status"
          aria-live="polite"
          className="text-xs px-3 py-1.5 rounded-lg bg-amber-50 dark:bg-amber-950/50 text-amber-800 dark:text-amber-200 border border-amber-200 dark:border-amber-900"
        >
          {geoStatus}
        </div>
      )}

      {/* Quick City Chips */}
      <div className="flex items-center gap-1.5 flex-wrap">
        <span className="text-xs text-slate-400 font-medium mr-1">Popular:</span>
        {POPULAR_CHIPS.map((chip) => (
          <button
            key={chip.name}
            type="button"
            onClick={() => onSelectLocation(chip)}
            className={`px-2.5 py-1 text-xs rounded-lg border transition-all ${
              currentCity.toLowerCase() === chip.name.toLowerCase()
                ? "border-teal-500 bg-teal-50 dark:bg-teal-950/40 text-teal-700 dark:text-teal-300 font-semibold"
                : "border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/80 text-slate-600 dark:text-slate-400 hover:border-slate-300"
            }`}
          >
            {chip.name}
          </button>
        ))}
      </div>
    </div>
  );
};
