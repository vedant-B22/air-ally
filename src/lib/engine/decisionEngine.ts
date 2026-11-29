import {
  LifestyleProfile,
  WeatherValues,
  PollutantValues,
  DecisionEngineResult,
  OverallRiskLevel,
} from "@/types";
import { evaluateRules } from "./rules";
import {
  computeRiskLevel,
  computeBaselineExposure,
  calculatePersonalExposureScore,
} from "./exposureCalculator";

// Re-export for direct callers and existing unit tests
export { computeRiskLevel, calculatePersonalExposureScore };

export interface DecisionEngineInput {
  pollutants: PollutantValues;
  weather: WeatherValues;
  profile: LifestyleProfile;
}

/**
 * Produces plain-language risk summary grounded in atmospheric metrics and household vulnerabilities.
 */
function buildRiskSummary(
  riskLevel: OverallRiskLevel,
  dominantPollutant: string,
  vulnerabilityCount: number
): string {
  switch (riskLevel) {
    case "critical":
      return `Severe emergency pollution levels in ${dominantPollutant.toUpperCase()}. Stagnant air is trapping dangerous particulates near ground level. Strict indoor shielding required for ${
        vulnerabilityCount > 0 ? "vulnerable family members" : "all residents"
      }.`;
    case "very_high":
      return `Very high air pollution. Particulate levels exceed safe international guidelines by 10x. Protective respirators and indoor air management are essential today.`;
    case "high":
      return `Unhealthy air quality detected. Vulnerable household members should limit outdoor exertion and shield their commutes.`;
    case "moderate":
      return `Moderate air quality. Acceptable for most, but individuals with respiratory sensitivities should take precautions during heavy exertion.`;
    case "low":
    default:
      return `Good air quality. Ideal conditions for outdoor recreation and natural cross-ventilation.`;
  }
}

/**
 * Deterministic Decision Engine that evaluates atmospheric parameters and household profile.
 * Every rule is transparent, explainable, and grounded in peer-reviewed scientific citations.
 */
export function runDecisionEngine(input: DecisionEngineInput): DecisionEngineResult {
  const { pollutants, weather, profile } = input;
  const aqi = pollutants.us_aqi;
  const { household } = profile;

  const vulnerabilityCount = [
    household.hasChildren,
    household.hasElderly,
    household.hasPregnant,
    household.hasRespiratory,
    household.hasPets,
  ].filter(Boolean).length;

  const hasHighSensitivity =
    household.hasChildren ||
    household.hasElderly ||
    household.hasPregnant ||
    household.hasRespiratory;

  const { riskLevel, riskScore } = computeRiskLevel(
    aqi,
    vulnerabilityCount,
    profile.commuteMode,
    profile.workStyle
  );

  const actions = evaluateRules(pollutants, weather, profile);

  const baselineExposure = computeBaselineExposure(
    aqi,
    profile.commuteMode,
    profile.hasPurifier,
    hasHighSensitivity
  );

  // Potential exposure score if user commits to top interventions (~65-75% reduction)
  const potentialExposure = Math.max(10, Math.round(baselineExposure * 0.28));

  // Determine top 3-4 priority actions
  const topActions = actions.filter((a) => a.isHighPriority).slice(0, 4);

  const riskSummary = buildRiskSummary(
    riskLevel,
    pollutants.dominantPollutant,
    vulnerabilityCount
  );

  return {
    riskLevel,
    riskScore,
    riskSummary,
    vulnerabilityCount,
    topActions: topActions.length > 0 ? topActions : actions.slice(0, 3),
    allActions: actions,
    baselineExposureScore: baselineExposure,
    potentialExposureScore: potentialExposure,
    stagnationWarning: weather.isStagnant,
  };
}
