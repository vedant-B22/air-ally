import React from "react";
import { GeneratedPlan } from "@/types";
import { Language, translations } from "@/lib/i18n/translations";
import { SCIENTIFIC_MYTH_BUSTERS } from "@/constants/impacts";

interface PlanCardProps {
  plan: GeneratedPlan;
  currentLang: Language;
  onPrint: () => void;
}

export const PlanCard: React.FC<PlanCardProps> = ({ plan, currentLang, onPrint }) => {
  const t = translations[currentLang];

  return (
    <article
      aria-labelledby="clean-air-plan-heading"
      className="w-full rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm p-5 sm:p-6 flex flex-col gap-8 print:shadow-none print:border-none"
    >
      {/* Header and Summary */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-5">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-teal-100 dark:bg-teal-950 text-teal-800 dark:text-teal-300 border border-teal-300 dark:border-teal-800">
              {plan.isAiGenerated ? "✨ Gemini 2.0 AI Synthesized" : "⚡ Deterministic Engine Verified"}
            </span>
            <span className="text-xs text-slate-400">Personalized Family Strategy</span>
          </div>
          <h2 id="clean-air-plan-heading" className="text-xl font-bold text-slate-900 dark:text-white mt-1.5">
            Your Comprehensive Clean-Air Action Plan
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-2 leading-relaxed bg-slate-50 dark:bg-slate-800/60 p-3.5 rounded-xl border border-slate-200/80 dark:border-slate-700/80">
            {plan.summary}
          </p>
        </div>

        <button
          type="button"
          onClick={onPrint}
          className="self-start px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 transition-colors flex items-center gap-1.5 min-h-[44px]"
        >
          <span aria-hidden="true">🖨️</span>
          <span>{t.printPlan}</span>
        </button>
      </div>

      {/* SECTION 1: Low-Emission Daily Routine */}
      <section aria-labelledby="routine-section-heading" className="flex flex-col gap-4">
        <div>
          <h3 id="routine-section-heading" className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <span>⏰</span> {t.dailyRoutineTitle}
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Chronological schedule synchronized with temperature inversions and forecast dispersion windows.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {plan.routine.map((step) => {
            const timeIcon =
              step.timeBlock === "morning" ? "🌅" : step.timeBlock === "afternoon" ? "☀️" : "🌙";
            return (
              <div
                key={step.timeBlock}
                className="rounded-xl p-4 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 flex flex-col justify-between gap-3"
              >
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
                    {step.actions.map((act, i) => (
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
          })}
        </div>
      </section>

      {/* SECTION 2: Indoor Air Quality Hacks (Ranked by Cost & Impact) */}
      <section aria-labelledby="hacks-section-heading" className="flex flex-col gap-4">
        <div>
          <h3 id="hacks-section-heading" className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <span>🏠</span> {t.indoorHacksTitle}
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Cost-ranked physical interventions with empirical scientific realities.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {plan.indoorHacks.map((hack, idx) => (
            <div
              key={idx}
              className="rounded-xl p-4 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 flex flex-col justify-between gap-3"
            >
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
          ))}
        </div>

        {/* Scientific Myth-Buster Callout Box */}
        <div
          role="note"
          className="p-4 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900 flex items-start gap-3 text-xs text-amber-900 dark:text-amber-200"
        >
          <span className="text-xl" aria-hidden="true">💡</span>
          <div>
            <strong className="font-bold uppercase tracking-wider block mb-1">
              {t.scientificMythBuster}: {SCIENTIFIC_MYTH_BUSTERS.INDOOR_PLANTS.myth}
            </strong>
            <p className="leading-relaxed">
              {SCIENTIFIC_MYTH_BUSTERS.INDOOR_PLANTS.reality}
            </p>
            <span className="block mt-1.5 text-[10px] text-amber-800/80 dark:text-amber-300 font-mono">
              Citation: {SCIENTIFIC_MYTH_BUSTERS.INDOOR_PLANTS.citation}
            </span>
          </div>
        </div>
      </section>

      {/* SECTION 3: Sustainable Alternatives & Community Action */}
      <section aria-labelledby="sustainable-section-heading" className="flex flex-col gap-4">
        <div>
          <h3 id="sustainable-section-heading" className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <span>🌱</span> {t.sustainableAlternativesTitle}
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Practical lifestyle swaps that reduce citywide emissions while shielding your family.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {plan.sustainableAlternatives.map((alt, idx) => (
            <div
              key={idx}
              className="rounded-xl p-4 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 flex flex-col justify-between gap-3"
            >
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
          ))}
        </div>

        {/* Community Action Directive */}
        <div className="p-4 rounded-xl bg-teal-900 text-white flex items-start gap-3 text-xs">
          <span className="text-xl" aria-hidden="true">📢</span>
          <div>
            <strong className="font-bold text-teal-200 uppercase tracking-wider block mb-1">
              Neighbourhood Clean-Air Action:
            </strong>
            <p className="text-slate-200 leading-relaxed">
              {plan.communityAction}
            </p>
          </div>
        </div>
      </section>
    </article>
  );
};
