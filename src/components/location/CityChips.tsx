import React from "react";

export interface CityChipItem {
  name: string;
  lat: number;
  lon: number;
  country: string;
}

export const POPULAR_CHIPS: CityChipItem[] = [
  { name: "Delhi", lat: 28.6139, lon: 77.209, country: "India" },
  { name: "Mumbai", lat: 19.076, lon: 72.8777, country: "India" },
  { name: "Kolkata", lat: 22.5726, lon: 88.3639, country: "India" },
  { name: "Lahore", lat: 31.5204, lon: 74.3587, country: "Pakistan" },
];

interface CityChipsProps {
  currentCity: string;
  onSelect: (loc: CityChipItem) => void;
}

export const CityChips: React.FC<CityChipsProps> = ({ currentCity, onSelect }) => {
  return (
    <div className="flex items-center gap-1.5 flex-wrap">
      <span className="text-xs text-slate-600 dark:text-slate-300 font-medium mr-1">Popular:</span>
      {POPULAR_CHIPS.map((chip) => (
        <button
          key={chip.name}
          type="button"
          onClick={() => onSelect(chip)}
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
  );
};
