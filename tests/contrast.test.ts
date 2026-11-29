import { describe, it, expect } from "vitest";
import { AQI_CATEGORIES } from "@/constants/aqi";

function hexToRgb(hex: string): [number, number, number] {
  const cleanHex = hex.replace("#", "");
  const r = parseInt(cleanHex.slice(0, 2), 16) / 255;
  const g = parseInt(cleanHex.slice(2, 4), 16) / 255;
  const b = parseInt(cleanHex.slice(4, 6), 16) / 255;
  return [r, g, b];
}

function channelLuminance(val: number): number {
  return val <= 0.03928 ? val / 12.92 : Math.pow((val + 0.055) / 1.055, 2.4);
}

function getRelativeLuminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex);
  return 0.2126 * channelLuminance(r) + 0.7152 * channelLuminance(g) + 0.0722 * channelLuminance(b);
}

function getContrastRatio(fgHex: string, bgHex: string): number {
  const l1 = getRelativeLuminance(fgHex);
  const l2 = getRelativeLuminance(bgHex);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

describe("WCAG 2.2 AA Color Contrast Verification", () => {
  it("ensures all AQI category textColor against bgColor meets WCAG 2.2 AA (>= 4.5:1)", () => {
    for (const [band, info] of Object.entries(AQI_CATEGORIES)) {
      const ratio = getContrastRatio(info.textColor, info.bgColor);
      expect(ratio, `Band ${band} textColor contrast (${ratio.toFixed(2)}) should be >= 4.5:1`).toBeGreaterThanOrEqual(4.5);
    }
  });

  it("ensures all AQI category primary color against bgColor meets WCAG 2.2 AA (>= 4.5:1)", () => {
    for (const [band, info] of Object.entries(AQI_CATEGORIES)) {
      const ratio = getContrastRatio(info.color, info.bgColor);
      expect(ratio, `Band ${band} color contrast (${ratio.toFixed(2)}) should be >= 4.5:1`).toBeGreaterThanOrEqual(4.5);
    }
  });

  it("ensures AqiDashboard card label (#1e293b) on every category bgColor meets >= 4.5:1", () => {
    for (const [band, info] of Object.entries(AQI_CATEGORIES)) {
      const ratio = getContrastRatio("#1e293b", info.bgColor);
      expect(ratio, `Band ${band} slate-800 label contrast (${ratio.toFixed(2)}) should be >= 4.5:1`).toBeGreaterThanOrEqual(4.5);
    }
  });

  it("ensures light-mode and dark-mode UI text tokens meet >= 4.5:1 and UI borders >= 3:1", () => {
    const textPairs: Array<[string, string, string]> = [
      ["slate-600 on white", "#475569", "#ffffff"],
      ["slate-600 on slate-50", "#475569", "#f8fafc"],
      ["slate-800 on slate-50", "#1e293b", "#f8fafc"],
      ["slate-300 on slate-900", "#cbd5e1", "#0f172a"],
      ["slate-300 on slate-800", "#cbd5e1", "#1e293b"],
      ["slate-100 on slate-800", "#f1f5f9", "#1e293b"],
    ];

    for (const [label, fg, bg] of textPairs) {
      const ratio = getContrastRatio(fg, bg);
      expect(ratio, `${label} (${ratio.toFixed(2)}) should be >= 4.5:1`).toBeGreaterThanOrEqual(4.5);
    }

    const uiPairs: Array<[string, string, string]> = [
      ["teal-600 button on white", "#0d9488", "#ffffff"],
      ["teal-500 focus ring on slate-900", "#14b8a6", "#0f172a"],
    ];

    for (const [label, fg, bg] of uiPairs) {
      const ratio = getContrastRatio(fg, bg);
      expect(ratio, `${label} (${ratio.toFixed(2)}) should be >= 3:1`).toBeGreaterThanOrEqual(3);
    }
  });

  it("ensures all AQI categories provide non-color cues (unique text labels and icons)", () => {
    const icons = new Set<string>();
    const labels = new Set<string>();

    for (const [, info] of Object.entries(AQI_CATEGORIES)) {
      expect(info.icon.length).toBeGreaterThan(0);
      expect(info.label.length).toBeGreaterThan(0);
      icons.add(info.icon);
      labels.add(info.label);
    }

    expect(icons.size).toBe(Object.keys(AQI_CATEGORIES).length);
    expect(labels.size).toBe(Object.keys(AQI_CATEGORIES).length);
  });
});
