import { describe, expect, test } from "bun:test";
import { buildPvgisUrl, validatePvgisResponse } from "../scripts/pvgis-smoke-test.mjs";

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

  test("rejects missing numeric radiation fields", () => {
    const broken = rows.map((row, index) => index === 0 ? { ...row, "H(h)_m": null } : row);
    const result = validatePvgisResponse({ outputs: { monthly: broken } }, location);
    expect(result.valid).toBe(false);
    expect(result.errors.join(" ")).toContain("H(h)_m");
  });
});
