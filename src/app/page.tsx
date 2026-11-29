"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { DecisionEngineResult, GeneratedPlan } from "@/types";
import { FALLBACK_DELHI_DATA } from "@/lib/aqi/client";
import { runDecisionEngine } from "@/lib/engine/decisionEngine";
import { generateDeterministicPlan } from "@/lib/engine/fallbackPlan";
import { Navbar } from "@/components/Navbar";
import { LocationSearch } from "@/components/LocationSearch";
import { AqiDashboard } from "@/components/AqiDashboard";
import { TopActionsBanner } from "@/components/TopActionsBanner";
import { ProfileForm } from "@/components/ProfileForm";
import { ExposureScoreMeter } from "@/components/ExposureScoreMeter";
import { PlanCard } from "@/components/PlanCard";
import { ChatAssistant } from "@/components/ChatAssistant";
import { CommunityChecklist } from "@/components/CommunityChecklist";
import { PrivacyBanner } from "@/components/PrivacyBanner";
import { PrintableView } from "@/components/PrintableView";
import { Language, translations } from "@/lib/i18n/translations";
import { STORAGE_KEYS } from "@/constants/storage";
import { SAMPLE_DEMO_ENV, SAMPLE_DEMO_PROFILE, DEFAULT_PROFILE } from "@/constants/demo";
import { useProfile } from "@/hooks/useProfile";
import { useAirQuality } from "@/hooks/useAirQuality";
import { useExposureScore } from "@/hooks/useExposureScore";
import { logger } from "@/lib/logger";

