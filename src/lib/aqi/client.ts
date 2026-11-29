import {
  CurrentEnvironmentData,
  HourlyForecastItem,
  PollutantValues,
  WeatherValues,
  DominantPollutant,
} from "@/types";
import { aqiDataCache, getCoordCacheKey } from "./cache";
import { logger } from "@/lib/logger";

const CACHE_TTL_MS = 10 * 60 * 1000; // 10 minutes
const FETCH_TIMEOUT_MS = 6000;

/**
 * Fallback baseline data for Delhi in winter smog conditions.
 * Ensures the app never breaks even in offline or network-blocked environments.
 */
export const FALLBACK_DELHI_DATA: CurrentEnvironmentData = {
  city: "Delhi",
  country: "India",
  latitude: 28.6139,
  longitude: 77.209,
  timezone: "Asia/Kolkata",
  timestamp: new Date().toISOString(),
  pollutants: {
    us_aqi: 285,
    pm2_5: 235.4,
    pm10: 382.1,
    no2: 68.2,
    o3: 24.1,
    dominantPollutant: "pm2_5",
  },
  weather: {
    temperature: 19.5,
    humidity: 78,
    windSpeed: 3.2,
    weatherCode: 71, // Fog/Haze
    isStagnant: true,
  },
  hourly: Array.from({ length: 24 }).map((_, i) => {
    const hour = (new Date().getHours() + i) % 24;
    // Smog peaks early morning (5-9 AM) and late evening (7-11 PM)
    const isPeak = (hour >= 6 && hour <= 9) || (hour >= 19 && hour <= 23);
    const aqi = isPeak ? 310 + ((i * 7) % 40) : 220 + ((i * 5) % 50);
    return {
      time: new Date(Date.now() + i * 3600000).toISOString(),
      hour,
      displayTime: `${hour === 0 ? 12 : hour > 12 ? hour - 12 : hour} ${hour >= 12 ? "PM" : "AM"}`,
      us_aqi: aqi,
      pm2_5: Math.round(aqi * 0.8),
      pm10: Math.round(aqi * 1.3),
      temperature: 18 + (hour >= 12 && hour <= 16 ? 5 : 0),
      windSpeed: 3.5,
      isBestHour: hour >= 13 && hour <= 15,
      isWorstHour: hour >= 7 && hour <= 8,
      outdoorSuitability: aqi > 250 ? "avoid" : "caution",
    };
  }),
  bestOutdoorHours: [],
  worstOutdoorHours: [],
};

// Populate best & worst on fallback
FALLBACK_DELHI_DATA.bestOutdoorHours = FALLBACK_DELHI_DATA.hourly.filter((h) => h.isBestHour);
FALLBACK_DELHI_DATA.worstOutdoorHours = FALLBACK_DELHI_DATA.hourly.filter((h) => h.isWorstHour);

/**
 * Determines dominant pollutant based on normalized standard ratios.
 */
export function determineDominantPollutant(
  pm2_5: number,
  pm10: number,
  no2: number,
  o3: number
): DominantPollutant {
  // Relative severity weights based on WHO daily threshold ratios
  const pm25Weight = pm2_5 / 15;
  const pm10Weight = pm10 / 45;
  const no2Weight = no2 / 25;
  const o3Weight = o3 / 100;

  const maxWeight = Math.max(pm25Weight, pm10Weight, no2Weight, o3Weight);
  if (maxWeight === pm25Weight) return "pm2_5";
  if (maxWeight === pm10Weight) return "pm10";
  if (maxWeight === no2Weight) return "no2";
  return "o3";
}

/**
 * Fetches combined Air Quality and Weather data from Open-Meteo with caching and timeout.
 */
