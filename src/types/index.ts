/**
 * Core Types for AirAlly
 */

export type AqiBand =
  | "good"
  | "moderate"
  | "sensitive"
  | "unhealthy"
  | "very_unhealthy"
  | "hazardous";

export interface AqiCategoryInfo {
  band: AqiBand;
  label: string;
  min: number;
  max: number;
  color: string;
  bgColor: string;
  borderColor: string;
  textColor: string;
  icon: string;
  generalAdvisory: string;
  sensitiveAdvisory: string;
}

export type DominantPollutant = "pm2_5" | "pm10" | "no2" | "o3" | "co" | "so2";

export interface PollutantValues {
  us_aqi: number;
  pm2_5: number; // µg/m³
  pm10: number; // µg/m³
  no2: number; // µg/m³
  o3: number; // µg/m³
  dominantPollutant: DominantPollutant;
}

export interface WeatherValues {
  temperature: number; // °C
  humidity: number; // %
  windSpeed: number; // km/h
  weatherCode: number;
  isStagnant: boolean; // windSpeed < 5 km/h
}

export interface HourlyForecastItem {
  time: string; // ISO string
  hour: number; // 0-23
  displayTime: string; // "9 AM"
  us_aqi: number;
  pm2_5: number;
  pm10: number;
  temperature: number;
  windSpeed: number;
  isBestHour: boolean;
  isWorstHour: boolean;
  outdoorSuitability: "safe" | "caution" | "avoid";
}

export interface CurrentEnvironmentData {
  city: string;
  country: string;
  latitude: number;
  longitude: number;
  timezone: string;
  timestamp: string;
  pollutants: PollutantValues;
  weather: WeatherValues;
  hourly: HourlyForecastItem[];
  bestOutdoorHours: HourlyForecastItem[];
  worstOutdoorHours: HourlyForecastItem[];
}

export type CommuteMode =
  | "walk"
  | "bike"
  | "two_wheeler"
  | "bus"
  | "metro"
  | "car";

export type WorkStyle = "wfh" | "office" | "outdoor";

export type HomeType = "apartment" | "independent";

export type CookingFuel = "lpg" | "induction" | "biomass";

export type BudgetTier = "low" | "medium" | "high";

export type ExerciseHabit =
  | "indoor"
  | "outdoor_regular"
  | "outdoor_light"
  | "none";

export interface HouseholdVulnerabilities {
  hasChildren: boolean;
  hasElderly: boolean;
  hasPregnant: boolean;
  hasRespiratory: boolean;
  hasPets: boolean;
}

export interface LifestyleProfile {
  household: HouseholdVulnerabilities;
  commuteMode: CommuteMode;
  workStyle: WorkStyle;
  homeType: HomeType;
  hasWindowsSealed: boolean;
  hasAC: boolean;
  hasPurifier: boolean;
  cookingFuel: CookingFuel;
  budget: BudgetTier;
  exerciseHabits: ExerciseHabit;
}

export type ActionCategory =
  | "routine"
  | "indoor_hack"
  | "sustainable_alternative"
  | "community";

export type ConfidenceGrade = "evidence_based" | "estimate";

export interface ImpactExplainer {
  exposureReductionPercent: number; // e.g. 85 = cuts 85% exposure
  emissionsAvoidedGramsCo2: number; // e.g. 450
  confidence: ConfidenceGrade;
  source: string;
  mechanism: string;
}

export interface ActionItem {
  id: string;
  category: ActionCategory;
  title: string;
  description: string;
  timing: "morning" | "afternoon" | "evening" | "all_day";
  costTier: "free" | "low" | "medium" | "high";
  impact: ImpactExplainer;
  isHighPriority: boolean;
  mythBuster?: string;
}

export type OverallRiskLevel =
  | "low"
  | "moderate"
  | "high"
  | "very_high"
  | "critical";

export interface DecisionEngineResult {
  riskLevel: OverallRiskLevel;
  riskScore: number; // 0-100
  riskSummary: string;
  vulnerabilityCount: number;
  topActions: ActionItem[];
  allActions: ActionItem[];
  baselineExposureScore: number; // 0-100 (100 = highest unfiltered exposure)
  potentialExposureScore: number; // 0-100 after applying recommendations
  stagnationWarning: boolean;
}

export interface DailyRoutineStep {
  timeBlock: "morning" | "afternoon" | "evening";
  headline: string;
  actions: string[];
  recommendedWindow?: string;
  avoidWindow?: string;
  commuteGuidance: string;
}

export interface IndoorHackItem {
  title: string;
  cost: "free" | "low" | "medium";
  effectiveness: "high" | "medium";
  description: string;
  scientificTruth: string; // Explains what works vs what doesn't (e.g. wet mop vs plants)
}

export interface SustainableAlternativeItem {
  domain: "commute" | "energy_cooking" | "waste_community";
  title: string;
  action: string;
  co2SavedPerWeek: string;
  exposureBenefit: string;
}

export interface GeneratedPlan {
  summary: string;
  routine: DailyRoutineStep[];
  indoorHacks: IndoorHackItem[];
  sustainableAlternatives: SustainableAlternativeItem[];
  communityAction: string;
  isAiGenerated: boolean;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: number;
}
