import React from "react";
import { LifestyleProfile, CommuteMode, WorkStyle, HomeType, CookingFuel, BudgetTier, ExerciseHabit } from "@/types";
import { Language, translations } from "@/lib/i18n/translations";

interface ProfileFormProps {
  profile: LifestyleProfile;
  onChange: (profile: LifestyleProfile) => void;
  onSubmit: () => void;
  isGenerating: boolean;
  currentLang: Language;
}

export const ProfileForm: React.FC<ProfileFormProps> = ({
  profile,
  onChange,
  onSubmit,
  isGenerating,
  currentLang,
}) => {
  const t = translations[currentLang];

  const handleHouseholdToggle = (key: keyof LifestyleProfile["household"]) => {
    onChange({
      ...profile,
      household: {
        ...profile.household,
        [key]: !profile.household[key],
      },
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit();
  };

  return (
    <form
      id="profile-form"
      onSubmit={handleSubmit}
      className="w-full rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm p-5 sm:p-6 flex flex-col gap-6"
      aria-labelledby="profile-form-heading"
    >
      <div className="border-b border-slate-100 dark:border-slate-800 pb-3">
        <h2 id="profile-form-heading" className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <span>📋</span> {t.lifestyleProfileTitle}
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
          {t.privacyNote}
        </p>
      </div>

      {/* 1. Vulnerable Household Members */}
      <fieldset className="flex flex-col gap-2">
        <legend className="text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
          {t.householdMembers}
        </legend>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 mt-1">
          {[
            { key: "hasChildren", label: "👶 Children (<12 yrs)" },
            { key: "hasElderly", label: "👵 Elderly (>65 yrs)" },
            { key: "hasRespiratory", label: "🫁 Asthma / Respiratory" },
            { key: "hasPregnant", label: "🤰 Expectant Mothers" },
            { key: "hasPets", label: "🐾 Pets" },
          ].map(({ key, label }) => {
            const isChecked = profile.household[key as keyof LifestyleProfile["household"]];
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
                  onChange={() => handleHouseholdToggle(key as keyof LifestyleProfile["household"])}
                  className="rounded text-teal-600 focus:ring-teal-500 h-4 w-4 border-slate-300"
                />
                <span>{label}</span>
              </label>
            );
          })}
        </div>
      </fieldset>

      {/* 2. Commute & Work Mode */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label
            htmlFor="commute-mode-select"
            className="text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider block mb-1.5"
          >
            {t.commuteMode}
          </label>
          <select
            id="commute-mode-select"
            value={profile.commuteMode}
            onChange={(e) => onChange({ ...profile, commuteMode: e.target.value as CommuteMode })}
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
            {t.workStyle}
          </label>
          <select
            id="work-style-select"
            value={profile.workStyle}
            onChange={(e) => onChange({ ...profile, workStyle: e.target.value as WorkStyle })}
            className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs font-medium focus:ring-2 focus:ring-teal-500 focus:outline-none min-h-[44px]"
          >
            <option value="office">🏢 Indoor Office</option>
            <option value="wfh">🏠 Work from Home (WFH)</option>
            <option value="outdoor">👷 Outdoor Worker / Field Operations</option>
          </select>
        </div>
      </div>

      {/* 3. Home Infrastructure & Budget */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label
            htmlFor="home-type-select"
            className="text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider block mb-1.5"
          >
            {t.homeType}
          </label>
          <select
            id="home-type-select"
            value={profile.homeType}
            onChange={(e) => onChange({ ...profile, homeType: e.target.value as HomeType })}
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
            {t.cookingFuel}
          </label>
          <select
            id="cooking-fuel-select"
            value={profile.cookingFuel}
            onChange={(e) => onChange({ ...profile, cookingFuel: e.target.value as CookingFuel })}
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
            {t.budgetTier}
          </label>
          <select
            id="budget-tier-select"
            value={profile.budget}
            onChange={(e) => onChange({ ...profile, budget: e.target.value as BudgetTier })}
            className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs font-medium focus:ring-2 focus:ring-teal-500 focus:outline-none min-h-[44px]"
          >
            <option value="low">Low Cost / DIY Solutions Priority</option>
            <option value="medium">Medium / Practical Essentials</option>
            <option value="high">High / Premium Filtration Ready</option>
          </select>
        </div>
      </div>

      {/* 4. Purifier & Exercise */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label
            htmlFor="exercise-habits-select"
            className="text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider block mb-1.5"
          >
            {t.exerciseHabits}
          </label>
          <select
            id="exercise-habits-select"
            value={profile.exerciseHabits}
            onChange={(e) => onChange({ ...profile, exerciseHabits: e.target.value as ExerciseHabit })}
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
              profile.hasPurifier
                ? "bg-teal-50 dark:bg-teal-950/40 border-teal-500 text-teal-900 dark:text-teal-200"
                : "bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300"
            }`}
          >
            <input
              type="checkbox"
              checked={profile.hasPurifier}
              onChange={(e) => onChange({ ...profile, hasPurifier: e.target.checked })}
              className="rounded text-teal-600 focus:ring-teal-500 h-4 w-4 border-slate-300"
            />
            <span>{t.hasPurifier}</span>
          </label>
        </div>
      </div>

      {/* Submit Action */}
      <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex justify-end">
        <button
          type="submit"
          disabled={isGenerating}
          className="w-full sm:w-auto px-6 py-3 rounded-xl bg-teal-600 hover:bg-teal-700 disabled:bg-teal-400 text-white font-bold text-sm tracking-wide shadow-md transition-all flex items-center justify-center gap-2 focus:outline-none focus:ring-2 focus:ring-teal-500 min-h-[44px]"
        >
          {isGenerating ? (
            <>
              <span className="animate-spin text-base" aria-hidden="true">⏳</span>
              <span>{t.generatingPlan}</span>
            </>
          ) : (
            <>
              <span aria-hidden="true">✨</span>
              <span>{t.generatePlan}</span>
            </>
          )}
        </button>
      </div>
    </form>
  );
};
