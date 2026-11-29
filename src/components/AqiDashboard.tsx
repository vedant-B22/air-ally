import React from "react";
import { CurrentEnvironmentData } from "@/types";
import { getAqiCategory } from "@/constants/aqi";
import { AqiBadge } from "./AqiBadge";
import { HourlyForecastChart } from "./HourlyForecastChart";
import { Language, translations } from "@/lib/i18n/translations";

interface AqiDashboardProps {
  data: CurrentEnvironmentData;
  currentLang: Language;
  isSampleData?: boolean;
}

export const AqiDashboard: React.FC<AqiDashboardProps> = ({ data, currentLang, isSampleData = false }) => {
  const t = translations[currentLang];
  const { pollutants, weather, city, country, bestOutdoorHours, worstOutdoorHours } = data;
  const category = getAqiCategory(pollutants.us_aqi);

  const bestHour = bestOutdoorHours[0]?.displayTime || "1:00 PM - 3:00 PM";
  const worstHour = worstOutdoorHours[0]?.displayTime || "7:00 AM - 9:00 AM";

  return (
    <div className="w-full rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm p-4 sm:p-6 flex flex-col gap-6">
      {/* City and Category Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
              {city}
            </h2>
            {country && (
              <span className="text-xs font-semibold px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
                {country}
              </span>
            )}
            {isSampleData && (
              <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-amber-100 dark:bg-amber-950/60 text-amber-900 dark:text-amber-200 border border-amber-300 dark:border-amber-800">
                Sample / Baseline Data
              </span>
            )}
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5" suppressHydrationWarning>
            Updated: {new Date(data.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
          </p>
        </div>

        <AqiBadge aqi={pollutants.us_aqi} size="lg" />
      </div>

      {/* Main Stats Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        {/* AQI & Category Box */}
        <div
          className="col-span-2 rounded-xl p-4 border flex flex-col justify-between"
          style={{
            backgroundColor: category.bgColor,
            borderColor: category.borderColor,
          }}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-800">
              {t.currentAqi}
            </span>
            <span className="text-2xl" aria-hidden="true">
              {category.icon}
            </span>
          </div>
          <div className="mt-2">
            <span
              className="text-4xl sm:text-5xl font-black tracking-tight"
              style={{ color: category.color }}
            >
              {pollutants.us_aqi}
            </span>
            <p className="text-xs font-medium mt-1" style={{ color: category.textColor }}>
              {category.generalAdvisory}
            </p>
          </div>
        </div>

        {/* PM2.5 Metric */}
        <div className="rounded-xl p-3.5 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 flex flex-col justify-between">
          <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">
            PM2.5 Concentration
          </span>
          <div className="mt-2">
            <div className="text-2xl font-bold text-slate-900 dark:text-white">
              {Math.round(pollutants.pm2_5)} <span className="text-xs font-normal text-slate-600 dark:text-slate-300">µg/m³</span>
            </div>
            <span className="text-[11px] text-slate-500 dark:text-slate-400 block mt-0.5">
              WHO limit: 15 µg/m³
            </span>
          </div>
        </div>

        {/* PM10 Metric */}
        <div className="rounded-xl p-3.5 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 flex flex-col justify-between">
          <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">
            PM10 Concentration
          </span>
          <div className="mt-2">
            <div className="text-2xl font-bold text-slate-900 dark:text-white">
              {Math.round(pollutants.pm10)} <span className="text-xs font-normal text-slate-600 dark:text-slate-300">µg/m³</span>
            </div>
            <span className="text-[11px] text-slate-500 dark:text-slate-400 block mt-0.5">
              Coarse dust particles
            </span>
          </div>
        </div>
      </div>

      {/* Atmospheric & Weather Indicators */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs text-slate-600 dark:text-slate-300 bg-slate-50/70 dark:bg-slate-800/50 p-3 rounded-xl border border-slate-200/60 dark:border-slate-700/60">
        <div>
          <span className="text-slate-600 dark:text-slate-300 block">{t.temperature}:</span>
          <span className="font-semibold">{weather.temperature}°C</span>
        </div>
        <div>
          <span className="text-slate-600 dark:text-slate-300 block">{t.humidity}:</span>
          <span className="font-semibold">{weather.humidity}%</span>
        </div>
        <div>
          <span className="text-slate-600 dark:text-slate-300 block">{t.windSpeed}:</span>
          <span className="font-semibold">{weather.windSpeed} km/h</span>
        </div>
        <div>
          <span className="text-slate-600 dark:text-slate-300 block">{t.dominantPollutant}:</span>
          <span className="font-semibold uppercase text-teal-700 dark:text-teal-400">
            {pollutants.dominantPollutant.replace("_", ".")}
          </span>
        </div>
      </div>

      {/* Winter Inversion / Stagnant Air Banner */}
      {weather.isStagnant && (
        <div
          role="note"
          className="flex items-start gap-2.5 p-3 rounded-xl bg-purple-50 dark:bg-purple-950/40 border border-purple-200 dark:border-purple-900 text-xs text-purple-900 dark:text-purple-200"
        >
          <span className="text-base" aria-hidden="true">
            🌫️
          </span>
          <div>
            <strong className="font-semibold">{t.stagnantAir}: </strong>
            Low wind speed ({weather.windSpeed} km/h) creates a thermal boundary inversion, trapping vehicle emissions and fine dust close to the ground. Smog will linger until solar warming peaks midday.
          </div>
        </div>
      )}

      {/* Best vs Worst Hours Guidance */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="p-3.5 rounded-xl bg-teal-50/70 dark:bg-teal-950/30 border border-teal-200 dark:border-teal-900 flex items-center gap-3">
          <span className="text-2xl" aria-hidden="true">☀️</span>
          <div>
            <span className="text-xs font-semibold text-teal-900 dark:text-teal-200 uppercase tracking-wider block">
              {t.bestHoursToStepOut}
            </span>
            <span className="text-sm font-bold text-teal-950 dark:text-teal-100">
              {bestHour}
            </span>
            <p className="text-[11px] text-teal-800/80 dark:text-teal-300 mt-0.5">
              Atmospheric mixing is highest; lowest particulate concentration of the day.
            </p>
          </div>
        </div>

        <div className="p-3.5 rounded-xl bg-red-50/70 dark:bg-red-950/30 border border-red-200 dark:border-red-900 flex items-center gap-3">
          <span className="text-2xl" aria-hidden="true">🛑</span>
          <div>
            <span className="text-xs font-semibold text-red-900 dark:text-red-200 uppercase tracking-wider block">
              {t.worstSmogHours}
            </span>
            <span className="text-sm font-bold text-red-950 dark:text-red-100">
              {worstHour}
            </span>
            <p className="text-[11px] text-red-800/80 dark:text-red-300 mt-0.5">
              Cold nocturnal inversion traps localized emissions; strictly avoid outdoor cardio.
            </p>
          </div>
        </div>
      </div>

      {/* Hourly Forecast Chart */}
      <HourlyForecastChart hourly={data.hourly} currentLang={currentLang} />
    </div>
  );
};
