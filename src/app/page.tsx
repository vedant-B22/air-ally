"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  CurrentEnvironmentData,
  LifestyleProfile,
  DecisionEngineResult,
  GeneratedPlan,
} from "@/types";
import { FALLBACK_DELHI_DATA } from "@/lib/aqi/client";
import { runDecisionEngine, calculatePersonalExposureScore } from "@/lib/engine/decisionEngine";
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

const STORAGE_KEYS = {
  PROFILE: "airally_lifestyle_profile",
  LANG: "airally_lang",
  COMMITTED_ACTIONS: "airally_committed_actions",
};

const DEFAULT_PROFILE: LifestyleProfile = {
  household: {
    hasChildren: true,
    hasElderly: false,
    hasPregnant: false,
    hasRespiratory: true,
    hasPets: false,
  },
  commuteMode: "two_wheeler",
  workStyle: "office",
  homeType: "apartment",
  hasWindowsSealed: false,
  hasAC: true,
  hasPurifier: false,
  cookingFuel: "lpg",
  budget: "low",
  exerciseHabits: "outdoor_regular",
};

export default function Home() {
  const [lang, setLang] = useState<Language>("en");
  const [envData, setEnvData] = useState<CurrentEnvironmentData>(FALLBACK_DELHI_DATA);
  const [profile, setProfile] = useState<LifestyleProfile>(DEFAULT_PROFILE);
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

  const [committedActions, setCommittedActions] = useState<string[]>([
    "action-n95-mask",
    "action-wet-mopping",
  ]);
  const [isGeneratingPlan, setIsGeneratingPlan] = useState(false);
  const [showPrintModal, setShowPrintModal] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const profileRef = useRef<HTMLDivElement>(null);
  const t = translations[lang];

  // Load saved state from localStorage on client mount
  useEffect(() => {
    try {
      const savedLang = localStorage.getItem(STORAGE_KEYS.LANG) as Language | null;
      if (savedLang && (savedLang === "en" || savedLang === "hi")) {
        setLang(savedLang);
      }

      const savedProfile = localStorage.getItem(STORAGE_KEYS.PROFILE);
      if (savedProfile) {
        setProfile(JSON.parse(savedProfile));
      }

      const savedActions = localStorage.getItem(STORAGE_KEYS.COMMITTED_ACTIONS);
      if (savedActions) {
        setCommittedActions(JSON.parse(savedActions));
      }
    } catch (e) {
      console.warn("Could not read from localStorage:", e);
    }
  }, []);

  // Save profile to localStorage on change
  const handleProfileChange = (updated: LifestyleProfile) => {
    setProfile(updated);
    try {
      localStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(updated));
    } catch {
      // Ignore quota errors
    }
  };

  // Language toggle
  const handleLangChange = (newLang: Language) => {
    setLang(newLang);
    try {
      localStorage.setItem(STORAGE_KEYS.LANG, newLang);
    } catch {
      // Ignore quota errors
    }
  };

  // Action commitment toggle
  const handleToggleAction = (actionId: string) => {
    setCommittedActions((prev) => {
      const next = prev.includes(actionId)
        ? prev.filter((id) => id !== actionId)
        : [...prev, actionId];
      try {
        localStorage.setItem(STORAGE_KEYS.COMMITTED_ACTIONS, JSON.stringify(next));
      } catch {
        // Ignore quota errors
      }
      return next;
    });
  };

  // Clear data handler (privacy requirement)
  const handleClearData = () => {
    try {
      localStorage.removeItem(STORAGE_KEYS.PROFILE);
      localStorage.removeItem(STORAGE_KEYS.COMMITTED_ACTIONS);
      setProfile(DEFAULT_PROFILE);
      setCommittedActions([]);
      setStatusMessage(t.dataCleared);
      setTimeout(() => setStatusMessage(null), 4000);
    } catch {
      // Ignore
    }
  };

  // Fetch live AQI data for a chosen location
  const handleSelectLocation = async (loc: {
    name: string;
    lat: number;
    lon: number;
    country: string;
  }) => {
    setStatusMessage(`Fetching air quality data for ${loc.name}...`);
    try {
      const res = await fetch(
        `/api/aqi?lat=${loc.lat}&lon=${loc.lon}&city=${encodeURIComponent(
          loc.name
        )}&country=${encodeURIComponent(loc.country)}`
      );
      if (!res.ok) throw new Error("AQI fetch failed");
      const data: CurrentEnvironmentData = await res.json();
      setEnvData(data);

      // Recompute deterministic engine
      const newEngineResult = runDecisionEngine({
        pollutants: data.pollutants,
        weather: data.weather,
        profile,
      });
      setEngineResult(newEngineResult);

      // Automatically refresh plan
      const newPlan = generateDeterministicPlan(data, profile, newEngineResult);
      setPlan(newPlan);

      setStatusMessage(null);
    } catch {
      setStatusMessage("Using offline fallback data for Delhi.");
      setTimeout(() => setStatusMessage(null), 3000);
    }
  };

  // Generate Personalized Plan via Gemini (or deterministic engine)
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
      // Resilient fallback
      const fallback = generateDeterministicPlan(envData, profile, engineResult);
      setPlan(fallback);
      setStatusMessage("Synthesized plan using verified clean-air engine rules.");
      setTimeout(() => setStatusMessage(null), 3500);
    } finally {
      setIsGeneratingPlan(false);
    }
  };

  // Scroll to personalization form
  const scrollToPersonalization = () => {
    profileRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  // Calculate live personal exposure score
  const liveExposureScore = calculatePersonalExposureScore(
    engineResult.baselineExposureScore,
    committedActions,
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
        {/* ARIA Live Status Announcements */}
        <div aria-live="polite" className="sr-only">
          {statusMessage}
        </div>

        {/* Temporary floating alert when status changes */}
        {statusMessage && (
          <div
            role="status"
            className="fixed bottom-4 right-4 z-50 bg-slate-900 text-white text-xs px-4 py-2.5 rounded-xl shadow-lg border border-slate-700 animate-fade-in flex items-center gap-2"
          >
            <span>ℹ️</span> {statusMessage}
          </div>
        )}

        {/* Hero Section & Search Header */}
        <section aria-labelledby="hero-title" className="flex flex-col gap-4">
          <div className="flex flex-col gap-1">
            <h1 id="hero-title" className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              Air<span className="text-teal-600 dark:text-teal-400">Ally</span>: Urban Clean-Air Navigator
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              {t.tagline} — Winter Smog & Community Defense
            </p>
          </div>

          {/* Location Autocomplete & Geolocation */}
          <LocationSearch
            currentCity={envData.city}
            onSelectLocation={handleSelectLocation}
            currentLang={lang}
          />
        </section>

        {/* Top 3 Instant Actions Banner (<10s Value) */}
        <TopActionsBanner
          topActions={engineResult.topActions}
          onOpenPersonalization={scrollToPersonalization}
          currentLang={lang}
        />

        {/* Live Multi-Pollutant AQI Dashboard & 24h Forecast */}
        <section aria-label="Air Quality Dashboard">
          <AqiDashboard data={envData} currentLang={lang} />
        </section>

        {/* Interactive Personal Exposure Score Meter */}
        <ExposureScoreMeter
          baselineScore={engineResult.baselineExposureScore}
          currentScore={liveExposureScore}
          committedActionIds={committedActions}
          allActions={engineResult.allActions}
          onToggleAction={handleToggleAction}
          currentLang={lang}
        />

        {/* Personalized Comprehensive Plan Card */}
        <PlanCard
          plan={plan}
          currentLang={lang}
          onPrint={() => setShowPrintModal(true)}
        />

        {/* Lifestyle Profile Form (No account needed) */}
        <div ref={profileRef} id="personalize-section">
          <ProfileForm
            profile={profile}
            onChange={handleProfileChange}
            onSubmit={handleGeneratePlan}
            isGenerating={isGeneratingPlan}
            currentLang={lang}
          />
        </div>

        {/* Context-Grounded Chat Follow-up */}
        <ChatAssistant env={envData} currentLang={lang} />

        {/* Neighbourhood Clean-Air Action Hub & Checklist */}
        <CommunityChecklist
          city={envData.city}
          aqi={envData.pollutants.us_aqi}
          currentLang={lang}
        />
      </main>

      <PrivacyBanner currentLang={lang} onClearData={handleClearData} />

      {/* Printable Sheet Modal */}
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
