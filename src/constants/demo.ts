import { CurrentEnvironmentData, LifestyleProfile } from "@/types";

export const SAMPLE_DEMO_PROFILE: LifestyleProfile = {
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

export const DEFAULT_PROFILE: LifestyleProfile = {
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

const demoHourly = Array.from({ length: 24 }).map((_, i) => {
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
    outdoorSuitability: (aqi > 250 ? "avoid" : "caution") as "avoid" | "caution",
  };
});

export const SAMPLE_DEMO_ENV: CurrentEnvironmentData = {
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
  hourly: demoHourly,
  bestOutdoorHours: demoHourly.filter((h) => h.isBestHour),
  worstOutdoorHours: demoHourly.filter((h) => h.isWorstHour),
};
