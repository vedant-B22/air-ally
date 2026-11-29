import React from "react";
import { LifestyleProfile } from "@/types";

interface HouseholdSectionProps {
  household: LifestyleProfile["household"];
  onToggle: (key: keyof LifestyleProfile["household"]) => void;
  title: string;
  optionsLang?: string;
}

const HOUSEHOLD_MEMBERS: Array<{
  key: keyof LifestyleProfile["household"];
  label: string;
}> = [
  { key: "hasChildren", label: "👶 Children (<12 yrs)" },
  { key: "hasElderly", label: "👵 Elderly (>65 yrs)" },
  { key: "hasRespiratory", label: "🫁 Asthma / Respiratory" },
  { key: "hasPregnant", label: "🤰 Expectant Mothers" },
  { key: "hasPets", label: "🐾 Pets" },
];

export const HouseholdSection: React.FC<HouseholdSectionProps> = ({
  household,
  onToggle,
  title,
  optionsLang,
}) => {
  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
        {title}
      </legend>
      <div lang={optionsLang} className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 mt-1">
        {HOUSEHOLD_MEMBERS.map(({ key, label }) => {
          const isChecked = household[key];
          return (
            <label
              key={key}
              className={`flex items-center gap-2.5 p-3 rounded-xl border cursor-pointer text-xs font-medium transition-all min-h-[44px] ${
                isChecked
                  ? "bg-teal-50 dark:bg-teal-950/40 border-teal-500 text-teal-900 dark:text-teal-200 shadow-xs"
                  : "bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-slate-300"
              }`}
            >
              <input
                type="checkbox"
                checked={isChecked}
                onChange={() => onToggle(key)}
                className="rounded text-teal-600 focus:ring-teal-500 h-4 w-4 border-slate-300"
              />
              <span>{label}</span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
};
