import React from "react";
import { ActionItem } from "@/types";
import { Language, translations } from "@/lib/i18n/translations";

interface ExposureScoreMeterProps {
  baselineScore: number; // 0-100
  currentScore: number; // 0-100 after toggles
  committedActionIds: string[];
  allActions: ActionItem[];
  onToggleAction: (actionId: string) => void;
  currentLang: Language;
}

export const ExposureScoreMeter: React.FC<ExposureScoreMeterProps> = ({
  baselineScore,
  currentScore,
  committedActionIds,
  allActions,
  onToggleAction,
  currentLang,
}) => {
  const t = translations[currentLang];

  const reductionPercentage = Math.max(
    0,
    Math.round(((baselineScore - currentScore) / (baselineScore || 1)) * 100)
  );

  return (
    <section
      aria-labelledby="exposure-score-heading"
      className="w-full rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm p-5 sm:p-6 flex flex-col gap-6"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
        <div>
          <h2 id="exposure-score-heading" className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <span>🛡️</span> {t.exposureMeterTitle}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Interactive before vs after meter. Toggle actions below to simulate your personalized risk mitigation.
          </p>
        </div>
        <span className="text-xs px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-medium">
          Calculated Exposure Model
        </span>
      </div>

      {/* Before vs After Gauge Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Baseline Risk Card */}
        <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 flex flex-col justify-between">
          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
            {t.baselineExposure}
          </span>
          <div className="my-2 flex items-baseline gap-1">
            <span className="text-3xl font-black text-rose-600 dark:text-rose-400">
              {baselineScore}
            </span>
            <span className="text-xs text-slate-600 dark:text-slate-300">/ 100</span>
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            Unprotected daily particulate exposure level under current ambient smog.
          </p>
        </div>

        {/* Current Score Card */}
        <div className="p-4 rounded-xl bg-teal-50/80 dark:bg-teal-950/40 border border-teal-200 dark:border-teal-800 flex flex-col justify-between">
          <span className="text-xs font-semibold text-teal-800 dark:text-teal-300 uppercase tracking-wider">
            {t.afterCommitments}
          </span>
          <div className="my-2 flex items-baseline gap-1">
            <span className="text-3xl font-black text-teal-700 dark:text-teal-300">
              {currentScore}
            </span>
            <span className="text-xs text-teal-600/70 dark:text-teal-400">/ 100</span>
          </div>
          <p className="text-[11px] text-teal-800/80 dark:text-teal-300">
            Estimated residual exposure with your committed protective actions active.
          </p>
        </div>

        {/* Total Reduction Badge */}
        <div className="p-4 rounded-xl bg-gradient-to-br from-teal-600 to-sky-600 text-white flex flex-col justify-between shadow-xs">
          <span className="text-xs font-semibold uppercase tracking-wider text-teal-100">
            {t.exposureReduction}
          </span>
          <div className="my-2">
            <span className="text-3xl sm:text-4xl font-black">
              -{reductionPercentage}%
            </span>
          </div>
          <p className="text-[11px] text-teal-100/90">
            {committedActionIds.length} protective measure{committedActionIds.length === 1 ? "" : "s"} selected.
          </p>
        </div>
      </div>

      {/* Exposure Progress Bar */}
      <div>
        <div className="flex justify-between text-xs text-slate-500 dark:text-slate-400 mb-1 font-medium">
          <span>Protected Zone (0-25)</span>
          <span>Moderate Inhalation (26-60)</span>
          <span>Hazardous Exposure (61-100)</span>
        </div>
        <div
          role="progressbar"
          aria-valuenow={currentScore}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={`Personal Exposure Score: ${currentScore} out of 100`}
          className="w-full h-3 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden flex"
        >
          <div
            style={{ width: `${currentScore}%` }}
            className={`h-full transition-all duration-500 rounded-full ${
              currentScore <= 30
                ? "bg-teal-500"
                : currentScore <= 60
                ? "bg-amber-500"
                : "bg-rose-500"
            }`}
          />
        </div>
      </div>

      {/* Action Commitment Checkboxes */}
      <div className="flex flex-col gap-2">
        <span className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
          Commit to Protective Actions (Live Impact Simulator):
        </span>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-1">
          {allActions.map((action) => {
            const isCommitted = committedActionIds.includes(action.id);
            return (
              <label
                key={action.id}
                className={`p-3 rounded-xl border cursor-pointer text-xs flex items-start gap-2.5 transition-all min-h-[44px] ${
                  isCommitted
                    ? "bg-teal-50 dark:bg-teal-950/40 border-teal-500 text-teal-950 dark:text-teal-100"
                    : "bg-slate-50/70 dark:bg-slate-800/50 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-slate-300"
                }`}
              >
                <input
                  type="checkbox"
                  checked={isCommitted}
                  onChange={() => onToggleAction(action.id)}
                  className="rounded text-teal-600 focus:ring-teal-500 h-4 w-4 border-slate-300 mt-0.5"
                />
                <div className="flex-1">
                  <div className="font-semibold">{action.title}</div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                    Cuts inhalation by ~{action.impact.exposureReductionPercent}% •{" "}
                    <span className="italic">{action.impact.confidence === "evidence_based" ? "Evidence-based" : "Estimate"}</span>
                  </div>
                </div>
              </label>
            );
          })}
        </div>
      </div>

      <div className="text-[11px] text-slate-600 dark:text-slate-300 italic">
        * Estimates are derived from empirical filtration and transport research (NIOSH, EPA, ICCT). They illustrate comparative behavioral benefits and are not individual medical guarantees.
      </div>
    </section>
  );
};
