export type Language = "en" | "hi";

export interface Translations {
  appName: string;
  tagline: string;
  skipToContent: string;
  citySearchPlaceholder: string;
  useMyLocation: string;
  detectingLocation: string;
  locationDenied: string;
  currentAqi: string;
  dominantPollutant: string;
  temperature: string;
  humidity: string;
  windSpeed: string;
  stagnantAir: string;
  bestHoursToStepOut: string;
  worstSmogHours: string;
  forecast24h: string;
  viewAsTable: string;
  viewAsChart: string;
  time: string;
  aqi: string;
  suitability: string;
  quickActionsTitle: string;
  quickActionsSubtitle: string;
  personalizeButton: string;
  lifestyleProfileTitle: string;
  householdMembers: string;
  commuteMode: string;
  workStyle: string;
  homeType: string;
  cookingFuel: string;
  budgetTier: string;
  exerciseHabits: string;
  hasPurifier: string;
  saveProfile: string;
  generatePlan: string;
  generatingPlan: string;
  clearData: string;
  dataCleared: string;
  privacyNote: string;
  exposureMeterTitle: string;
  baselineExposure: string;
  afterCommitments: string;
  exposureReduction: string;
  dailyRoutineTitle: string;
  indoorHacksTitle: string;
  sustainableAlternativesTitle: string;
  whyThisHelps: string;
  confidenceEvidence: string;
  confidenceEstimate: string;
  sourceCitation: string;
  scientificMythBuster: string;
  printPlan: string;
  communityChecklistTitle: string;
  copyChecklist: string;
  copied: string;
  chatAssistantTitle: string;
  askQuestionPlaceholder: string;
  send: string;
  medicalDisclaimer: string;
}

