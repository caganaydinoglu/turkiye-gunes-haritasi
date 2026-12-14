import { describe, expect, test } from "bun:test";
import { analyzeLocation as analyzeCurrent } from "../src/data/solarEngine.ts";
import { analyzeLocation as analyzeV1 } from "../src/data/legacy/solarEngine.v1.ts";

const locations = [
  { id: "06", name: "Ankara", provinceId: "06", provinceName: "Ankara", isDistrict: false, lon: 32.85, lat: 39.92 },
  { id: "42-01", name: "Karapınar", provinceId: "42", provinceName: "Konya", isDistrict: true, lon: 33.55, lat: 37.71 },
  { id: "53-05", name: "Çamlıhemşin", provinceId: "53", provinceName: "Rize", isDistrict: true, lon: 41.04, lat: 41.05 },
];

describe("solar engine v1 baseline", () => {
  test.each(locations)("preserves legacy output for $name", (location) => {
    expect(analyzeCurrent(location)).toEqual(analyzeV1(location));
  });

  test.each(locations)("returns finite, bounded metrics for $name", (location) => {
    const result = analyzeV1(location);
    for (const key of ["ghi", "pvout", "sunshineHours", "elevation", "slopeDeg", "scoreUtility", "scoreRooftop", "paybackUtility", "paybackRooftop"]) {
      expect(Number.isFinite(result[key])).toBe(true);
    }
    expect(result.scoreUtility).toBeGreaterThanOrEqual(0);
    expect(result.scoreUtility).toBeLessThanOrEqual(100);
    expect(result.scoreRooftop).toBeGreaterThanOrEqual(0);
    expect(result.scoreRooftop).toBeLessThanOrEqual(100);
    expect(result.paybackUtility).toBeGreaterThan(0);
    expect(result.paybackRooftop).toBeGreaterThan(0);
    expect(result.annualMwh1Mw).toBe(result.pvout);
    expect(result.annualKwh10Kw).toBe(result.pvout * 10);
  });
});
