import React from "react";
import { HomeType, CookingFuel, BudgetTier, ExerciseHabit } from "@/types";

interface HousingSectionProps {
  homeType: HomeType;
  cookingFuel: CookingFuel;
  budget: BudgetTier;
  exerciseHabits: ExerciseHabit;
  hasPurifier: boolean;
  onHomeTypeChange: (val: HomeType) => void;
  onCookingFuelChange: (val: CookingFuel) => void;
  onBudgetChange: (val: BudgetTier) => void;
  onExerciseChange: (val: ExerciseHabit) => void;
  onPurifierChange: (val: boolean) => void;
  labels: {
    homeType: string;
    cookingFuel: string;
    budgetTier: string;
    exerciseHabits: string;
    hasPurifier: string;
  };
  optionsLang?: string;
}

export const HousingSection: React.FC<HousingSectionProps> = ({
  homeType,
  cookingFuel,
  budget,
  exerciseHabits,
  hasPurifier,
  onHomeTypeChange,
  onCookingFuelChange,
  onBudgetChange,
  onExerciseChange,
  onPurifierChange,
  labels,
  optionsLang,
}) => {
  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label
            htmlFor="home-type-select"
            className="text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider block mb-1.5"
          >
            {labels.homeType}
          </label>
          <select
            id="home-type-select"
            lang={optionsLang}
            value={homeType}
            onChange={(e) => onHomeTypeChange(e.target.value as HomeType)}
            className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs font-medium focus:ring-2 focus:ring-teal-500 focus:outline-none min-h-[44px]"
          >
            <option value="apartment">Apartment / Multi-story</option>
            <option value="independent">Independent House / Ground Floor</option>
          </select>
        </div>

        <div>
          <label
            htmlFor="cooking-fuel-select"
            className="text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider block mb-1.5"
          >
            {labels.cookingFuel}
          </label>
          <select
            id="cooking-fuel-select"
            lang={optionsLang}
            value={cookingFuel}
            onChange={(e) => onCookingFuelChange(e.target.value as CookingFuel)}
            className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs font-medium focus:ring-2 focus:ring-teal-500 focus:outline-none min-h-[44px]"
          >
            <option value="lpg">LPG Gas Cylinder / Pipeline</option>
            <option value="induction">⚡ Electric Induction / Clean</option>
            <option value="biomass">🪵 Biomass / Wood / Charcoal</option>
          </select>
        </div>

        <div>
          <label
            htmlFor="budget-tier-select"
            className="text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider block mb-1.5"
          >
            {labels.budgetTier}
          </label>
          <select
            id="budget-tier-select"
            lang={optionsLang}
            value={budget}
            onChange={(e) => onBudgetChange(e.target.value as BudgetTier)}
            className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs font-medium focus:ring-2 focus:ring-teal-500 focus:outline-none min-h-[44px]"
          >
            <option value="low">Low Cost / DIY Solutions Priority</option>
            <option value="medium">Medium / Practical Essentials</option>
            <option value="high">High / Premium Filtration Ready</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label
            htmlFor="exercise-habits-select"
            className="text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider block mb-1.5"
          >
            {labels.exerciseHabits}
          </label>
          <select
            id="exercise-habits-select"
            lang={optionsLang}
            value={exerciseHabits}
            onChange={(e) => onExerciseChange(e.target.value as ExerciseHabit)}
            className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs font-medium focus:ring-2 focus:ring-teal-500 focus:outline-none min-h-[44px]"
          >
            <option value="indoor">🧘 Indoor only (Yoga, Home Gym)</option>
            <option value="outdoor_regular">🏃 Regular Outdoor Jogger / Runner</option>
            <option value="outdoor_light">🚶 Light Outdoor Walker</option>
            <option value="none">🛋️ None / Sedentary</option>
          </select>
        </div>

        <div className="flex flex-col justify-end">
          <label
            className={`flex items-center gap-2.5 p-3 rounded-xl border cursor-pointer text-xs font-medium transition-all min-h-[44px] ${
              hasPurifier
                ? "bg-teal-50 dark:bg-teal-950/40 border-teal-500 text-teal-900 dark:text-teal-200"
                : "bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300"
            }`}
          >
            <input
              type="checkbox"
              checked={hasPurifier}
              onChange={(e) => onPurifierChange(e.target.checked)}
              className="rounded text-teal-600 focus:ring-teal-500 h-4 w-4 border-slate-300"
            />
            <span>{labels.hasPurifier}</span>
          </label>
        </div>
      </div>
    </>
  );
};
