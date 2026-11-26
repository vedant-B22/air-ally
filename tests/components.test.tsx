import React from "react";
import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { ProfileForm } from "@/components/ProfileForm";
import { ExposureScoreMeter } from "@/components/ExposureScoreMeter";
import { LocationSearch } from "@/components/LocationSearch";
import { HourlyForecastChart } from "@/components/HourlyForecastChart";
import { FALLBACK_DELHI_DATA } from "@/lib/aqi/client";
import { LifestyleProfile } from "@/types";

const mockProfile: LifestyleProfile = {
  household: {
    hasChildren: false,
    hasElderly: false,
    hasPregnant: false,
    hasRespiratory: false,
    hasPets: false,
  },
  commuteMode: "metro",
  workStyle: "office",
  homeType: "apartment",
  hasWindowsSealed: false,
  hasAC: true,
  hasPurifier: false,
  cookingFuel: "lpg",
  budget: "medium",
  exerciseHabits: "indoor",
};

describe("Component Interactions", () => {
  it("ProfileForm toggles household checkboxes and calls onChange", () => {
    const handleChange = vi.fn();
    render(
      <ProfileForm
        profile={mockProfile}
        onChange={handleChange}
        onSubmit={() => {}}
        isGenerating={false}
        currentLang="en"
      />
    );

    const childrenCheckbox = screen.getByLabelText(/Children/i);
    fireEvent.click(childrenCheckbox);
    expect(handleChange).toHaveBeenCalled();
  });

  it("ExposureScoreMeter toggles action commitments when clicking checkboxes", () => {
    const handleToggle = vi.fn();
    const actions = [
      {
        id: "act-1",
        category: "routine" as const,
        title: "Wear N95",
        description: "Filters dust",
        timing: "all_day" as const,
        costTier: "low" as const,
        impact: {
          exposureReductionPercent: 90,
          emissionsAvoidedGramsCo2: 0,
          confidence: "evidence_based" as const,
          source: "CDC",
          mechanism: "Filtration",
        },
        isHighPriority: true,
      },
    ];

    render(
      <ExposureScoreMeter
        baselineScore={80}
        currentScore={45}
        committedActionIds={[]}
        allActions={actions}
        onToggleAction={handleToggle}
        currentLang="en"
      />
    );

    const actionCheckbox = screen.getByRole("checkbox");
    fireEvent.click(actionCheckbox);
    expect(handleToggle).toHaveBeenCalledWith("act-1");
  });

  it("LocationSearch calls onSelectLocation when a popular city chip is clicked", () => {
    const handleSelect = vi.fn();
    render(
      <LocationSearch
        currentCity="Delhi"
        onSelectLocation={handleSelect}
        currentLang="en"
      />
    );

    const mumbaiBtn = screen.getByRole("button", { name: "Mumbai" });
    fireEvent.click(mumbaiBtn);
    expect(handleSelect).toHaveBeenCalledWith(
      expect.objectContaining({ name: "Mumbai" })
    );
  });

  it("HourlyForecastChart toggles between SVG chart and data table", () => {
    render(
      <HourlyForecastChart
        hourly={FALLBACK_DELHI_DATA.hourly}
        currentLang="en"
      />
    );

    // Initial view should have SVG
    expect(screen.getByRole("img", { name: /forecast chart/i })).toBeInTheDocument();

    // Click toggle button to view table
    const toggleBtn = screen.getByRole("button", { name: /view data as accessible table/i });
    fireEvent.click(toggleBtn);

    // Now table should be visible
    expect(screen.getByRole("table")).toBeInTheDocument();
  });
});
