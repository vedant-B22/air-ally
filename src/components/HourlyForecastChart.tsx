import React, { useState } from "react";
import { HourlyForecastItem } from "@/types";
import { getAqiCategory } from "@/constants/aqi";
import { Language, translations } from "@/lib/i18n/translations";

interface HourlyForecastChartProps {
  hourly: HourlyForecastItem[];
  currentLang: Language;
}

export const HourlyForecastChart: React.FC<HourlyForecastChartProps> = ({
  hourly,
  currentLang,
}) => {
  const t = translations[currentLang];
  const [showTable, setShowTable] = useState(false);

  if (!hourly || hourly.length === 0) {
    return null;
  }

  // Calculate chart scales
  const chartHeight = 120;
  const chartWidth = 580;
  const paddingX = 20;
  const paddingY = 20;

  const aqiValues = hourly.map((h) => h.us_aqi);
  const maxAqi = Math.max(300, ...aqiValues);
  const minAqi = Math.max(0, Math.min(...aqiValues) - 20);

  const getX = (index: number) => {
    return paddingX + (index / (hourly.length - 1)) * (chartWidth - 2 * paddingX);
  };

  const getY = (val: number) => {
    const range = maxAqi - minAqi || 1;
    const normalized = (val - minAqi) / range;
    return chartHeight - paddingY - normalized * (chartHeight - 2 * paddingY);
  };

  // Build SVG path
  const points = hourly.map((h, i) => `${getX(i)},${getY(h.us_aqi)}`).join(" ");

  // Closed area polygon for gradient fill
  const areaPoints = `${getX(0)},${chartHeight - paddingY} ${points} ${getX(
    hourly.length - 1
  )},${chartHeight - paddingY}`;

  return (
    <div className="w-full flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-2">
          <span>📈</span> {t.forecast24h}
        </h3>
        <button
          type="button"
          onClick={() => setShowTable(!showTable)}
          className="text-xs text-teal-700 dark:text-teal-400 hover:underline font-medium focus:outline-none focus:ring-1 focus:ring-teal-500 rounded px-1"
          aria-expanded={showTable}
        >
          {showTable ? t.viewAsChart : t.viewAsTable}
        </button>
      </div>

      {!showTable ? (
        <div className="w-full overflow-x-auto bg-slate-50 dark:bg-slate-800/60 rounded-xl p-3 border border-slate-200 dark:border-slate-700/80">
          <svg
            viewBox={`0 0 ${chartWidth} ${chartHeight}`}
            className="w-full h-32 overflow-visible select-none"
            role="img"
            aria-label="24-hour Air Quality Index forecast chart showing expected AQI levels throughout the day and night"
          >
            <defs>
              <linearGradient id="aqiAreaGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#0d9488" stopOpacity="0.35" />
                <stop offset="100%" stopColor="#0d9488" stopOpacity="0.0" />
              </linearGradient>
            </defs>

            {/* Threshold guide lines */}
            <line
              x1={paddingX}
              y1={getY(100)}
              x2={chartWidth - paddingX}
              y2={getY(100)}
              stroke="#cbd5e1"
              strokeDasharray="3 3"
              strokeWidth="0.8"
            />
            <line
              x1={paddingX}
              y1={getY(200)}
              x2={chartWidth - paddingX}
              y2={getY(200)}
              stroke="#fca5a5"
              strokeDasharray="3 3"
              strokeWidth="0.8"
            />

            {/* Fill Area */}
            <polygon points={areaPoints} fill="url(#aqiAreaGradient)" />

            {/* Line */}
            <polyline
              fill="none"
              stroke="#0f766e"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              points={points}
            />

            {/* Hourly Data Points */}
            {hourly.map((item, idx) => {
              if (idx % 2 !== 0 && !item.isBestHour && !item.isWorstHour) return null;
              const cx = getX(idx);
              const cy = getY(item.us_aqi);
              const category = getAqiCategory(item.us_aqi);

              return (
                <g key={item.time}>
                  <circle
                    cx={cx}
                    cy={cy}
                    r={item.isBestHour || item.isWorstHour ? 5 : 3.5}
                    fill={category.color}
                    stroke="#ffffff"
                    strokeWidth="1.5"
                  />
                  <text
                    x={cx}
                    y={cy - 8}
                    textAnchor="middle"
                    fontSize="9"
                    fontWeight={item.isBestHour || item.isWorstHour ? "700" : "500"}
                    fill={category.color}
                  >
                    {item.us_aqi}
                  </text>
                  <text
                    x={cx}
                    y={chartHeight - 4}
                    textAnchor="middle"
                    fontSize="8.5"
                    fill="#64748b"
                  >
                    {item.displayTime}
                  </text>
                </g>
              );
            })}
          </svg>

          {/* Go outside heat-strip badges */}
          <div className="mt-2 pt-2 border-t border-slate-200 dark:border-slate-700/60 flex items-center justify-between gap-1 overflow-x-auto text-[11px]">
            {hourly.slice(0, 12).map((item) => (
              <div
                key={item.time}
                className="flex flex-col items-center min-w-[36px] text-center"
              >
                <span className="text-[10px] text-slate-400">{item.displayTime.split(" ")[0]}</span>
                <span
                  className={`mt-0.5 px-1 rounded text-[9px] font-semibold ${
                    item.outdoorSuitability === "safe"
                      ? "bg-teal-100 text-teal-800 dark:bg-teal-900/60 dark:text-teal-200"
                      : item.outdoorSuitability === "caution"
                      ? "bg-amber-100 text-amber-800 dark:bg-amber-900/60 dark:text-amber-200"
                      : "bg-red-100 text-red-800 dark:bg-red-900/60 dark:text-red-200"
                  }`}
                >
                  {item.outdoorSuitability === "safe"
                    ? "✓ Safe"
                    : item.outdoorSuitability === "caution"
                    ? "Care"
                    : "Avoid"}
                </span>
              </div>
            ))}
          </div>
        </div>
      ) : (
        /* Accessible Data Table Fallback */
        <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-700">
          <table className="w-full text-left text-xs">
            <caption className="sr-only">24-hour Air Quality Index data table</caption>
            <thead className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
              <tr>
                <th scope="col" className="px-3 py-2">{t.time}</th>
                <th scope="col" className="px-3 py-2">{t.aqi}</th>
                <th scope="col" className="px-3 py-2">PM2.5 (µg/m³)</th>
                <th scope="col" className="px-3 py-2">{t.suitability}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {hourly.map((row) => {
                const cat = getAqiCategory(row.us_aqi);
                return (
                  <tr
                    key={row.time}
                    className={`hover:bg-slate-50 dark:hover:bg-slate-800/50 ${
                      row.isBestHour ? "bg-teal-50/60 dark:bg-teal-950/20" : ""
                    } ${row.isWorstHour ? "bg-red-50/60 dark:bg-red-950/20" : ""}`}
                  >
                    <td className="px-3 py-1.5 font-medium text-slate-800 dark:text-slate-200">
                      {row.displayTime}
                      {row.isBestHour && <span className="ml-1 text-[10px] text-teal-600 font-bold">★ Best</span>}
                      {row.isWorstHour && <span className="ml-1 text-[10px] text-red-600 font-bold">⚠️ Peak</span>}
                    </td>
                    <td className="px-3 py-1.5 font-bold" style={{ color: cat.color }}>
                      {row.us_aqi} ({cat.label})
                    </td>
                    <td className="px-3 py-1.5 text-slate-600 dark:text-slate-400">
                      {row.pm2_5}
                    </td>
                    <td className="px-3 py-1.5 capitalize text-slate-700 dark:text-slate-300">
                      {row.outdoorSuitability}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
