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

const SAMPLE_DEMO_ENV: CurrentEnvironmentData = {
  city: "Delhi",
  country: "India",
  latitude: 28.6139,
  longitude: 77.209,
  timezone: "Asia/Kolkata",
  timestamp: new Date().toISOString(),
  pollutants: {
    us_aqi: 320,
    pm2_5: 270.5,
    pm10: 412.0,
    no2: 74.2,
    o3: 28.5,
    dominantPollutant: "pm2_5",
  },
  weather: {
    temperature: 17.5,
    humidity: 82,
    windSpeed: 2.8,
    weatherCode: 71,
    isStagnant: true,
  },
  hourly: Array.from({ length: 24 }).map((_, i) => {
    const hour = (8 + i) % 24;
    const isPeak = (hour >= 6 && hour <= 9) || (hour >= 19 && hour <= 23);
    const aqi = isPeak ? 345 + ((i * 5) % 25) : 260 + ((i * 8) % 40);
    return {
      time: new Date(Date.now() + i * 3600000).toISOString(),
      hour,
      displayTime: `${hour === 0 ? 12 : hour > 12 ? hour - 12 : hour} ${hour >= 12 ? "PM" : "AM"}`,
      us_aqi: aqi,
      pm2_5: Math.round(aqi * 0.85),
      pm10: Math.round(aqi * 1.3),
      temperature: 16 + (hour >= 12 && hour <= 16 ? 6 : 0),
      windSpeed: 2.8,
      isBestHour: hour >= 13 && hour <= 15,
      isWorstHour: hour >= 7 && hour <= 8,
      outdoorSuitability: aqi > 250 ? "avoid" : "caution",
    };
  }),
  bestOutdoorHours: [],
  worstOutdoorHours: [],
};
SAMPLE_DEMO_ENV.bestOutdoorHours = SAMPLE_DEMO_ENV.hourly.filter((h) => h.isBestHour);
SAMPLE_DEMO_ENV.worstOutdoorHours = SAMPLE_DEMO_ENV.hourly.filter((h) => h.isWorstHour);

const SAMPLE_DEMO_PROFILE: LifestyleProfile = {
  household: {
    hasChildren: true,
    hasElderly: true,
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
  budget: "medium",
  exerciseHabits: "outdoor_light",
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
  const [isDemoMode, setIsDemoMode] = useState(false);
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

  const activateDemoMode = () => {
    setIsDemoMode(true);
    setEnvData(SAMPLE_DEMO_ENV);
    setProfile(SAMPLE_DEMO_PROFILE);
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
  };

  const deactivateDemoMode = () => {
    setIsDemoMode(false);
    setEnvData(FALLBACK_DELHI_DATA);
    setProfile(DEFAULT_PROFILE);
    const engRes = runDecisionEngine({
      pollutants: FALLBACK_DELHI_DATA.pollutants,
      weather: FALLBACK_DELHI_DATA.weather,
      profile: DEFAULT_PROFILE,
    });
    setEngineResult(engRes);
    setPlan(generateDeterministicPlan(FALLBACK_DELHI_DATA, DEFAULT_PROFILE, engRes));
    setStatusMessage("Reset to standard live mode.");
    setTimeout(() => setStatusMessage(null), 3000);
  };

  // Load saved state from localStorage or activate demo mode on client mount
  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      if (params.get("demo") === "1") {
        activateDemoMode();
        return;
      }
    }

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

        {/* Demo Mode Notice Banner */}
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
              onClick={deactivateDemoMode}
              className="px-2.5 py-1 rounded-lg bg-amber-200 dark:bg-amber-900/60 hover:bg-amber-300 font-semibold text-[11px] transition-colors"
            >
              Exit Demo
            </button>
          </div>
        ) : (
          <div className="flex justify-end">
            <button
              type="button"
              onClick={activateDemoMode}
              className="text-xs text-slate-500 hover:text-teal-600 dark:text-slate-400 dark:hover:text-teal-400 flex items-center gap-1.5 transition-colors"
            >
              <span>🎯</span>
              <span>Launch Demo Walkthrough Scenario (?demo=1)</span>
            </button>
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
