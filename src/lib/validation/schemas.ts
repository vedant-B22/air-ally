import { z } from "zod";

/**
 * Sanitizes text by stripping HTML tags and control characters to prevent prompt injection & XSS.
 */
export function sanitizeInputText(input: string): string {
  if (typeof input !== "string") return "";
  return input
    .replace(/<[^>]*>?/gm, "") // Strip HTML tags
    .replace(/[\u0000-\u001F\u007F-\u009F]/g, "") // Remove ASCII control characters
    .trim();
}

export const HouseholdVulnerabilitiesSchema = z.object({
  hasChildren: z.boolean().default(false),
  hasElderly: z.boolean().default(false),
  hasPregnant: z.boolean().default(false),
  hasRespiratory: z.boolean().default(false),
  hasPets: z.boolean().default(false),
});

export const CommuteModeEnum = z.enum([
  "walk",
  "bike",
  "two_wheeler",
  "bus",
  "metro",
  "car",
]);

export const WorkStyleEnum = z.enum(["wfh", "office", "outdoor"]);

export const HomeTypeEnum = z.enum(["apartment", "independent"]);

export const CookingFuelEnum = z.enum(["lpg", "induction", "biomass"]);

export const BudgetTierEnum = z.enum(["low", "medium", "high"]);

export const ExerciseHabitEnum = z.enum([
  "indoor",
  "outdoor_regular",
  "outdoor_light",
  "none",
]);

export const LifestyleProfileSchema = z.object({
  household: HouseholdVulnerabilitiesSchema,
  commuteMode: CommuteModeEnum.default("metro"),
  workStyle: WorkStyleEnum.default("office"),
  homeType: HomeTypeEnum.default("apartment"),
  hasWindowsSealed: z.boolean().default(false),
  hasAC: z.boolean().default(false),
  hasPurifier: z.boolean().default(false),
  cookingFuel: CookingFuelEnum.default("lpg"),
  budget: BudgetTierEnum.default("medium"),
  exerciseHabits: ExerciseHabitEnum.default("indoor"),
});

export const CoordinatesSchema = z.object({
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
});

export const GeocodeQuerySchema = z.object({
  q: z
    .string()
    .min(2, "Search query must be at least 2 characters")
    .max(80, "Search query too long")
    .transform(sanitizeInputText),
});

export const HourlyForecastItemSchema = z.object({
  time: z.string().max(40).transform(sanitizeInputText),
  hour: z.number().int().min(0).max(23),
  displayTime: z.string().max(30).transform(sanitizeInputText),
  us_aqi: z.number().min(0).max(1000),
  pm2_5: z.number().min(0).max(2000),
  pm10: z.number().min(0).max(3000),
  temperature: z.number().min(-60).max(65),
  windSpeed: z.number().min(0).max(250),
  isBestHour: z.boolean(),
  isWorstHour: z.boolean(),
  outdoorSuitability: z.enum(["safe", "caution", "avoid"]),
});

export const AdviceRequestSchema = z.object({
  profile: LifestyleProfileSchema,
  city: z.string().min(1).max(100).transform(sanitizeInputText),
  aqi: z.number().min(0).max(1000),
  pm2_5: z.number().min(0).max(2000),
  pm10: z.number().min(0).max(3000),
  no2: z.number().min(0).max(2000).optional(),
  o3: z.number().min(0).max(2000).optional(),
  dominantPollutant: z.string().default("pm2_5"),
  temperature: z.number().min(-60).max(65),
  windSpeed: z.number().min(0).max(250),
  humidity: z.number().min(0).max(100),
  isStagnant: z.boolean().default(false),
  hourly: z.array(HourlyForecastItemSchema).max(48).optional(),
  bestOutdoorHours: z.array(HourlyForecastItemSchema).max(24).optional(),
  worstOutdoorHours: z.array(HourlyForecastItemSchema).max(24).optional(),
});

export const GeminiPlanResponseSchema = z.object({
  summary: z.string().min(10).max(1000),
  routine: z.array(
    z.object({
      timeBlock: z.enum(["morning", "afternoon", "evening"]),
      headline: z.string().min(3).max(200),
      actions: z.array(z.string().min(3).max(300)),
      recommendedWindow: z.string().optional(),
      avoidWindow: z.string().optional(),
      commuteGuidance: z.string().min(3).max(400),
    })
  ),
  indoorHacks: z.array(
    z.object({
      title: z.string().min(3).max(200),
      cost: z.enum(["free", "low", "medium"]),
      effectiveness: z.enum(["high", "medium"]),
      description: z.string().min(5).max(500),
      scientificTruth: z.string().min(5).max(500),
    })
  ),
  sustainableAlternatives: z.array(
    z.object({
      domain: z.enum(["commute", "energy_cooking", "waste_community"]),
      title: z.string().min(3).max(200),
      action: z.string().min(5).max(500),
      co2SavedPerWeek: z.string().min(2).max(100),
      exposureBenefit: z.string().min(5).max(300),
    })
  ),
  communityAction: z.string().min(5).max(600),
});

export const ChatRequestSchema = z.object({
  message: z
    .string()
    .min(1, "Question cannot be empty")
    .max(350, "Question must be under 350 characters")
    .transform(sanitizeInputText),
  context: z.object({
    city: z.string().max(80).transform(sanitizeInputText),
    aqi: z.number().min(0).max(1000),
    dominantPollutant: z.string().max(20),
    summary: z.string().max(300).transform(sanitizeInputText),
  }),
});
