import React from "react";
import { describe, it, expect, vi, afterEach } from "vitest";
import { render, screen, fireEvent, act } from "@testing-library/react";
import { axe } from "jest-axe";
import { AqiDashboard } from "@/components/AqiDashboard";
import { ProfileForm } from "@/components/ProfileForm";
import { ExposureScoreMeter } from "@/components/ExposureScoreMeter";
import { PlanCard } from "@/components/PlanCard";
import { TopActionsBanner } from "@/components/TopActionsBanner";
import { CommunityChecklist } from "@/components/CommunityChecklist";
import { Navbar } from "@/components/Navbar";
import { PrintableView } from "@/components/PrintableView";
import { LocationSearch } from "@/components/LocationSearch";
import { FALLBACK_DELHI_DATA } from "@/lib/aqi/client";
import { SAMPLE_DEMO_ENV } from "@/constants/demo";
import { runDecisionEngine } from "@/lib/engine/decisionEngine";
import { generateDeterministicPlan } from "@/lib/engine/fallbackPlan";
import { LifestyleProfile } from "@/types";

const mockProfile: LifestyleProfile = {
  household: {
    hasChildren: true,
    hasElderly: false,
    hasPregnant: false,
    hasRespiratory: true,
    hasPets: false,
  },
  commuteMode: "two_wheeler",
  workStyle: "office",
  homeType: "apartment",
  hasWindowsSealed: false,
  hasAC: true,
  hasPurifier: false,
  cookingFuel: "lpg",
  budget: "low",
  exerciseHabits: "outdoor_regular",
};

const engineResult = runDecisionEngine({
  pollutants: FALLBACK_DELHI_DATA.pollutants,
  weather: FALLBACK_DELHI_DATA.weather,
  profile: mockProfile,
});

const mockPlan = generateDeterministicPlan(FALLBACK_DELHI_DATA, mockProfile, engineResult);

describe("Accessibility Audits (WCAG 2.2 AA via jest-axe)", () => {
  it("AqiDashboard passes automated accessibility checks", async () => {
    const { container } = render(
      <AqiDashboard data={FALLBACK_DELHI_DATA} currentLang="en" />
    );
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it("ProfileForm passes automated accessibility checks", async () => {
    const { container } = render(
      <ProfileForm
        profile={mockProfile}
        onChange={() => {}}
        onSubmit={() => {}}
        isGenerating={false}
        currentLang="en"
      />
    );
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it("ExposureScoreMeter passes automated accessibility checks", async () => {
    const { container } = render(
      <ExposureScoreMeter
        baselineScore={75}
        currentScore={30}
        committedActionIds={["action-n95-mask"]}
        allActions={engineResult.allActions}
        onToggleAction={() => {}}
        currentLang="en"
      />
    );
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it("PlanCard passes automated accessibility checks", async () => {
    const { container } = render(
      <PlanCard plan={mockPlan} currentLang="en" onPrint={() => {}} />
    );
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it("TopActionsBanner passes automated accessibility checks", async () => {
    const { container } = render(
      <TopActionsBanner
        topActions={engineResult.topActions}
        onOpenPersonalization={() => {}}
        currentLang="en"
      />
    );
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it("CommunityChecklist passes automated accessibility checks", async () => {
    const { container } = render(
      <CommunityChecklist city="Delhi" aqi={280} currentLang="en" />
    );
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it("Navbar passes automated accessibility checks", async () => {
    const { container } = render(
      <Navbar
        currentLang="en"
        onLanguageChange={() => {}}
        onClearData={() => {}}
      />
    );
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it("PrintableView modal passes automated accessibility checks", async () => {
    const { container } = render(
      <PrintableView
        plan={mockPlan}
        env={FALLBACK_DELHI_DATA}
        onClose={() => {}}
      />
    );
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it("LocationSearch combobox open state passes automated accessibility checks", async () => {
    vi.useFakeTimers();
    vi.spyOn(global, "fetch").mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        locations: [
          { id: 1, name: "Delhi", latitude: 28.6139, longitude: 77.209, country: "India", admin1: "Delhi" },
        ],
      }),
    } as Response);

    const { container } = render(
      <LocationSearch currentCity="Mumbai" onSelectLocation={() => {}} currentLang="en" />
    );

    const input = screen.getByRole("combobox");
    fireEvent.change(input, { target: { value: "Del" } });
    await act(async () => {
      await vi.advanceTimersByTimeAsync(300);
    });
    vi.useRealTimers();

    expect(screen.getByRole("listbox")).toBeInTheDocument();
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it("Demo-mode AqiDashboard passes automated accessibility checks", async () => {
    const { container } = render(
      <div>
        <div role="status">
          <strong>Demo Mode Active:</strong> Pre-filled Delhi winter smog scenario (AQI 320).
        </div>
        <AqiDashboard data={SAMPLE_DEMO_ENV} currentLang="en" />
      </div>
    );
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
