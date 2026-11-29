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
      expect(ratio, `Band ${band} contrast ratio (${ratio.toFixed(2)}) should be >= 4.5:1`).toBeGreaterThanOrEqual(4.5);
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
