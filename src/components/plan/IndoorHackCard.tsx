import React from "react";
import { IndoorHackItem } from "@/types";

interface IndoorHackCardProps {
  hack: IndoorHackItem;
}

export const IndoorHackCard: React.FC<IndoorHackCardProps> = ({ hack }) => {
  return (
    <div className="rounded-xl p-4 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 flex flex-col justify-between gap-3">
      <div>
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wider bg-slate-200 dark:bg-slate-700 text-slate-800 dark:text-slate-200">
            Cost: {hack.cost}
          </span>
          <span className="text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wider bg-teal-100 text-teal-800 dark:bg-teal-950 dark:text-teal-300">
            Impact: {hack.effectiveness}
          </span>
        </div>

        <h4 className="text-xs font-bold text-slate-900 dark:text-white mt-2">
          {hack.title}
        </h4>

        <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">
          {hack.description}
        </p>
      </div>

      <div className="pt-2 border-t border-slate-200 dark:border-slate-700 text-[11px] bg-teal-50/50 dark:bg-teal-950/20 p-2 rounded-lg text-teal-950 dark:text-teal-200">
        <span className="font-semibold block mb-0.5">🔬 Why this works:</span>
        {hack.scientificTruth}
      </div>
    </div>
  );
};
