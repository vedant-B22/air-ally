import { describe, it, expect } from "vitest";
import { translations } from "@/lib/i18n/translations";

describe("i18n Translation Parity", () => {
  const enKeys = Object.keys(translations.en).sort();
  const hiKeys = Object.keys(translations.hi).sort();

  it("contains identical keys in both English and Hindi dictionaries", () => {
    expect(enKeys).toEqual(hiKeys);
  });

  it("ensures every English translation is a non-empty string", () => {
    for (const [key, val] of Object.entries(translations.en)) {
      expect(typeof val, `English key ${key} should be string`).toBe("string");
      expect((val as string).trim().length, `English key ${key} should not be empty`).toBeGreaterThan(0);
    }
  });

  it("ensures every Hindi translation is a non-empty string", () => {
    for (const [key, val] of Object.entries(translations.hi)) {
      expect(typeof val, `Hindi key ${key} should be string`).toBe("string");
      expect((val as string).trim().length, `Hindi key ${key} should not be empty`).toBeGreaterThan(0);
    }
  });
});
