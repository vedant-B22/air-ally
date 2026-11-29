import React from "react";
import { CommuteMode, WorkStyle } from "@/types";

interface CommuteSectionProps {
  commuteMode: CommuteMode;
  workStyle: WorkStyle;
  onCommuteChange: (mode: CommuteMode) => void;
  onWorkStyleChange: (style: WorkStyle) => void;
  commuteLabel: string;
  workStyleLabel: string;
  optionsLang?: string;
}

export const CommuteSection: React.FC<CommuteSectionProps> = ({
  commuteMode,
  workStyle,
  onCommuteChange,
  onWorkStyleChange,
  commuteLabel,
  workStyleLabel,
  optionsLang,
}) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      <div>
        <label
          htmlFor="commute-mode-select"
          className="text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider block mb-1.5"
        >
          {commuteLabel}
        </label>
        <select
          id="commute-mode-select"
          lang={optionsLang}
          value={commuteMode}
          onChange={(e) => onCommuteChange(e.target.value as CommuteMode)}
          className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs font-medium focus:ring-2 focus:ring-teal-500 focus:outline-none min-h-[44px]"
        >
          <option value="two_wheeler">🛵 Motorcycle / Scooter (Open air)</option>
          <option value="walk">🚶 Walking</option>
          <option value="bike">🚲 Bicycle</option>
          <option value="bus">🚌 Public Bus</option>
          <option value="metro">🚇 Metro / Train (Enclosed)</option>
          <option value="car">🚗 Car / Taxi</option>
        </select>
      </div>

      <div>
        <label
          htmlFor="work-style-select"
          className="text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider block mb-1.5"
        >
          {workStyleLabel}
        </label>
        <select
          id="work-style-select"
          lang={optionsLang}
          value={workStyle}
          onChange={(e) => onWorkStyleChange(e.target.value as WorkStyle)}
          className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs font-medium focus:ring-2 focus:ring-teal-500 focus:outline-none min-h-[44px]"
        >
          <option value="office">🏢 Indoor Office</option>
          <option value="wfh">🏠 Work from Home (WFH)</option>
          <option value="outdoor">👷 Outdoor Worker / Field Operations</option>
        </select>
      </div>
    </div>
  );
};
