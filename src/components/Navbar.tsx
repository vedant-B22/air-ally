import React from "react";
import { Language, translations } from "@/lib/i18n/translations";

interface NavbarProps {
  currentLang: Language;
  onLanguageChange: (lang: Language) => void;
  onClearData: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentLang,
  onLanguageChange,
  onClearData,
}) => {
  const t = translations[currentLang];

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-200/80 bg-white/90 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/90 transition-colors">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 z-50 px-4 py-2 bg-teal-700 text-white rounded-md font-medium shadow-lg focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-teal-500"
      >
        {t.skipToContent}
      </a>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div
            className="w-9 h-9 rounded-xl bg-gradient-to-tr from-teal-600 to-sky-500 flex items-center justify-center text-white font-bold text-lg shadow-sm"
            aria-hidden="true"
          >
            🌬️
          </div>
          <div>
            <span className="font-extrabold text-xl tracking-tight text-slate-900 dark:text-white">
              Air<span className="text-teal-600 dark:text-teal-400">Ally</span>
            </span>
            <span className="hidden sm:inline-block ml-2 text-xs font-medium text-slate-500 dark:text-slate-400 border-l border-slate-300 dark:border-slate-700 pl-2">
              Clean-Air Navigator
            </span>
          </div>
        </div>

        <nav aria-label="Main Navigation" className="flex items-center gap-2 sm:gap-4">
          {/* Language Switcher */}
          <div className="flex items-center rounded-lg border border-slate-200 dark:border-slate-700 p-0.5 bg-slate-50 dark:bg-slate-800">
            <button
              type="button"
              onClick={() => onLanguageChange("en")}
              className={`min-h-[44px] min-w-[44px] inline-flex items-center justify-center px-2.5 py-1 text-xs font-semibold rounded-md transition-colors ${
                currentLang === "en"
                  ? "bg-white dark:bg-slate-700 text-teal-700 dark:text-teal-300 shadow-xs"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900"
              }`}
              aria-pressed={currentLang === "en"}
              aria-label="Switch to English language"
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => onLanguageChange("hi")}
              className={`min-h-[44px] min-w-[44px] inline-flex items-center justify-center px-2.5 py-1 text-xs font-semibold rounded-md transition-colors ${
                currentLang === "hi"
                  ? "bg-white dark:bg-slate-700 text-teal-700 dark:text-teal-300 shadow-xs"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900"
              }`}
              aria-pressed={currentLang === "hi"}
              aria-label="Switch to Hindi language"
            >
              हिंदी
            </button>
          </div>

          {/* Privacy & Clear Data */}
          <button
            type="button"
            onClick={onClearData}
            title={t.clearData}
            className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center text-xs text-slate-600 hover:text-red-600 dark:text-slate-300 dark:hover:text-red-400 px-2.5 py-1 rounded border border-transparent hover:border-red-200 transition-colors focus:outline-none focus:ring-2 focus:ring-red-400"
            aria-label={t.clearData}
          >
            <span className="hidden sm:inline">{t.clearData}</span>
            <span className="sm:hidden" aria-hidden="true">🗑️</span>
          </button>
        </nav>
      </div>
    </header>
  );
};
