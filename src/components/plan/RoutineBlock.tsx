import React from "react";
import { DailyRoutineStep } from "@/types";

interface RoutineBlockProps {
  step: DailyRoutineStep;
}

export const RoutineBlock: React.FC<RoutineBlockProps> = ({ step }) => {
  const timeIcon =
    step.timeBlock === "morning" ? "🌅" : step.timeBlock === "afternoon" ? "☀️" : "🌙";

  return (
    <div className="rounded-xl p-4 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 flex flex-col justify-between gap-3">
      <div>
        <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-700 pb-2">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 flex items-center gap-1">
            <span>{timeIcon}</span>
            <span>{step.timeBlock}</span>
          </span>
          {step.avoidWindow && (
            <span className="text-[10px] text-red-600 dark:text-red-400 font-semibold">
              Avoid: {step.avoidWindow}
            </span>
          )}
          {step.recommendedWindow && (
            <span className="text-[10px] text-teal-600 dark:text-teal-400 font-semibold">
              Best: {step.recommendedWindow}
            </span>
          )}
        </div>

        <h4 className="text-xs font-bold text-slate-900 dark:text-white mt-2">
          {step.headline}
        </h4>

        <ul className="mt-2 space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
          {step.actions.map((act: string, i: number) => (
            <li key={i} className="flex items-start gap-1.5">
              <span className="text-teal-600 dark:text-teal-400 font-bold">•</span>
              <span>{act}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="pt-2 border-t border-slate-200 dark:border-slate-700 text-[11px] text-slate-500 dark:text-slate-400">
        <strong className="text-slate-700 dark:text-slate-300">Commute tip:</strong>{" "}
        {step.commuteGuidance}
      </div>
    </div>
  );
};
