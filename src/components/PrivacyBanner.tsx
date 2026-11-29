import React from "react";
import { Language, translations } from "@/lib/i18n/translations";

interface PrivacyBannerProps {
  currentLang: Language;
  onClearData: () => void;
}

export const PrivacyBanner: React.FC<PrivacyBannerProps> = ({ currentLang, onClearData }) => {
  const t = translations[currentLang];

  return (
    <footer className="w-full mt-12 border-t border-slate-200 dark:border-slate-800 py-6 text-xs text-slate-600 dark:text-slate-300">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <span aria-hidden="true">🔒</span>
          <span>{t.privacyNote}</span>
        </div>

        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={onClearData}
            className="text-slate-600 dark:text-slate-300 hover:text-red-600 dark:hover:text-red-400 underline font-medium transition-colors"
          >
            {t.clearData}
          </button>
          <span>•</span>
          <span className="text-slate-600 dark:text-slate-300">Open-Meteo & Gemini 2.0 Flash</span>
        </div>
      </div>
    </footer>
  );
};
