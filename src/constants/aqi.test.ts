import { describe, it, expect } from "vitest";
import { getAqiCategory, AQI_CATEGORIES } from "./aqi";

describe("AQI Category Classification", () => {
  it("classifies 0-50 as Good", () => {
    expect(getAqiCategory(0).band).toBe("good");
    expect(getAqiCategory(50).band).toBe("good");
  });

  it("classifies 51-100 as Moderate", () => {
    expect(getAqiCategory(51).band).toBe("moderate");
    expect(getAqiCategory(100).band).toBe("moderate");
  });

  it("classifies 101-150 as Sensitive", () => {
    expect(getAqiCategory(101).band).toBe("sensitive");
    expect(getAqiCategory(150).band).toBe("sensitive");
  });

  it("classifies 151-200 as Unhealthy", () => {
    expect(getAqiCategory(151).band).toBe("unhealthy");
    expect(getAqiCategory(200).band).toBe("unhealthy");
  });

  it("classifies 201-300 as Very Unhealthy", () => {
    expect(getAqiCategory(201).band).toBe("very_unhealthy");
    expect(getAqiCategory(300).band).toBe("very_unhealthy");
  });

  it("classifies 301+ as Hazardous", () => {
    expect(getAqiCategory(301).band).toBe("hazardous");
    expect(getAqiCategory(499).band).toBe("hazardous");
    expect(getAqiCategory(750).band).toBe("hazardous");
  });

  it("provides non-empty accessible labels and icons for all categories", () => {
    Object.values(AQI_CATEGORIES).forEach((cat) => {
      expect(cat.label.length).toBeGreaterThan(0);
      expect(cat.icon.length).toBeGreaterThan(0);
      expect(cat.color.startsWith("#")).toBe(true);
      expect(cat.generalAdvisory.length).toBeGreaterThan(10);
    });
  });
});
