import React from "react";
import { HourlyForecastItem } from "@/types";
import { getAqiCategory } from "@/constants/aqi";

interface ForecastTableProps {
  hourly: HourlyForecastItem[];
  labels: {
    time: string;
    aqi: string;
    suitability: string;
  };
}

export const ForecastTable: React.FC<ForecastTableProps> = ({ hourly, labels }) => {
  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-700">
      <table className="w-full text-left text-xs">
        <caption className="sr-only">24-hour Air Quality Index data table</caption>
        <thead className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
          <tr>
            <th scope="col" className="px-3 py-2">{labels.time}</th>
            <th scope="col" className="px-3 py-2">{labels.aqi}</th>
            <th scope="col" className="px-3 py-2">PM2.5 (µg/m³)</th>
            <th scope="col" className="px-3 py-2">{labels.suitability}</th>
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
  );
};
