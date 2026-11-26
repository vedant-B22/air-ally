import { AqiBand, AqiCategoryInfo } from "@/types";

/**
 * US EPA Air Quality Index (AQI) standard thresholds and descriptions.
 * Sources: US EPA AirNow Standards & WHO Global Air Quality Guidelines (2021).
 */
export const AQI_THRESHOLDS = {
  GOOD_MAX: 50,
  MODERATE_MAX: 100,
  SENSITIVE_MAX: 150,
  UNHEALTHY_MAX: 200,
  VERY_UNHEALTHY_MAX: 300,
  HAZARDOUS_MAX: 500,
} as const;

export const AQI_CATEGORIES: Record<AqiBand, AqiCategoryInfo> = {
  good: {
    band: "good",
    label: "Good",
    min: 0,
    max: 50,
    color: "#0f766e", // Teal 700 (high contrast against light backgrounds)
    bgColor: "#f0fdfa", // Teal 50
    borderColor: "#99f6e4", // Teal 200
    textColor: "#134e4a", // Teal 900
    icon: "🌱",
    generalAdvisory: "Air quality is considered satisfactory, and air pollution poses little or no risk.",
    sensitiveAdvisory: "Enjoy normal outdoor activities.",
  },
  moderate: {
    band: "moderate",
    label: "Moderate",
    min: 51,
    max: 100,
    color: "#b45309", // Amber 700
    bgColor: "#fffbeb", // Amber 50
    borderColor: "#fde68a", // Amber 200
    textColor: "#78350f", // Amber 900
    icon: "⛅",
    generalAdvisory: "Air quality is acceptable; however, unusually sensitive people should consider limiting prolonged outdoor exertion.",
    sensitiveAdvisory: "Consider reducing heavy exertion if coughing or shortness of breath occurs.",
  },
  sensitive: {
    band: "sensitive",
    label: "Unhealthy for Sensitive Groups",
    min: 101,
    max: 150,
    color: "#c2410c", // Orange 700
    bgColor: "#fff7ed", // Orange 50
    borderColor: "#fed7aa", // Orange 200
    textColor: "#7c2d12", // Orange 900
    icon: "⚠️",
    generalAdvisory: "Members of sensitive groups (children, elderly, respiratory/cardiac conditions) may experience health effects.",
    sensitiveAdvisory: "Reduce prolonged outdoor exertion. Take frequent breaks and do less intense activities.",
  },
  unhealthy: {
    band: "unhealthy",
    label: "Unhealthy",
    min: 151,
    max: 200,
    color: "#b91c1c", // Red 700
    bgColor: "#fef2f2", // Red 50
    borderColor: "#fecaca", // Red 200
    textColor: "#7f1d1d", // Red 900
    icon: "😷",
    generalAdvisory: "Some members of the general public may experience health effects; members of sensitive groups may experience more serious effects.",
    sensitiveAdvisory: "Avoid prolonged outdoor exertion. Wear a certified N95 respirator if stepping outside.",
  },
  very_unhealthy: {
    band: "very_unhealthy",
    label: "Very Unhealthy",
    min: 201,
    max: 300,
    color: "#6d28d9", // Purple 700
    bgColor: "#faf5ff", // Purple 50
    borderColor: "#e9d5ff", // Purple 200
    textColor: "#4c1d95", // Purple 900
    icon: "🚨",
    generalAdvisory: "Health alert: The risk of health effects is increased for everyone. Winter smog inversion in effect.",
    sensitiveAdvisory: "Remain indoors with clean air measures. Keep windows and doors tightly sealed.",
  },
  hazardous: {
    band: "hazardous",
    label: "Hazardous",
    min: 301,
    max: 500,
    color: "#831843", // Rose/Maroon 900
    bgColor: "#fff1f2", // Rose 50
    borderColor: "#fecdd3", // Rose 200
    textColor: "#4c0519", // Rose 950
    icon: "☠️",
    generalAdvisory: "Health warning of emergency conditions: Everyone is more likely to be affected by severe acute respiratory stress.",
    sensitiveAdvisory: "Strictly avoid all physical outdoor activity. Active mechanical filtration or evacuation to clean-air zones recommended.",
  },
};

/**
 * Returns the AQI category info for a given AQI value.
 */
export function getAqiCategory(aqi: number): AqiCategoryInfo {
  if (aqi <= AQI_THRESHOLDS.GOOD_MAX) return AQI_CATEGORIES.good;
  if (aqi <= AQI_THRESHOLDS.MODERATE_MAX) return AQI_CATEGORIES.moderate;
  if (aqi <= AQI_THRESHOLDS.SENSITIVE_MAX) return AQI_CATEGORIES.sensitive;
  if (aqi <= AQI_THRESHOLDS.UNHEALTHY_MAX) return AQI_CATEGORIES.unhealthy;
  if (aqi <= AQI_THRESHOLDS.VERY_UNHEALTHY_MAX) return AQI_CATEGORIES.very_unhealthy;
  return AQI_CATEGORIES.hazardous;
}