export async function getEnvironmentData(
  lat: number,
  lon: number,
  cityName = "Delhi",
  countryName = "India"
): Promise<CurrentEnvironmentData> {
  const cacheKey = getCoordCacheKey(lat, lon);
  const cached = aqiDataCache.get<CurrentEnvironmentData>(cacheKey);
  if (cached) {
    return cached;
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);

  try {
    const airQualityUrl = `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${lat}&longitude=${lon}&current=us_aqi,pm2_5,pm10,nitrogen_dioxide,ozone&hourly=us_aqi,pm2_5,pm10&forecast_days=2&timezone=auto`;
    const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code&hourly=temperature_2m,wind_speed_10m&forecast_days=2&timezone=auto`;

    const [aqiRes, weatherRes] = await Promise.all([
      fetch(airQualityUrl, { signal: controller.signal, next: { revalidate: 600 } }),
      fetch(weatherUrl, { signal: controller.signal, next: { revalidate: 600 } }),
    ]);

    clearTimeout(timeoutId);

    if (!aqiRes.ok || !weatherRes.ok) {
      throw new Error(`Open-Meteo HTTP error: AQI=${aqiRes.status}, Weather=${weatherRes.status}`);
    }

    const aqiJson = await aqiRes.json();
    const weatherJson = await weatherRes.json();

    const currentAqi = aqiJson.current?.us_aqi ?? 150;
    const pm2_5 = aqiJson.current?.pm2_5 ?? 55;
    const pm10 = aqiJson.current?.pm10 ?? 90;
    const no2 = aqiJson.current?.nitrogen_dioxide ?? 35;
    const o3 = aqiJson.current?.ozone ?? 20;

    const temperature = weatherJson.current?.temperature_2m ?? 20;
    const humidity = weatherJson.current?.relative_humidity_2m ?? 60;
    const windSpeed = weatherJson.current?.wind_speed_10m ?? 8;
    const weatherCode = weatherJson.current?.weather_code ?? 0;
    const isStagnant = windSpeed < 5;

    // Process next 24 hours
    const hourlyTimes: string[] = aqiJson.hourly?.time || [];
    const hourlyAqis: number[] = aqiJson.hourly?.us_aqi || [];
    const hourlyPm25: number[] = aqiJson.hourly?.pm2_5 || [];
    const hourlyPm10: number[] = aqiJson.hourly?.pm10 || [];
    const hourlyTemps: number[] = weatherJson.hourly?.temperature_2m || [];
    const hourlyWinds: number[] = weatherJson.hourly?.wind_speed_10m || [];

    // Find current hour index using the location's local time via utc_offset_seconds
    const utcOffsetMs =
      typeof aqiJson.utc_offset_seconds === "number" ? aqiJson.utc_offset_seconds * 1000 : 0;
    const localNowPrefix = new Date(Date.now() + utcOffsetMs).toISOString().slice(0, 13);
    let startIndex = hourlyTimes.findIndex((t) => t >= localNowPrefix);
    if (startIndex === -1) startIndex = 0;

    const next24: HourlyForecastItem[] = [];
    for (let i = 0; i < 24 && startIndex + i < hourlyTimes.length; i++) {
      const idx = startIndex + i;
      const rawTime = hourlyTimes[idx];
      if (!rawTime) continue;
      const parsedHour = Number(rawTime.slice(11, 13));
      const hour =
        rawTime.length >= 13 && Number.isInteger(parsedHour) && parsedHour >= 0 && parsedHour <= 23
          ? parsedHour
          : new Date(rawTime).getHours();
      const aqiVal = hourlyAqis[idx] ?? currentAqi;

      next24.push({
        time: rawTime,
        hour,
        displayTime: `${hour === 0 ? 12 : hour > 12 ? hour - 12 : hour} ${hour >= 12 ? "PM" : "AM"}`,
        us_aqi: aqiVal,
        pm2_5: hourlyPm25[idx] ?? pm2_5,
        pm10: hourlyPm10[idx] ?? pm10,
        temperature: hourlyTemps[idx] ?? temperature,
        windSpeed: hourlyWinds[idx] ?? windSpeed,
        isBestHour: false,
        isWorstHour: false,
        outdoorSuitability: aqiVal <= 100 ? "safe" : aqiVal <= 200 ? "caution" : "avoid",
      });
    }

    // Flag best (lowest AQI) and worst (highest AQI) hours
    if (next24.length > 0) {
      const sortedByAqi = [...next24].sort((a, b) => a.us_aqi - b.us_aqi);
      const minAqi = sortedByAqi[0]?.us_aqi;
      const maxAqi = sortedByAqi[sortedByAqi.length - 1]?.us_aqi;

      if (minAqi !== undefined && maxAqi !== undefined) {
        next24.forEach((item) => {
          if (item.us_aqi === minAqi) item.isBestHour = true;
          if (item.us_aqi === maxAqi) item.isWorstHour = true;
        });
      }
    }

    const pollutants: PollutantValues = {
      us_aqi: currentAqi,
      pm2_5,
      pm10,
      no2,
      o3,
      dominantPollutant: determineDominantPollutant(pm2_5, pm10, no2, o3),
    };

    const weather: WeatherValues = {
      temperature,
      humidity,
      windSpeed,
      weatherCode,
      isStagnant,
    };

    const result: CurrentEnvironmentData = {
      city: cityName,
      country: countryName,
      latitude: lat,
      longitude: lon,
      timezone: aqiJson.timezone || "auto",
      timestamp: new Date().toISOString(),
      pollutants,
      weather,
      hourly: next24,
      bestOutdoorHours: next24.filter((h) => h.isBestHour),
      worstOutdoorHours: next24.filter((h) => h.isWorstHour),
    };

    aqiDataCache.set(cacheKey, result, CACHE_TTL_MS);
    return result;
  } catch (err) {
    clearTimeout(timeoutId);
    logger.warn("Failed to fetch live Open-Meteo data, using fallback baseline", err);

    // Provide fallback with requested coordinates & city name
    return {
      ...FALLBACK_DELHI_DATA,
      city: cityName,
      country: countryName,
      latitude: lat,
      longitude: lon,
      timestamp: new Date().toISOString(),
    };
  }
}
