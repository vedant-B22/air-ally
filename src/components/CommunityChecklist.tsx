import React, { useState } from "react";
import { Language, translations } from "@/lib/i18n/translations";

interface CommunityChecklistProps {
  city: string;
  aqi: number;
  currentLang: Language;
}

export const CommunityChecklist: React.FC<CommunityChecklistProps> = ({
  city,
  aqi,
  currentLang,
}) => {
  const t = translations[currentLang];
  const [copied, setCopied] = useState(false);

  const checklistItems = [
    {
      category: "Apartment & Building Management",
      actions: [
        "Enforce strict zero leaf & trash burning rules with society security guards.",
        "Seal common stairwell doors during night and morning inversion hours (7 PM - 9 AM).",
        "Set basement exhaust blowers on scheduled timers away from building intake vents.",
      ],
    },
    {
      category: "School & Children Protection",
      actions: [
        "Mandate indoor recess and cancel outdoor athletic training when AQI exceeds 150.",
        "Equip school buses with closed windows and clean ventilation protocols.",
        "Create indoor play stations for rainy and high-smog winter days.",
      ],
    },
    {
      category: "Local Street & Neighbourhood Watch",
      actions: [
        "Report open biomass, tyre, or construction dust dumping immediately to municipal helplines.",
        "Sprinkle water on unpaved neighborhood entry roads to suppress fine dust resuspension.",
        "Promote carpooling and electric shuttle routes to the nearest metro station.",
      ],
    },
  ];

  const handleCopy = () => {
    const text = `📢 NEIGHBOURHOOD CLEAN-AIR ACTION CHECKLIST (${city} - AQI ${aqi})
Shared via AirAlly Assistant

1. APARTMENT & RESIDENTIAL BUILDINGS:
- Enforce strict zero leaf & trash burning.
- Keep common stairwell shafts closed during inversion hours.
- Transition wet mopping in common lobbies.

2. SCHOOLS & DAYCARE:
- Cancel outdoor sports when AQI > 150.
- Shield morning student arrival zones.

3. LOCAL STREETS & ADVOCACY:
- Report smoking fires to municipality hotline.
- Water unpaved dirt patches.
- Shift trips to public transit & metro.

Clean air is a collective right. Take action today!`;

    navigator.clipboard.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 3000);
    });
  };

  return (
    <section
      aria-labelledby="community-checklist-heading"
      className="w-full rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm p-5 sm:p-6 flex flex-col gap-5"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-3">
        <div>
          <h2 id="community-checklist-heading" className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <span>🏘️</span> {t.communityChecklistTitle}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Collective clean-air protocols for resident welfare associations, schools, and local streets.
          </p>
        </div>

        <button
          type="button"
          onClick={handleCopy}
          className="self-start sm:self-center px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-slate-100 dark:hover:bg-white text-white dark:text-slate-900 text-xs font-bold transition-all shadow-xs flex items-center gap-1.5 min-h-[44px]"
        >
          <span>{copied ? "✓" : "📋"}</span>
          <span>{copied ? t.copied : t.copyChecklist}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {checklistItems.map((group, idx) => (
          <div
            key={idx}
            className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 flex flex-col gap-2"
          >
            <h3 className="text-xs font-bold uppercase tracking-wider text-teal-800 dark:text-teal-300">
              {group.category}
            </h3>
            <ul className="space-y-2 mt-1 text-xs text-slate-600 dark:text-slate-300">
              {group.actions.map((act, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="text-teal-600 font-bold">☑</span>
                  <span>{act}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
};