export const translations: Record<Language, Translations> = {
  en: {
    appName: "AirAlly",
    tagline: "Your GenAI-Powered Urban Air Quality Assistant",
    skipToContent: "Skip to main content",
    citySearchPlaceholder: "Search city (e.g. Delhi, Mumbai, London)...",
    useMyLocation: "Use My Location",
    detectingLocation: "Locating...",
    locationDenied: "Location permission denied. Showing default city (Delhi).",
    currentAqi: "Current US AQI",
    dominantPollutant: "Dominant Pollutant",
    temperature: "Temperature",
    humidity: "Humidity",
    windSpeed: "Wind Speed",
    stagnantAir: "Stagnant Air Inversion (Low Wind)",
    bestHoursToStepOut: "Best time to step out",
    worstSmogHours: "Peak smog to avoid",
    forecast24h: "24-Hour Air Quality Forecast",
    viewAsTable: "View data as accessible table",
    viewAsChart: "View as chart",
    time: "Time",
    aqi: "AQI",
    suitability: "Outdoor Advice",
    quickActionsTitle: "Immediate Protection Steps",
    quickActionsSubtitle: "Top 3 actions based on real-time atmospheric conditions",
    personalizeButton: "Personalize My Family Plan",
    lifestyleProfileTitle: "Household & Lifestyle Profile",
    householdMembers: "Vulnerable Family Members",
    commuteMode: "Daily Commute Mode",
    workStyle: "Work Style",
    homeType: "Home Type",
    cookingFuel: "Primary Cooking Fuel",
    budgetTier: "Clean-Air Budget Tier",
    exerciseHabits: "Exercise Routine",
    hasPurifier: "Already have an air purifier?",
    saveProfile: "Save Profile",
    generatePlan: "Generate AI Clean Air Plan",
    generatingPlan: "Synthesizing personalized plan with Gemini...",
    clearData: "Clear My Data",
    dataCleared: "All profile data removed from local storage.",
    privacyNote: "Privacy-first: Zero data is stored on remote servers. Your profile lives strictly in your browser.",
    exposureMeterTitle: "Personal Exposure Score",
    baselineExposure: "Baseline Risk",
    afterCommitments: "After My Commitments",
    exposureReduction: "Exposure Reduced",
    dailyRoutineTitle: "Low-Emission Daily Routine",
    indoorHacksTitle: "Indoor Air Quality Hacks (Ranked by Cost & Impact)",
    sustainableAlternativesTitle: "Sustainable Commute & Community Alternatives",
    whyThisHelps: "Why this helps & Scientific Mechanism",
    confidenceEvidence: "Evidence-Based",
    confidenceEstimate: "Calculated Estimate",
    sourceCitation: "Source / Empirical Reference",
    scientificMythBuster: "Scientific Reality Check",
    printPlan: "Print / Save Plan (PDF)",
    communityChecklistTitle: "Neighbourhood Clean-Air Action Hub",
    copyChecklist: "Copy Clean-Air Checklist",
    copied: "Copied to clipboard!",
    chatAssistantTitle: "Ask AirAlly About Today's Air",
    askQuestionPlaceholder: "e.g., Can I take my child to the park at 6 PM?",
    send: "Ask",
    medicalDisclaimer: "Note: Environmental health guidance only, not medical advice. Consult a doctor for respiratory distress.",
  },
  hi: {
    appName: "एयरएली (AirAlly)",
    tagline: "आपका GenAI-संचालित शहरी वायु गुणवत्ता सहायक",
    skipToContent: "मुख्य सामग्री पर जाएं",
    citySearchPlaceholder: "शहर खोजें (उदा. दिल्ली, मुंबई)...",
    useMyLocation: "मेरा स्थान उपयोग करें",
    detectingLocation: "स्थान खोज रहा है...",
    locationDenied: "स्थान की अनुमति अस्वीकृत। दिल्ली प्रदर्शित हो रहा है।",
    currentAqi: "वर्तमान एक्यूआई (AQI)",
    dominantPollutant: "प्रमुख प्रदूषक",
    temperature: "तापमान",
    humidity: "आर्द्रता",
    windSpeed: "हवा की गति",
    stagnantAir: "स्थिर वायु (कम हवा के कारण स्मॉग रुकाव)",
    bestHoursToStepOut: "बाहर जाने का सर्वोत्तम समय",
    worstSmogHours: "सर्वाधिक प्रदूषण समय (बचें)",
    forecast24h: "24-घंटे का वायु पूर्वानुमान",
    viewAsTable: "तालिका रूप में देखें",
    viewAsChart: "चार्ट रूप में देखें",
    time: "समय",
    aqi: "एक्यूआई",
    suitability: "बाहर जाने की सलाह",
    quickActionsTitle: "तत्काल सुरक्षा उपाय",
    quickActionsSubtitle: "वर्तमान प्रदूषण के आधार पर शीर्ष 3 त्वरित कार्य",
    personalizeButton: "परिवार के लिए व्यक्तिगत योजना बनाएं",
    lifestyleProfileTitle: "परिवार और जीवनशैली प्रोफ़ाइल",
    householdMembers: "संवेदनशील पारिवारिक सदस्य",
    commuteMode: "दैनिक आवागमन का साधन",
    workStyle: "कार्य शैली",
    homeType: "घर का प्रकार",
    cookingFuel: "रसोई का ईंधन",
    budgetTier: "स्वच्छ-हवा बजट स्तर",
    exerciseHabits: "व्यायाम की आदत",
    hasPurifier: "क्या आपके पास एयर प्यूरीफायर है?",
    saveProfile: "प्रोफ़ाइल सुरक्षित करें",
    generatePlan: "AI स्वच्छ हवा योजना बनाएं",
    generatingPlan: "Gemini AI के साथ योजना तैयार की जा रही है...",
    clearData: "मेरा डेटा हटाएं",
    dataCleared: "स्थानीय डेटा हटा दिया गया है।",
    privacyNote: "गोपनीयता प्राथमिकता: कोई भी डेटा सर्वर पर संग्रहीत नहीं होता। यह केवल आपके ब्राउज़र में रहता है।",
    exposureMeterTitle: "व्यक्तिगत प्रदूषण संपर्क स्कोर",
    baselineExposure: "शुरुआती जोखिम",
    afterCommitments: "उपायों के बाद जोखिम",
    exposureReduction: "प्रदूषण में कमी",
    dailyRoutineTitle: "कम उत्सर्जन दैनिक दिनचर्या",
    indoorHacksTitle: "घर की हवा सुधारने के व्यावहारिक उपाय",
    sustainableAlternativesTitle: "टिकाऊ यात्रा और सामुदायिक विकल्प",
    whyThisHelps: "यह क्यों प्रभावी है और वैज्ञानिक आधार",
    confidenceEvidence: "प्रमाण-आधारित",
    confidenceEstimate: "अनुमानित",
    sourceCitation: "वैज्ञानिक संदर्भ",
    scientificMythBuster: "वैज्ञानिक सच्चाई",
    printPlan: "योजना प्रिंट / सेव करें",
    communityChecklistTitle: "पड़ोस स्वच्छ-हवा कार्य सूची",
    copyChecklist: "कार्य सूची कॉपी करें",
    copied: "कॉपी कर लिया गया!",
    chatAssistantTitle: "आज की हवा के बारे में AirAlly से पूछें",
    askQuestionPlaceholder: "उदा. क्या शाम 6 बजे बच्चों को पार्क ले जाना सुरक्षित है?",
    send: "पूछें",
    medicalDisclaimer: "नोट: यह केवल पर्यावरणीय मार्गदर्शन है, चिकित्सीय सलाह नहीं। सांस की समस्या होने पर डॉक्टर से संपर्क करें।",
  },
};
