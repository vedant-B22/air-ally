import { ActionItem, OverallRiskLevel } from "@/types";

/**
 * Computes the overall risk level combining atmospheric metrics and household vulnerabilities.
 */
export function computeRiskLevel(
  aqi: number,
  vulnerabilityCount: number,
  commuteMode: string,
  workStyle: string
): { riskLevel: OverallRiskLevel; riskScore: number } {
  // Base score from AQI (0 to 100 scale)
  // AQI 500 maps to 80 base score; AQI 100 maps to 25 base score
  const baseAqiScore = Math.min(80, Math.round((aqi / 500) * 80));

  // Modifiers based on user vulnerability
  const vulnModifier = vulnerabilityCount * 4; // up to +20
  const commuteModifier =
    commuteMode === "two_wheeler" || commuteMode === "walk" || commuteMode === "bike"
      ? 10
      : commuteMode === "bus"
      ? 5
      : 0;
  const workModifier = workStyle === "outdoor" ? 15 : 0;

  const totalScore = Math.min(100, Math.max(0, baseAqiScore + vulnModifier + commuteModifier + workModifier));

  let riskLevel: OverallRiskLevel;
  if (totalScore >= 80 || aqi >= 301) {
    riskLevel = "critical";
  } else if (totalScore >= 60 || aqi >= 201) {
    riskLevel = "very_high";
  } else if (totalScore >= 40 || aqi >= 101) {
    riskLevel = "high";
  } else if (totalScore >= 20 || aqi >= 51) {
    riskLevel = "moderate";
  } else {
    riskLevel = "low";
  }

  return { riskLevel, riskScore: totalScore };
}

/**
 * Computes the baseline exposure score based on outdoor AQI and household factors.
 */
export function computeBaselineExposure(
  aqi: number,
  commuteMode: string,
  hasPurifier: boolean,
  hasHighSensitivity: boolean
): number {
  let baselineExposure = Math.min(100, Math.round((aqi / 350) * 60) + 15);
  if (commuteMode === "two_wheeler" || commuteMode === "walk") {
    baselineExposure = Math.min(100, baselineExposure + 20);
  }
  if (!hasPurifier) {
    baselineExposure = Math.min(100, baselineExposure + 15);
  }
  if (hasHighSensitivity) {
    baselineExposure = Math.min(100, baselineExposure + 10);
  }
  return baselineExposure;
}

/**
 * Recalculates personal exposure score live when user toggles action commitments.
 */
export function calculatePersonalExposureScore(
  baselineScore: number,
  committedActionIds: string[],
  availableActions: ActionItem[]
): number {
  if (committedActionIds.length === 0) return baselineScore;

  let totalReductionFactor = 0;
  for (const actionId of committedActionIds) {
    const action = availableActions.find((a) => a.id === actionId);
    if (action) {
      // Weight action by its exposure reduction potential
      const factor = (action.impact.exposureReductionPercent / 100) * 0.25;
      totalReductionFactor += factor;
    }
  }

  // Maximum reduction capped at 78% (exposure score drops by up to ~78%)
  const cappedReduction = Math.min(0.78, totalReductionFactor);
  return Math.max(8, Math.round(baselineScore * (1 - cappedReduction)));
}
