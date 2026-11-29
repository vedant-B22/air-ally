import React from "react";
import { GeneratedPlan } from "@/types";
import { Language, translations } from "@/lib/i18n/translations";
import { SCIENTIFIC_MYTH_BUSTERS } from "@/constants/impacts";
import { RoutineBlock } from "./plan/RoutineBlock";
import { IndoorHackCard } from "./plan/IndoorHackCard";
import { SustainableAltCard } from "./plan/SustainableAltCard";

interface PlanCardProps {
  plan: GeneratedPlan;
  currentLang: Language;
  onPrint: () => void;
}

export const PlanCard: React.FC<PlanCardProps> = ({ plan, currentLang, onPrint }) => {
  const t = translations[currentLang];
  const enAttr = currentLang === "hi" ? "en" : undefined;

  return (
    <article
      aria-labelledby="clean-air-plan-heading"
      className="w-full rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm p-5 sm:p-6 flex flex-col gap-8 print:shadow-none print:border-none"
    >
      {/* Header and Summary */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-5">
        <div lang={enAttr}>
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-teal-100 dark:bg-teal-950 text-teal-800 dark:text-teal-300 border border-teal-300 dark:border-teal-800">
              {plan.isAiGenerated ? "✨ Gemini 2.0 AI Synthesized" : "⚡ Deterministic Engine Verified"}
            </span>
            <span className="text-xs text-slate-600 dark:text-slate-300">Personalized Family Strategy</span>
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

        <div lang={enAttr} className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {plan.routine.map((step) => (
            <RoutineBlock key={step.timeBlock} step={step} />
          ))}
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

        <div lang={enAttr} className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {plan.indoorHacks.map((hack, idx) => (
            <IndoorHackCard key={idx} hack={hack} />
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
              {t.scientificMythBuster}: <span lang={enAttr}>{SCIENTIFIC_MYTH_BUSTERS.INDOOR_PLANTS.myth}</span>
            </strong>
            <p lang={enAttr} className="leading-relaxed">
              {SCIENTIFIC_MYTH_BUSTERS.INDOOR_PLANTS.reality}
            </p>
            <span lang={enAttr} className="block mt-1.5 text-[10px] text-amber-800/80 dark:text-amber-300 font-mono">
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

        <div lang={enAttr} className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {plan.sustainableAlternatives.map((alt, idx) => (
            <SustainableAltCard key={idx} alt={alt} />
          ))}
        </div>

        {/* Community Action Directive */}
        <div lang={enAttr} className="p-4 rounded-xl bg-teal-900 text-white flex items-start gap-3 text-xs">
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
