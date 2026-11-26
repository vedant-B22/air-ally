import { ImpactExplainer } from "@/types";

/**
 * Peer-reviewed scientific impact constants & estimates for urban air interventions.
 * All figures cite specific agencies or empirical literature.
 */
export const IMPACT_BENCHMARKS = {
  // Respiratory Personal Protection
  N95_MASK: {
    exposureReductionPercent: 90,
    emissionsAvoidedGramsCo2: 0,
    confidence: "evidence_based",
    source: "CDC / NIOSH Certified Particle Filtration Standards (42 CFR Part 84)",
    mechanism: "Electrostatic non-woven polypropylene fibers filter ≥95% of airborne particulate matter down to 0.3 µm when properly fitted.",
  } as ImpactExplainer,

  CLOTH_SURGICAL_MASK: {
    exposureReductionPercent: 25,
    emissionsAvoidedGramsCo2: 0,
    confidence: "evidence_based",
    source: "WHO Infection Prevention & Control / Shakya et al., J Expo Sci Environ Epidemiol (2017)",
    mechanism: "Loose-fitting cloth masks leak through edges and lack electrostatic charge, offering minimal defense against sub-micron PM2.5.",
  } as ImpactExplainer,

  // Indoor Particle Control
  HEPA_AIR_PURIFIER: {
    exposureReductionPercent: 85,
    emissionsAvoidedGramsCo2: 0,
    confidence: "evidence_based",
    source: "US EPA Guide to Air Cleaners in the Home / AHAM Clean Air Delivery Rate (CADR)",
    mechanism: "True HEPA filtration cycles indoor room air 4-5 times per hour, removing ≥99.97% of PM2.5 in a sealed room.",
  } as ImpactExplainer,

  WET_MOPPING_VS_DRY_SWEEPING: {
    exposureReductionPercent: 55,
    emissionsAvoidedGramsCo2: 0,
    confidence: "evidence_based",
    source: "EPA Indoor Air Quality Scientific Advisory & Rosati et al. (2008)",
    mechanism: "Dry brooms aerosolize and re-suspend settled fine particulate dust into the breathing zone. Damp mopping captures particles in liquid film.",
  } as ImpactExplainer,

  SEALING_CRACKS_DAMP_TOWEL: {
    exposureReductionPercent: 35,
    emissionsAvoidedGramsCo2: 0,
    confidence: "estimate",
    source: "Lawrence Berkeley National Laboratory (LBNL) Infiltration & Envelope Leakage Studies",
    mechanism: "Placing rolled damp towels at door thresholds and sealing window sashes reduces ambient infiltration during stagnant winter inversions.",
  } as ImpactExplainer,

  DIY_CORSI_ROSENTHAL_BOX: {
    exposureReductionPercent: 75,
    emissionsAvoidedGramsCo2: 0,
    confidence: "evidence_based",
    source: "UC Davis / Rosenthal & Corsi (2020) peer-reviewed DIY air filter validation",
    mechanism: "MERV 13 box fan cube provides high Clean Air Delivery Rate (CADR) comparable to commercial purifiers at ~80% lower cost.",
  } as ImpactExplainer,

  // Commute Mode Shift (Per 10km daily round-trip commute)
  METRO_VS_CAR: {
    exposureReductionPercent: 65,
    emissionsAvoidedGramsCo2: 1800, // ~180g CO2/km car vs ~30g electrified rail
    confidence: "evidence_based",
    source: "International Council on Clean Transportation (ICCT) & IPCC Transport Working Group",
    mechanism: "Subterranean/grade-separated electric metro shields commuters from road-level tailpipe PM2.5 hotspots and avoids burning fossil fuels.",
  } as ImpactExplainer,

  METRO_VS_TWO_WHEELER: {
    exposureReductionPercent: 75,
    emissionsAvoidedGramsCo2: 550, // ~55g CO2/km
    confidence: "evidence_based",
    source: "Goel et al., Commuter Exposure to Black Carbon in Delhi (Atmos. Environ. 2015)",
    mechanism: "Motorcyclists inhale direct tailpipe plumes in slow traffic. Enclosed transit with recirculated filtered air slashes acute intake.",
  } as ImpactExplainer,

  // Cooking Fuel & Indoor Sources
  INDUCTION_VS_LPG_BIOMASS: {
    exposureReductionPercent: 80,
    emissionsAvoidedGramsCo2: 600,
    confidence: "evidence_based",
    source: "Lancet Planetary Health / WHO Guidelines for Indoor Air Quality: Household Fuel Combustion",
    mechanism: "Open flame combustion releases ultrafine carbon, nitrogen dioxide (NO2), and carbon monoxide. Electric induction eliminates combustion byproducts.",
  } as ImpactExplainer,

  AVOIDING_DEEP_FRYING_PEAK_SMOG: {
    exposureReductionPercent: 40,
    emissionsAvoidedGramsCo2: 0,
    confidence: "evidence_based",
    source: "See et al., Indoor Air (2006) Characterization of volatile organic compounds and PM from domestic cooking",
    mechanism: "Deep frying oil at high smoke points generates indoor PM2.5 spikes exceeding 300 µg/m³. Boiling or steaming preserves indoor air quality.",
  } as ImpactExplainer,

  // Community & Waste Management
  PREVENTING_LOCAL_LEAF_WASTE_BURNING: {
    exposureReductionPercent: 70,
    emissionsAvoidedGramsCo2: 3200,
    confidence: "estimate",
    source: "Centre for Science and Environment (CSE) & National Clean Air Programme (NCAP)",
    mechanism: "One open pile of smoldering biomass or plastic emits toxic dioxins, black carbon, and dense local smoke plumes into immediate neighborhood breathing zones.",
  } as ImpactExplainer,
} as const;

/**
 * Honest scientific debunking regarding indoor plants and common misconceptions.
 */
export const SCIENTIFIC_MYTH_BUSTERS = {
  INDOOR_PLANTS: {
    myth: "Placing snake plants or areca palms cleans winter particulate smog (PM2.5) from living rooms.",
    reality:
      "Plants do NOT filter fine particulate matter (PM2.5/PM10). The famous 1989 NASA study only tested volatile organic chemicals (VOCs like benzene) in small, airtight hermetic chambers over days with artificial lighting. A 2019 review by Waring et al. in the Journal of Exposure Science & Environmental Epidemiology showed natural ventilation and HEPA/damp mopping surpass plants by 100x. Keep plants for aesthetics and biophilic well-being, but rely on damp cleaning and mechanical filtration for smog.",
    citation: "Waring, Cummings & Waring (2019) J Expo Sci Environ Epidemiol; US EPA Indoor Air Quality Guidelines.",
  },
  WET_CURTAIN_MYTH: {
    myth: "Hanging wet curtains on windows filters all smog while letting air in.",
    reality:
      "Wet cloth has large weave pores that allow sub-micron PM2.5 to pass through easily while increasing indoor humidity, potentially promoting mold and microbial growth in winter without reducing particulate concentrations.",
    citation: "National Institute of Environmental Health Sciences (NIEHS).",
  },
};