export default function Home() {
  const [lang, setLang] = useState<Language>("en");
  const { profile, setProfile, updateProfile, loadDemoProfile, resetProfile, clearSavedProfile } = useProfile();
  const { envData, isDemoMode, setEnvData, activateDemoMode, deactivateDemoMode, fetchLocationAqi } = useAirQuality();
  const { committedActions, setCommittedActions, toggleAction, clearSavedActions, getLiveScore } = useExposureScore();

  const [engineResult, setEngineResult] = useState<DecisionEngineResult>(() =>
    runDecisionEngine({
      pollutants: FALLBACK_DELHI_DATA.pollutants,
      weather: FALLBACK_DELHI_DATA.weather,
      profile: DEFAULT_PROFILE,
    })
  );

  const [plan, setPlan] = useState<GeneratedPlan>(() =>
    generateDeterministicPlan(
      FALLBACK_DELHI_DATA,
      DEFAULT_PROFILE,
      runDecisionEngine({
        pollutants: FALLBACK_DELHI_DATA.pollutants,
        weather: FALLBACK_DELHI_DATA.weather,
        profile: DEFAULT_PROFILE,
      })
    )
  );

  const [isGeneratingPlan, setIsGeneratingPlan] = useState(false);
  const [showPrintModal, setShowPrintModal] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const profileRef = useRef<HTMLDivElement>(null);
  const t = translations[lang];

  const handleActivateDemo = useCallback(() => {
    activateDemoMode();
    loadDemoProfile();
    const engRes = runDecisionEngine({
      pollutants: SAMPLE_DEMO_ENV.pollutants,
      weather: SAMPLE_DEMO_ENV.weather,
      profile: SAMPLE_DEMO_PROFILE,
    });
    setEngineResult(engRes);
    const demoPlan = generateDeterministicPlan(SAMPLE_DEMO_ENV, SAMPLE_DEMO_PROFILE, engRes);
    demoPlan.isAiGenerated = true;
    setPlan(demoPlan);
    setCommittedActions(["action-n95-mask"]);
    setStatusMessage("Demo mode active: Delhi severe winter smog scenario (AQI 320).");
  }, [activateDemoMode, loadDemoProfile, setCommittedActions]);

  const handleDeactivateDemo = useCallback(() => {
    deactivateDemoMode();
    resetProfile();
    const engRes = runDecisionEngine({
      pollutants: FALLBACK_DELHI_DATA.pollutants,
      weather: FALLBACK_DELHI_DATA.weather,
      profile: DEFAULT_PROFILE,
    });
    setEngineResult(engRes);
    setPlan(generateDeterministicPlan(FALLBACK_DELHI_DATA, DEFAULT_PROFILE, engRes));
    setStatusMessage("Reset to standard live mode.");
    setTimeout(() => setStatusMessage(null), 3000);
  }, [deactivateDemoMode, resetProfile]);

  // Check URL params for ?demo=1 or load saved language
  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      if (params.get("demo") === "1") {
        handleActivateDemo();
        return;
      }
      try {
        const savedLang = localStorage.getItem(STORAGE_KEYS.LANG) as Language | null;
        if (savedLang === "en" || savedLang === "hi") {
          setLang(savedLang);
        }
      } catch (err) {
        logger.warn("Could not read language from localStorage", err);
      }
    }
  }, [handleActivateDemo]);

  // Synchronize <html lang="..."> attribute with current language for screen readers
  useEffect(() => {
    if (typeof document !== "undefined") {
      document.documentElement.lang = lang;
    }
  }, [lang]);

  const handleLangChange = (newLang: Language) => {
    setLang(newLang);
    try {
      localStorage.setItem(STORAGE_KEYS.LANG, newLang);
    } catch (err) {
      logger.warn("Could not persist language to localStorage", err);
    }
  };

  const handleClearData = () => {
    clearSavedProfile();
    clearSavedActions();
    setStatusMessage(t.dataCleared);
    setTimeout(() => setStatusMessage(null), 4000);
  };

  const handleSelectLocation = async (loc: {
    name: string;
    lat: number;
    lon: number;
    country: string;
  }) => {
    setStatusMessage(`Fetching air quality data for ${loc.name}...`);
    const data = await fetchLocationAqi(loc);
    if (data) {
      const newEngineResult = runDecisionEngine({
        pollutants: data.pollutants,
        weather: data.weather,
        profile,
      });
      setEngineResult(newEngineResult);
      setPlan(generateDeterministicPlan(data, profile, newEngineResult));
      setStatusMessage(null);
    } else {
      setStatusMessage("Using offline fallback data for Delhi.");
      setTimeout(() => setStatusMessage(null), 3000);
    }
  };

  const handleGeneratePlan = async () => {
    setIsGeneratingPlan(true);
    setStatusMessage(t.generatingPlan);

    try {
      const res = await fetch("/api/advice", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          profile,
          city: envData.city,
          aqi: envData.pollutants.us_aqi,
          pm2_5: envData.pollutants.pm2_5,
          pm10: envData.pollutants.pm10,
          dominantPollutant: envData.pollutants.dominantPollutant,
          temperature: envData.weather.temperature,
          windSpeed: envData.weather.windSpeed,
          humidity: envData.weather.humidity,
          isStagnant: envData.weather.isStagnant,
        }),
      });

      if (!res.ok) {
        throw new Error("Advice API failed");
      }

      const data = await res.json();
      setPlan(data.plan);
      setEngineResult(data.engineResult);
      setStatusMessage("Personalized clean-air plan generated successfully!");
      setTimeout(() => setStatusMessage(null), 3500);
    } catch {
      const fallback = generateDeterministicPlan(envData, profile, engineResult);
      setPlan(fallback);
      setStatusMessage("Synthesized plan using verified clean-air engine rules.");
      setTimeout(() => setStatusMessage(null), 3500);
    } finally {
      setIsGeneratingPlan(false);
    }
  };

  const liveExposureScore = getLiveScore(
    engineResult.baselineExposureScore,
    engineResult.allActions
  );

  return (
    <>
      <Navbar
        currentLang={lang}
        onLanguageChange={handleLangChange}
        onClearData={handleClearData}
      />

      <main id="main-content" className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8 flex flex-col gap-8">
        <div aria-live="polite" className="sr-only">
          {statusMessage}
        </div>

        {statusMessage && (
          <div
            role="status"
            className="fixed bottom-4 right-4 z-50 bg-slate-900 text-white text-xs px-4 py-2.5 rounded-xl shadow-lg border border-slate-700 animate-fade-in flex items-center gap-2"
          >
            <span>ℹ️</span> {statusMessage}
          </div>
        )}

        {isDemoMode ? (
          <div
            role="status"
            className="flex items-center justify-between p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-900 dark:text-amber-200 text-xs"
          >
            <div className="flex items-center gap-2">
              <span className="text-base" aria-hidden="true">🎯</span>
              <div>
                <strong>Demo Mode Active:</strong> Pre-filled Delhi winter smog scenario (AQI 320, PM2.5 dominant, 2 adults, 1 child, 1 elderly, metro + two-wheeler commute).
              </div>
            </div>
            <button
              type="button"
              onClick={handleDeactivateDemo}
              className="px-2.5 py-1 rounded-lg bg-amber-200 dark:bg-amber-900/60 hover:bg-amber-300 font-semibold text-[11px] transition-colors"
            >
              Exit Demo
            </button>
          </div>
        ) : (
          <div className="flex justify-end">
            <button
              type="button"
              onClick={handleActivateDemo}
              className="text-xs text-slate-500 hover:text-teal-600 dark:text-slate-400 dark:hover:text-teal-400 flex items-center gap-1.5 transition-colors"
            >
              <span>🎯</span>
              <span>Launch Demo Walkthrough Scenario (?demo=1)</span>
            </button>
          </div>
        )}

        <section aria-labelledby="hero-title" className="flex flex-col gap-4">
          <div className="flex flex-col gap-1">
            <h1 id="hero-title" className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              Air<span className="text-teal-600 dark:text-teal-400">Ally</span>: Urban Clean-Air Navigator
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              {t.tagline} — Winter Smog & Community Defense
            </p>
          </div>

          <LocationSearch
            currentCity={envData.city}
            onSelectLocation={handleSelectLocation}
            currentLang={lang}
          />
        </section>

        <TopActionsBanner
          topActions={engineResult.topActions}
          onOpenPersonalization={() => profileRef.current?.scrollIntoView({ behavior: "smooth" })}
          currentLang={lang}
        />

        <section aria-label="Air Quality Dashboard">
          <AqiDashboard data={envData} currentLang={lang} />
        </section>

        <ExposureScoreMeter
          baselineScore={engineResult.baselineExposureScore}
          currentScore={liveExposureScore}
          committedActionIds={committedActions}
          allActions={engineResult.allActions}
          onToggleAction={toggleAction}
          currentLang={lang}
        />

        <PlanCard
          plan={plan}
          currentLang={lang}
          onPrint={() => setShowPrintModal(true)}
        />

        <div ref={profileRef} id="personalize-section">
          <ProfileForm
            profile={profile}
            onChange={updateProfile}
            onSubmit={handleGeneratePlan}
            isGenerating={isGeneratingPlan}
            currentLang={lang}
          />
        </div>

        <ChatAssistant env={envData} currentLang={lang} />

        <CommunityChecklist
          city={envData.city}
          aqi={envData.pollutants.us_aqi}
          currentLang={lang}
        />
      </main>

      <PrivacyBanner currentLang={lang} onClearData={handleClearData} />

      {showPrintModal && (
        <PrintableView
          plan={plan}
          env={envData}
          profile={profile}
          onClose={() => setShowPrintModal(false)}
        />
      )}
    </>
  );
}
