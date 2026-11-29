import React, { useState, useEffect, useRef } from "react";
import { GeocodedLocation } from "@/lib/aqi/geocoding";
import { Language, translations } from "@/lib/i18n/translations";
import { CityChips, CityChipItem } from "./location/CityChips";
import { logger } from "@/lib/logger";

interface LocationSearchProps {
  currentCity: string;
  onSelectLocation: (loc: { name: string; lat: number; lon: number; country: string }) => void;
  currentLang: Language;
}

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
  const [activeIndex, setActiveIndex] = useState(-1);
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
      setActiveIndex(-1);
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
          setActiveIndex(-1);
          setIsOpen(true);
        }
      } catch (err) {
        if ((err as Error)?.name !== "AbortError") {
          logger.warn("Geocode query failed", err);
        }
      } finally {
        setIsLoading(false);
      }
    }, 280);

    return () => clearTimeout(timer);
  }, [query]);

  const selectLocationItem = (item: GeocodedLocation) => {
    onSelectLocation({
      name: item.name,
      lat: item.latitude,
      lon: item.longitude,
      country: item.country,
    });
    setQuery("");
    setIsOpen(false);
    setActiveIndex(-1);
  };

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    const len = results.length;
    if (e.key === "Escape") {
      if (isOpen) {
        e.preventDefault();
        setIsOpen(false);
        setActiveIndex(-1);
      }
      return;
    }
    if (!isOpen || !len) {
      if (e.key === "ArrowDown" && len) {
        e.preventDefault();
        setIsOpen(true);
        setActiveIndex(0);
      }
      return;
    }
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((p) => (p + 1) % len);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((p) => (p <= 0 ? len - 1 : p - 1));
    } else if (e.key === "Home") {
      e.preventDefault();
      setActiveIndex(0);
    } else if (e.key === "End") {
      e.preventDefault();
      setActiveIndex(len - 1);
    } else if (e.key === "Enter" && activeIndex >= 0 && results[activeIndex]) {
      e.preventDefault();
      selectLocationItem(results[activeIndex]);
    }
  };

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
        logger.warn("Geolocation denied or unavailable", err);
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
              aria-expanded={isOpen && results.length > 0}
              aria-autocomplete="list"
              aria-controls="city-search-results"
              aria-activedescendant={
                isOpen && activeIndex >= 0 && results[activeIndex]
                  ? `city-option-${activeIndex}`
                  : undefined
              }
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setIsOpen(true);
              }}
              onKeyDown={handleInputKeyDown}
              placeholder={`${t.citySearchPlaceholder} (Current: ${currentCity})`}
              className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 shadow-xs"
            />
            {isLoading && (
              <span
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-xs text-slate-600 dark:text-slate-300"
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
              aria-label="City search results"
              className="absolute z-50 mt-1 w-full rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-lg max-h-60 overflow-auto py-1 text-sm focus:outline-none"
            >
              {results.map((item, index) => {
                const isSelected = index === activeIndex;
                return (
                  <li
                    key={item.id}
                    id={`city-option-${index}`}
                    role="option"
                    aria-selected={isSelected}
                    onMouseEnter={() => setActiveIndex(index)}
                    onClick={() => selectLocationItem(item)}
                    className={`px-4 py-2.5 cursor-pointer flex items-center justify-between transition-colors text-slate-800 dark:text-slate-100 ${
                      isSelected
                        ? "bg-teal-50 dark:bg-slate-700"
                        : "hover:bg-teal-50 dark:hover:bg-slate-700"
                    }`}
                  >
                    <span className="font-medium">{item.name}</span>
                    <span className="text-xs text-slate-600 dark:text-slate-300">
                      {item.admin1 ? `${item.admin1}, ` : ""}
                      {item.country}
                    </span>
                  </li>
                );
              })}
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
      <CityChips
        currentCity={currentCity}
        onSelect={(chip: CityChipItem) => onSelectLocation(chip)}
      />
    </div>
  );
};
