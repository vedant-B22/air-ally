import React from "react";
import { SustainableAlternativeItem } from "@/types";

interface SustainableAltCardProps {
  alt: SustainableAlternativeItem;
}

export const SustainableAltCard: React.FC<SustainableAltCardProps> = ({ alt }) => {
  return (
    <div className="rounded-xl p-4 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 flex flex-col justify-between gap-3">
      <div>
        <span className="text-[10px] font-bold text-teal-700 dark:text-teal-400 uppercase tracking-wider block">
          {alt.domain.replace("_", " ")}
        </span>
        <h4 className="text-xs font-bold text-slate-900 dark:text-white mt-1">
          {alt.title}
        </h4>
        <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">
          {alt.action}
        </p>
      </div>

      <div className="pt-2 border-t border-slate-200 dark:border-slate-700 text-[11px] space-y-1">
        <div className="text-emerald-700 dark:text-emerald-400 font-semibold">
          🍃 {alt.co2SavedPerWeek}
        </div>
        <div className="text-slate-500 dark:text-slate-400">
          🛡️ {alt.exposureBenefit}
        </div>
      </div>
    </div>
  );
};
