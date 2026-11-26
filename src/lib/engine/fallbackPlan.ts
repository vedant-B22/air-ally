import { GeneratedPlan, LifestyleProfile, DecisionEngineResult, CurrentEnvironmentData } from "@/types";

/**
 * Generates an offline-safe, high quality personalized plan using deterministic rules.
 * This guarantees the application never breaks even if Gemini API key is missing or network fails.
 */
export function generateDeterministicPlan(
  env: CurrentEnvironmentData,
  profile: LifestyleProfile,
  engineResult: DecisionEngineResult
): GeneratedPlan {
  const { aqi } = { aqi: env.pollutants.us_aqi };
  const { household } = profile;

  // Find best and worst hours from environmental forecast
  const bestHourDisplay = env.bestOutdoorHours[0]?.displayTime || "1:00 PM - 3:00 PM";
  const worstHourDisplay = env.worstOutdoorHours[0]?.displayTime || "7:00 AM - 9:00 AM";

  // Morning routine guidance
  const morningCommuteNote =
    profile.commuteMode === "two_wheeler" || profile.commuteMode === "walk"
      ? "Switch to public transit or metro if possible; if riding, wear a sealed N95 mask and wrap-around glasses."
      : profile.commuteMode === "car"
      ? "Keep vehicle windows closed and set air conditioning to internal recirculation mode to prevent drawing tailpipe gases."
      : "Use metro/bus transit with an N95 mask for transit stations.";

  const morningActions = [
    `Keep windows closed during early morning inversion (peak smog typically around ${worstHourDisplay}).`,
    morningCommuteNote,
  ];

  if (profile.exerciseHabits.startsWith("outdoor")) {
    morningActions.push("Postpone outdoor jogging or strenuous cardio; do indoor yoga or core exercises instead.");
  }
  if (household.hasRespiratory) {
    morningActions.push("Take prescribed maintenance inhalers prior to leaving and carry quick-relief medication.");
  }

  // Afternoon guidance
  const afternoonActions = [
    `If essential errands or outdoor walks are necessary, schedule them between ${bestHourDisplay} when solar warming breaks thermal inversion.`,
    "Perform damp mopping in living and work areas instead of dry broom sweeping to avoid kicking up fine dust.",
  ];
  if (household.hasChildren) {
    afternoonActions.push("Keep children indoors during afternoon school breaks; organize indoor creative play.");
  }

  // Evening guidance
  const eveningActions = [
    "Seal threshold door gaps with a rolled damp towel as temperature drops and boundary layer traps evening emissions.",
    profile.hasPurifier
      ? "Turn on bedroom air purifier 30 minutes before sleep and keep bedroom door shut for a clean-air sanctuary."
      : profile.budget === "low"
      ? "Ensure bedroom has no open window drafts; avoid burning mosquito coils or incense sticks which emit heavy PM2.5."
      : "Run air filtration in the sleeping area; seal drafty window edges.",
  ];

  // Indoor hacks ranked by cost & effectiveness
  const indoorHacks = [
    {
      title: "Wet Mopping vs Dry Sweeping",
      cost: "free" as const,
      effectiveness: "high" as const,
      description: "Use a damp microfiber mop across hard floors twice daily.",
      scientificTruth:
        "Dry sweeping kicks micro-dust into your breathing zone where it floats for 6+ hours. Wet mopping binds particulate matter in water droplets.",
    },
    {
      title: "Threshold & Window Damp Towel Seal",
      cost: "free" as const,
      effectiveness: "medium" as const,
      description: "Roll slightly damp cotton towels along exterior door gaps and drafty window sills.",
      scientificTruth:
        "Reduces natural infiltration of stagnant outdoor smog particles through gaps during night inversions by up to 35%.",
    },
    {
      title: profile.hasPurifier
        ? "Continuous Purifier Sleep Sanctuary"
        : profile.budget === "low"
        ? "DIY Corsi-Rosenthal Box Air Filter"
        : "True HEPA Air Purifier in Main Bedroom",
      cost: profile.hasPurifier ? ("free" as const) : profile.budget === "low" ? ("low" as const) : ("medium" as const),
      effectiveness: "high" as const,
      description: profile.hasPurifier
        ? "Run existing purifier on steady medium fan speed in a tightly closed bedroom."
        : profile.budget === "low"
        ? "Assemble a box fan with MERV 13 furnace filters for high CADR at minimal cost."
        : "Deploy an H13 True HEPA filter sized to room square footage.",
      scientificTruth:
        "True HEPA and MERV 13 filters capture 99%+ of particulate down to 0.3 microns. Note: Indoor plants do NOT filter PM2.5 particulate smog.",
    },
  ];

  // Sustainable alternatives
  const sustainableAlternatives = [
    {
      domain: "commute" as const,
      title: "Electric Metro / Bus Commute Shift",
      action: "Swap 3 private vehicle or two-wheeler trips per week for electric metro or rapid bus transit.",
      co2SavedPerWeek: "~3.6 kg CO2 saved/week",
      exposureBenefit: "Avoids direct idling tailpipe exhaust exposure, cutting inhaled particulate matter by ~75%.",
    },
    {
      domain: "energy_cooking" as const,
      title: "Clean Induction & Ventilation Habits",
      action: "Avoid deep frying in unventilated kitchens during high AQI; use covered boiling or induction cooking.",
      co2SavedPerWeek: "~1.2 kg CO2 saved/week",
      exposureBenefit: "Eliminates indoor PM2.5 cooking spikes that frequently reach hazardous levels (>300 µg/m³).",
    },
    {
      domain: "waste_community" as const,
      title: "Community Smoke-Free Zone",
      action: "Report municipal leaf or garbage burning to local clean-air hotlines and resident welfare associations.",
      co2SavedPerWeek: "~15 kg CO2 avoided per halted fire",
      exposureBenefit: "Prevents highly toxic localized dioxins and black carbon plumes from poisoning surrounding residential blocks.",
    },
  ];

  const summary = `Based on current AQI (${aqi}) in ${env.city} and your household profile (${household.hasChildren ? "children, " : ""}${household.hasRespiratory ? "respiratory sensitive, " : ""}${profile.commuteMode} commute), your exposure risk is ${engineResult.riskLevel.toUpperCase()}. The priority is shielding during morning/evening thermal inversions, damp indoor cleaning, and protected transit.`;

  return {
    summary,
    routine: [
      {
        timeBlock: "morning",
        headline: "Shielded Commute & Inversion Defense",
        actions: morningActions,
        avoidWindow: worstHourDisplay,
        commuteGuidance: morningCommuteNote,
      },
      {
        timeBlock: "afternoon",
        headline: "Errand Window & Indoor Dust Control",
        actions: afternoonActions,
        recommendedWindow: bestHourDisplay,
        commuteGuidance: "If traveling midday, air is typically better dispersed than morning.",
      },
      {
        timeBlock: "evening",
        headline: "Sealed Sleep Sanctuary",
        actions: eveningActions,
        avoidWindow: "7:00 PM - 10:00 PM",
        commuteGuidance: "Evening rush hour traps heavy particulate; wear your respirator.",
      },
    ],
    indoorHacks,
    sustainableAlternatives,
    communityAction:
      "Share the Neighbourhood Clean-Air Checklist with your building management committee or resident group to enforce zero leaf-burning and seal common stairwell shafts.",
    isAiGenerated: false,
  };
}
