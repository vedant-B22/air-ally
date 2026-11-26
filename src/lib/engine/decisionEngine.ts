import {
  LifestyleProfile,
  WeatherValues,
  PollutantValues,
  DecisionEngineResult,
  ActionItem,
  OverallRiskLevel,
} from "@/types";
import { IMPACT_BENCHMARKS, SCIENTIFIC_MYTH_BUSTERS } from "@/constants/impacts";

export interface DecisionEngineInput {
  pollutants: PollutantValues;
  weather: WeatherValues;
  profile: LifestyleProfile;
}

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
 * Deterministic Decision Engine that evaluates atmospheric parameters and household profile.
 * Every rule is transparent, explainable, and grounded in peer-reviewed scientific citations.
 */
export function runDecisionEngine(input: DecisionEngineInput): DecisionEngineResult {
  const { pollutants, weather, profile } = input;
  const aqi = pollutants.us_aqi;
  const { household } = profile;

  // Count vulnerabilities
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

  const actions: ActionItem[] = [];

  // ==========================================
  // RULE 1: Personal Respiratory Protection
  // ==========================================
  if (aqi > 100) {
    actions.push({
      id: "action-n95-mask",
      category: "routine",
      title: "Wear a certified N95 / FFP2 respirator outdoors",
      description:
        "Cloth and surgical masks leak fine particles around the edges. A fitted N95 respirator creates an airtight seal and uses electrostatic filtration for sub-micron particulate.",
      timing: "all_day",
      costTier: "low",
      impact: IMPACT_BENCHMARKS.N95_MASK,
      isHighPriority: true,
      mythBuster:
        "Surgical or cloth bandanas stop dust but allow up to 75% of dangerous PM2.5 directly into your lungs. Only N95/FFP2/KN95 provides true particulate filtration.",
    });
  }

  // ==========================================
  // RULE 2: Children & Recess Protection
  // ==========================================
  if (household.hasChildren && aqi > 150) {
    actions.push({
      id: "action-cancel-outdoor-play",
      category: "routine",
      title: "Cancel outdoor sports & playground time for children",
      description:
        "Children breathe faster and take in more air per pound of body weight than adults. During strenuous outdoor play in heavy smog, fine particles penetrate deep into developing alveoli.",
      timing: "afternoon",
      costTier: "free",
      impact: {
        exposureReductionPercent: 70,
        emissionsAvoidedGramsCo2: 0,
        confidence: "evidence_based",
        source: "American Academy of Pediatrics (AAP) Pediatric Environmental Health Guidance",
        mechanism:
          "Restricting vigorous exercise during peak smog cuts children's minute-ventilation volume by ~60%, drastically limiting total particulate lung deposition.",
      },
      isHighPriority: true,
    });
  }

  // ==========================================
  // RULE 3: Respiratory & Elderly Sensitive Care
  // ==========================================
  if ((household.hasRespiratory || household.hasElderly) && aqi > 100) {
    actions.push({
      id: "action-sensitive-inversion-guard",
      category: "routine",
      title: "Reschedule walks away from early morning & night inversions",
      description:
        "Winter smog gets trapped near ground level before sunrise and after sunset due to temperature inversions. Avoid 6-9 AM and 7-10 PM walks; keep prescribed rescue inhalers accessible.",
      timing: "morning",
      costTier: "free",
      impact: {
        exposureReductionPercent: 50,
        emissionsAvoidedGramsCo2: 0,
        confidence: "evidence_based",
        source: "Global Initiative for Asthma (GINA) & WHO Air Quality Health Guidelines",
        mechanism:
          "Avoiding cold, stagnant inversion hours cuts peak inflammatory airway constriction and acute exacerbations.",
      },
      isHighPriority: true,
    });
  }

  // ==========================================
  // RULE 4: Outdoor Workers Shielding
  // ==========================================
  if (profile.workStyle === "outdoor" && aqi > 100) {
    actions.push({
      id: "action-outdoor-worker-protocol",
      category: "routine",
      title: "Outdoor Worker High-Exposure Protocol",
      description:
        "Replace N95 masks every 8 hours of active breathing, wear wrap-around eye protection, and schedule 15-minute breaks inside air-filtered or sealed rooms every 2 hours.",
      timing: "all_day",
      costTier: "low",
      impact: {
        exposureReductionPercent: 80,
        emissionsAvoidedGramsCo2: 0,
        confidence: "evidence_based",
        source: "OSHA & NIOSH Occupational Guidance on Ambient Particulate Exposure",
        mechanism:
          "Structured breaks in cleaner indoor air lower cumulative daily toxic particulate burden by an estimated 80%.",
      },
      isHighPriority: true,
    });
  }

  // ==========================================
  // RULE 5: Commute Mode Shift
  // ==========================================
  if (
    (profile.commuteMode === "two_wheeler" ||
      profile.commuteMode === "walk" ||
      profile.commuteMode === "bike") &&
    aqi > 100
  ) {
    actions.push({
      id: "action-commute-metro-shift",
      category: "sustainable_alternative",
      title: "Swap open two-wheeler commute for Metro or bus",
      description:
        "Open-air riders and pedestrians travel directly in tailpipe exhaust plumes. Switching to metro cuts direct pollutant exposure while removing vehicular emissions from the streets.",
      timing: "morning",
      costTier: "low",
      impact: IMPACT_BENCHMARKS.METRO_VS_TWO_WHEELER,
      isHighPriority: true,
    });
  } else if (profile.commuteMode === "car" && aqi > 100) {
    actions.push({
      id: "action-commute-car-to-transit",
      category: "sustainable_alternative",
      title: "Opt for Metro / carpooling with cabin recirculation on",
      description:
        "If driving, keep windows closed and toggle AC to 'internal air recirculation' to avoid pulling dirty road air into the cabin. Consider electric public transit to cut emissions.",
      timing: "morning",
      costTier: "free",
      impact: IMPACT_BENCHMARKS.METRO_VS_CAR,
      isHighPriority: false,
    });
  }

  // ==========================================
  // RULE 6: Indoor Air Quality & Budget-Tailored Hacks
  // ==========================================
  // High PM2.5 or Stagnant wind: seal drafts & damp mopping
  if (weather.isStagnant || aqi > 150) {
    actions.push({
      id: "action-wet-mopping",
      category: "indoor_hack",
      title: "Wet mopping instead of dry sweeping (Scientific indoor hack)",
      description:
        "Dry broom sweeping creates a dust vortex that kicks up micro-particulates into your breathing zone for hours. Damp mopping captures particles in liquid film.",
      timing: "morning",
      costTier: "free",
      impact: IMPACT_BENCHMARKS.WET_MOPPING_VS_DRY_SWEEPING,
      isHighPriority: true,
    });

    actions.push({
      id: "action-seal-door-windows",
      category: "indoor_hack",
      title: "Seal threshold gaps with damp towels or weather strips",
      description:
        "Place rolled damp towels at the base of entry doors and seal loose window sashes. This creates a low-cost particulate barrier against stagnant outdoor air infiltration.",
      timing: "all_day",
      costTier: "free",
      impact: IMPACT_BENCHMARKS.SEALING_CRACKS_DAMP_TOWEL,
      isHighPriority: false,
    });
  }

  // Budget-specific purifier advice
  if (!profile.hasPurifier) {
    if (profile.budget === "low") {
      actions.push({
        id: "action-diy-corsi-box",
        category: "indoor_hack",
        title: "Build a DIY Corsi-Rosenthal Box Air Filter",
        description:
          "Assemble 4 MERV-13 filters and an affordable box fan. Delivers high clean air delivery rate (CADR) equivalent to a $300 commercial purifier for under $35.",
        timing: "all_day",
        costTier: "low",
        impact: IMPACT_BENCHMARKS.DIY_CORSI_ROSENTHAL_BOX,
        isHighPriority: true,
        mythBuster: SCIENTIFIC_MYTH_BUSTERS.INDOOR_PLANTS.reality,
      });
    } else {
      actions.push({
        id: "action-get-hepa-purifier",
        category: "indoor_hack",
        title: "Deploy a True HEPA (H13) air purifier in bedrooms",
        description:
          "Position a True HEPA purifier in the room where family members sleep. Keep bedroom doors and windows shut to maintain an indoor safe-haven clean air zone.",
        timing: "evening",
        costTier: profile.budget === "high" ? "high" : "medium",
        impact: IMPACT_BENCHMARKS.HEPA_AIR_PURIFIER,
        isHighPriority: true,
        mythBuster: SCIENTIFIC_MYTH_BUSTERS.INDOOR_PLANTS.reality,
      });
    }
  } else {
    actions.push({
      id: "action-optimize-purifier",
      category: "indoor_hack",
      title: "Run bedroom purifier on continuous medium mode",
      description:
        "Avoid turning purifiers on and off intermittently. Keep it running continuously in the bedroom with doors closed. Vacuum the pre-filter mesh weekly to maintain CADR efficiency.",
      timing: "all_day",
      costTier: "free",
      impact: IMPACT_BENCHMARKS.HEPA_AIR_PURIFIER,
      isHighPriority: true,
    });
  }

  // ==========================================
  // RULE 7: Cooking & Indoor Combustion Sources
  // ==========================================
  if (profile.cookingFuel === "biomass" || profile.cookingFuel === "lpg") {
    actions.push({
      id: "action-clean-cooking-shift",
      category: "sustainable_alternative",
      title: profile.cookingFuel === "biomass" ? "Urgent: Shift from biomass chulha to induction/clean stove" : "Use exhaust ventilation & avoid deep-frying in peak smog",
      description:
        "Deep frying in oil releases dense indoor particulate plumes. Use boiling, steaming, or electric induction cooktops with kitchen windows cracked only if exhaust fan is venting out.",
      timing: "evening",
      costTier: profile.cookingFuel === "biomass" ? "low" : "free",
      impact: profile.cookingFuel === "biomass" ? IMPACT_BENCHMARKS.INDUCTION_VS_LPG_BIOMASS : IMPACT_BENCHMARKS.AVOIDING_DEEP_FRYING_PEAK_SMOG,
      isHighPriority: profile.cookingFuel === "biomass" || aqi > 200,
    });
  }

  // ==========================================
  // RULE 8: Exercise Routine Adjustment
  // ==========================================
  if (profile.exerciseHabits === "outdoor_regular" || profile.exerciseHabits === "outdoor_light") {
    if (aqi > 100) {
      actions.push({
        id: "action-indoor-workout-pivot",
        category: "routine",
        title: "Move cardio and exercise strictly indoors",
        description:
          "Heavy aerobic breathing increases lung ventilation rate from 6 liters/min to over 60 liters/min. Outdoor cardio during smog forces 10x more toxic micro-particles into your bloodstream.",
        timing: "morning",
        costTier: "free",
        impact: {
          exposureReductionPercent: 75,
          emissionsAvoidedGramsCo2: 0,
          confidence: "evidence_based",
          source: "American Heart Association (AHA) Scientific Statement on Air Pollution & Cardiovascular Disease",
          mechanism:
            "Resting indoors or doing light bodyweight exercise avoids the 10-fold surge in particulate inhalation caused by heavy aerobic respiration.",
        },
        isHighPriority: true,
      });
    }
  }

  // ==========================================
  // RULE 9: Community Clean Air Action
  // ==========================================
  actions.push({
    id: "action-community-advocacy",
    category: "community",
    title: "Neighborhood Vigilance: Halt leaf burning & report hotspots",
    description:
      "Smoldering piles of autumn leaves or municipal waste are severe localized pollution sources. Report burning immediately to local municipality hotlines or resident welfare groups.",
    timing: "all_day",
    costTier: "free",
    impact: IMPACT_BENCHMARKS.PREVENTING_LOCAL_LEAF_WASTE_BURNING,
    isHighPriority: false,
  });

  // Calculate baseline exposure score (0-100)
  // Higher means more unprotected exposure
  let baselineExposure = Math.min(100, Math.round((aqi / 350) * 60) + 15);
  if (profile.commuteMode === "two_wheeler" || profile.commuteMode === "walk") {
    baselineExposure = Math.min(100, baselineExposure + 20);
  }
  if (!profile.hasPurifier) {
    baselineExposure = Math.min(100, baselineExposure + 15);
  }
  if (hasHighSensitivity) {
    baselineExposure = Math.min(100, baselineExposure + 10);
  }

  // Potential exposure score if user commits to top interventions
  // Top actions reduce exposure by ~65-75%
  const potentialExposure = Math.max(10, Math.round(baselineExposure * 0.28));

  // Determine top 3-4 priority actions
  const topActions = actions.filter((a) => a.isHighPriority).slice(0, 4);

  // Generate plain-language risk summary
  let riskSummary = "";
  if (riskLevel === "critical") {
    riskSummary = `Severe emergency pollution levels in ${input.pollutants.dominantPollutant.toUpperCase()}. Stagnant air is trapping dangerous particulates near ground level. Strict indoor shielding required for ${vulnerabilityCount > 0 ? "vulnerable family members" : "all residents"}.`;
  } else if (riskLevel === "very_high") {
    riskSummary = `Very high air pollution. Particulate levels exceed safe international guidelines by 10x. Protective respirators and indoor air management are essential today.`;
  } else if (riskLevel === "high") {
    riskSummary = `Unhealthy air quality detected. Vulnerable household members should limit outdoor exertion and shield their commutes.`;
  } else if (riskLevel === "moderate") {
    riskSummary = `Moderate air quality. Acceptable for most, but individuals with respiratory sensitivities should take precautions during heavy exertion.`;
  } else {
    riskSummary = `Good air quality. Ideal conditions for outdoor recreation and natural cross-ventilation.`;
  }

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
