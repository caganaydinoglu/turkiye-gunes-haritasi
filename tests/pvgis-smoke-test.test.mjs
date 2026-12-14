import { describe, expect, test } from "bun:test";
import { buildPvgisUrl, compareDatabaseSummaries, summarizeMonthlyRows, validatePvgisResponse } from "../scripts/pvgis-smoke-test.mjs";

const location = { id: "ankara", name: "Ankara", latitude: 39.9334, longitude: 32.8597 };
const rows = Array.from({ length: 12 }, (_, index) => ({
  year: 2020,
  month: index + 1,
  "H(h)_m": 50 + index,
  Kd: 0.3,
  T2m: 10 + index,
}));

describe("PVGIS response validation", () => {
  test("builds a pinned PVGIS 5.3 request with explicit database and period", () => {
    const url = buildPvgisUrl(location);
    expect(url.pathname).toBe("/api/v5_3/MRcalc");
    expect(url.searchParams.get("raddatabase")).toBe("PVGIS-SARAH3");
    expect(buildPvgisUrl(location, "PVGIS-ERA5").searchParams.get("raddatabase")).toBe("PVGIS-ERA5");
    expect(url.searchParams.get("startyear")).toBe("2005");
    expect(url.searchParams.get("endyear")).toBe("2023");
    expect(url.searchParams.get("outputformat")).toBe("json");
  });

  test("accepts twelve valid calendar months with documented fields", () => {
    const payload = {
      inputs: { location: { latitude: location.latitude, longitude: location.longitude } },
      outputs: { monthly: rows },
    };
    expect(validatePvgisResponse(payload, location).valid).toBe(true);
  });

  test("rejects a response missing a calendar month", () => {
    const payload = { outputs: { monthly: rows.filter((row) => row.month !== 8) } };
    const result = validatePvgisResponse(payload, location);
    expect(result.valid).toBe(false);
    expect(result.errors.join(" ")).toContain("Missing calendar month 8");
  });

  test("rejects duplicate year-month records", () => {
    const duplicate = [...rows, { ...rows[0] }];
    const result = validatePvgisResponse({ outputs: { monthly: duplicate } }, location);
    expect(result.valid).toBe(false);
    expect(result.errors.join(" ")).toContain("Duplicate monthly record 2020-1");
  });

  test("rejects missing numeric radiation fields", () => {
    const broken = rows.map((row, index) => index === 0 ? { ...row, "H(h)_m": null } : row);
    const result = validatePvgisResponse({ outputs: { monthly: broken } }, location);
    expect(result.valid).toBe(false);
    expect(result.errors.join(" ")).toContain("H(h)_m");
  });
});

describe("PVGIS dataset comparison", () => {
  test("aggregates monthly irradiation into complete annual totals", () => {
    const multiYearRows = [
      ...rows,
      ...rows.map((row) => ({ ...row, year: 2021, "H(h)_m": row["H(h)_m"] + 10 })),
    ];
    const summary = summarizeMonthlyRows(multiYearRows);
    expect(summary.completeYears).toBeCloseTo(2, 10);
    expect(summary.annualGhiMeanKwhM2).toBeCloseTo(726, 10);
    expect(summary.monthlyGhiClimatologyKwhM2[1]).toBeCloseTo(55, 10);
  });

  test("calculates ERA5 difference relative to SARAH-3", () => {
    const result = compareDatabaseSummaries(
      { annualGhiMeanKwhM2: 1500 },
      { annualGhiMeanKwhM2: 1530 },
    );
    expect(result.annualGhiDifferenceKwhM2).toBe(30);
    expect(result.annualGhiDifferencePercent).toBe(2);
  });
});
