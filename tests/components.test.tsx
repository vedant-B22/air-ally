import React from "react";
import { describe, it, expect, vi, afterEach } from "vitest";
import { render, screen, fireEvent, act } from "@testing-library/react";
import { ProfileForm } from "@/components/ProfileForm";
import { ExposureScoreMeter } from "@/components/ExposureScoreMeter";
import { LocationSearch } from "@/components/LocationSearch";
import { HourlyForecastChart } from "@/components/HourlyForecastChart";
import { ChatAssistant } from "@/components/ChatAssistant";
import { PrintableView } from "@/components/PrintableView";
import { generateDeterministicPlan } from "@/lib/engine/fallbackPlan";
import { runDecisionEngine } from "@/lib/engine/decisionEngine";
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

  it("HourlyForecastChart guards against NaN when given a single hourly item", () => {
    const singleHour = FALLBACK_DELHI_DATA.hourly.slice(0, 1);
    const { container } = render(
      <HourlyForecastChart hourly={singleHour} currentLang="en" />
    );

    expect(screen.getByRole("img", { name: /1-hour Air Quality Index forecast chart/i })).toBeInTheDocument();
    const polygon = container.querySelector("polygon");
    expect(polygon?.getAttribute("points")).not.toContain("NaN");
  });

  describe("LocationSearch ARIA combobox keyboard navigation", () => {
    afterEach(() => {
      vi.useRealTimers();
      vi.restoreAllMocks();
    });

    const mockLocations = [
      { id: 1, name: "Pune", latitude: 18.52, longitude: 73.85, country: "India", admin1: "Maharashtra" },
      { id: 2, name: "Patna", latitude: 25.59, longitude: 85.13, country: "India", admin1: "Bihar" },
      { id: 3, name: "Panaji", latitude: 15.49, longitude: 73.82, country: "India", admin1: "Goa" },
    ];

    async function setupOpenCombobox(onSelect = vi.fn()) {
      vi.useFakeTimers();
      vi.spyOn(global, "fetch").mockResolvedValue({
        ok: true,
        json: async () => ({ locations: mockLocations }),
      } as Response);

      render(
        <LocationSearch
          currentCity="Delhi"
          onSelectLocation={onSelect}
          currentLang="en"
        />
      );

      const input = screen.getByRole("combobox");
      fireEvent.change(input, { target: { value: "Pa" } });

      await act(async () => {
        await vi.advanceTimersByTimeAsync(300);
      });

      return { input, onSelect };
    }

    it("navigates options with ArrowDown, ArrowUp, Home, End and selects with Enter", async () => {
      const { input, onSelect } = await setupOpenCombobox();

      expect(input).toHaveAttribute("aria-expanded", "true");
      const options = screen.getAllByRole("option");
      expect(options).toHaveLength(3);

      // ArrowDown -> index 0
      fireEvent.keyDown(input, { key: "ArrowDown" });
      expect(input).toHaveAttribute("aria-activedescendant", "city-option-0");
      expect(options[0]).toHaveAttribute("aria-selected", "true");

      // ArrowDown -> index 1
      fireEvent.keyDown(input, { key: "ArrowDown" });
      expect(input).toHaveAttribute("aria-activedescendant", "city-option-1");
      expect(options[1]).toHaveAttribute("aria-selected", "true");

      // End -> index 2
      fireEvent.keyDown(input, { key: "End" });
      expect(input).toHaveAttribute("aria-activedescendant", "city-option-2");
      expect(options[2]).toHaveAttribute("aria-selected", "true");

      // ArrowUp -> index 1
      fireEvent.keyDown(input, { key: "ArrowUp" });
      expect(input).toHaveAttribute("aria-activedescendant", "city-option-1");

      // Home -> index 0
      fireEvent.keyDown(input, { key: "Home" });
      expect(input).toHaveAttribute("aria-activedescendant", "city-option-0");

      // Enter -> selects Pune
      fireEvent.keyDown(input, { key: "Enter" });
      expect(onSelect).toHaveBeenCalledWith({
        name: "Pune",
        lat: 18.52,
        lon: 73.85,
        country: "India",
      });
      expect(input).toHaveAttribute("aria-expanded", "false");
    });

    it("wraps ArrowUp from first option to last and closes with Escape", async () => {
      const { input, onSelect } = await setupOpenCombobox();

      // ArrowUp from -1 wraps to last (index 2)
      fireEvent.keyDown(input, { key: "ArrowUp" });
      expect(input).toHaveAttribute("aria-activedescendant", "city-option-2");

      // Escape closes listbox without selecting
      fireEvent.keyDown(input, { key: "Escape" });
      expect(input).toHaveAttribute("aria-expanded", "false");
      expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
      expect(onSelect).not.toHaveBeenCalled();
    });
  });

  describe("ChatAssistant", () => {
    afterEach(() => {
      vi.restoreAllMocks();
    });

    it("renders welcome message, shows loading state, and displays API reply", async () => {
      let resolveFetch!: (val: Response) => void;
      vi.spyOn(global, "fetch").mockImplementation(
        () => new Promise<Response>((resolve) => { resolveFetch = resolve; })
      );

      render(<ChatAssistant env={FALLBACK_DELHI_DATA} currentLang="en" />);
      expect(screen.getByText(/grounded in Delhi's live AQI/i)).toBeInTheDocument();

      const input = screen.getByRole("textbox");
      const sendBtn = screen.getByRole("button", { name: /ask/i });

      fireEvent.change(input, { target: { value: "Is jogging safe?" } });
      fireEvent.click(sendBtn);

      expect(screen.getByText(/Thinking/i)).toBeInTheDocument();
      expect(sendBtn).toBeDisabled();

      await act(async () => {
        resolveFetch({
          ok: true,
          json: async () => ({
            reply: "Avoid outdoor jogging today.",
            disclaimer: "Not medical advice.",
          }),
        } as Response);
      });

      expect(screen.getByText(/Avoid outdoor jogging today/i)).toBeInTheDocument();
      expect(screen.getByText(/Not medical advice/i)).toBeInTheDocument();
    });

    it("displays deterministic fallback message when API fails", async () => {
      vi.spyOn(global, "fetch").mockResolvedValueOnce({ ok: false, status: 500 } as Response);

      render(<ChatAssistant env={FALLBACK_DELHI_DATA} currentLang="en" />);
      const input = screen.getByRole("textbox");
      fireEvent.change(input, { target: { value: "Can I walk outside?" } });
      await act(async () => {
        fireEvent.click(screen.getByRole("button", { name: /ask/i }));
      });

      expect(screen.getByText(/avoid outdoor workouts during morning\/evening inversion hours/i)).toBeInTheDocument();
    });
  });

  describe("PrintableView modal accessibility", () => {
    it("traps focus with Tab/Shift+Tab, closes on Escape, and restores trigger focus", () => {
      const trigger = document.createElement("button");
      trigger.textContent = "Open Print";
      document.body.appendChild(trigger);
      trigger.focus();

      const engineRes = runDecisionEngine({
        pollutants: FALLBACK_DELHI_DATA.pollutants,
        weather: FALLBACK_DELHI_DATA.weather,
        profile: mockProfile,
      });
      const plan = generateDeterministicPlan(FALLBACK_DELHI_DATA, mockProfile, engineRes);
      const handleClose = vi.fn();

      const { unmount } = render(
        <PrintableView plan={plan} env={FALLBACK_DELHI_DATA} onClose={handleClose} />
      );

      const printBtn = screen.getByRole("button", { name: /Print Now/i });
      const closeBtn = screen.getByRole("button", { name: /Close/i });

      expect(document.activeElement).toBe(closeBtn);

      // Tab from last button wraps to first button (Print Now)
      fireEvent.keyDown(window, { key: "Tab" });
      expect(document.activeElement).toBe(printBtn);

      // Shift+Tab from first button wraps to last button (Close)
      fireEvent.keyDown(window, { key: "Tab", shiftKey: true });
      expect(document.activeElement).toBe(closeBtn);

      // Escape triggers onClose
      fireEvent.keyDown(window, { key: "Escape" });
      expect(handleClose).toHaveBeenCalledTimes(1);

      // Unmount restores focus to trigger
      unmount();
      expect(document.activeElement).toBe(trigger);
      trigger.remove();
    });
  });
});
