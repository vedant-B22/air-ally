import React from "react";
import { LifestyleProfile } from "@/types";
import { Language, translations } from "@/lib/i18n/translations";
import { HouseholdSection } from "./profile/HouseholdSection";
import { CommuteSection } from "./profile/CommuteSection";
import { HousingSection } from "./profile/HousingSection";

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
  const optionsLang = currentLang === "hi" ? "en" : undefined;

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
      <HouseholdSection
        household={profile.household}
        onToggle={handleHouseholdToggle}
        title={t.householdMembers}
        optionsLang={optionsLang}
      />

      {/* 2. Commute & Work Mode */}
      <CommuteSection
        commuteMode={profile.commuteMode}
        workStyle={profile.workStyle}
        onCommuteChange={(mode) => onChange({ ...profile, commuteMode: mode })}
        onWorkStyleChange={(style) => onChange({ ...profile, workStyle: style })}
        commuteLabel={t.commuteMode}
        workStyleLabel={t.workStyle}
        optionsLang={optionsLang}
      />

      {/* 3. Home Infrastructure & Budget */}
      <HousingSection
        homeType={profile.homeType}
        cookingFuel={profile.cookingFuel}
        budget={profile.budget}
        exerciseHabits={profile.exerciseHabits}
        hasPurifier={profile.hasPurifier}
        onHomeTypeChange={(val) => onChange({ ...profile, homeType: val })}
        onCookingFuelChange={(val) => onChange({ ...profile, cookingFuel: val })}
        onBudgetChange={(val) => onChange({ ...profile, budget: val })}
        onExerciseChange={(val) => onChange({ ...profile, exerciseHabits: val })}
        onPurifierChange={(val) => onChange({ ...profile, hasPurifier: val })}
        labels={{
          homeType: t.homeType,
          cookingFuel: t.cookingFuel,
          budgetTier: t.budgetTier,
          exerciseHabits: t.exerciseHabits,
          hasPurifier: t.hasPurifier,
        }}
        optionsLang={optionsLang}
      />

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
