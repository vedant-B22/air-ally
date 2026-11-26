import React from "react";
import { ActionItem } from "@/types";
import { Language, translations } from "@/lib/i18n/translations";

interface TopActionsBannerProps {
  topActions: ActionItem[];
  onOpenPersonalization: () => void;
  currentLang: Language;
}

export const TopActionsBanner: React.FC<TopActionsBannerProps> = ({
  topActions,
  onOpenPersonalization,
  currentLang,
}) => {
  const t = translations[currentLang];

  return (
    <section
      aria-labelledby="top-actions-heading"
      className="w-full rounded-2xl bg-gradient-to-br from-teal-900 to-slate-900 text-white p-5 sm:p-6 shadow-md flex flex-col gap-4 border border-teal-800/50"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <span className="text-teal-300 text-xs font-bold uppercase tracking-wider block">
            ⚡ Instant Guidance (&lt;10s Value)
          </span>
          <h2 id="top-actions-heading" className="text-lg sm:text-xl font-bold mt-0.5">
            {t.quickActionsTitle}
          </h2>
          <p className="text-xs text-slate-300 mt-0.5">{t.quickActionsSubtitle}</p>
        </div>

        <button
          type="button"
          onClick={onOpenPersonalization}
          className="self-start sm:self-center px-4 py-2.5 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold text-xs uppercase tracking-wider transition-all shadow-md focus:outline-none focus:ring-2 focus:ring-white min-h-[44px] flex items-center gap-1.5"
        >
          <span>🎯</span>
          <span>{t.personalizeButton}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {topActions.map((action, idx) => (
          <div
            key={action.id}
            className="p-3.5 rounded-xl bg-white/10 backdrop-blur-xs border border-white/10 flex flex-col justify-between gap-2"
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-teal-300">
                  Step {idx + 1}
                </span>
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-teal-950/80 text-teal-200 border border-teal-700/60 uppercase">
                  {action.impact.confidence === "evidence_based" ? "Evidence-based" : "Estimate"}
                </span>
              </div>
              <h3 className="text-sm font-semibold mt-1 text-white leading-snug">
                {action.title}
              </h3>
              <p className="text-xs text-slate-300 mt-1 line-clamp-3">
                {action.description}
              </p>
            </div>

            <div className="pt-2 border-t border-white/10 text-[11px] text-teal-200 flex items-center justify-between">
              <span>Impact: ~{action.impact.exposureReductionPercent}% exposure cut</span>
              <span className="font-mono text-[10px] capitalize">{action.costTier}</span>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};
