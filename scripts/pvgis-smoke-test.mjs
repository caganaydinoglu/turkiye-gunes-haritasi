#!/usr/bin/env bun
/**
 * Compare PVGIS 5.3 monthly radiation from SARAH-3 and ERA5 at representative
 * Turkish locations. This is a point-sample comparison, not a national dataset.
 * Run with: bun run pvgis:smoke
 */

export const LOCATIONS = [
  { id: "edirne", name: "Edirne", latitude: 41.6771, longitude: 26.5557 },
  { id: "ankara", name: "Ankara", latitude: 39.9334, longitude: 32.8597 },
  { id: "antalya", name: "Antalya", latitude: 36.8969, longitude: 30.7133 },
  { id: "erzurum", name: "Erzurum", latitude: 39.9055, longitude: 41.2658 },
  { id: "trabzon", name: "Trabzon", latitude: 41.0027, longitude: 39.7168 },
  { id: "sanliurfa", name: "Şanlıurfa", latitude: 37.1674, longitude: 38.7955 },
];

export const RADIATION_DATABASES = ["PVGIS-SARAH3", "PVGIS-ERA5"];
const API_URL = "https://re.jrc.ec.europa.eu/api/v5_3/MRcalc";
const START_YEAR = 2005;
const END_YEAR = 2023;

export function buildPvgisUrl(location, radiationDatabase = "PVGIS-SARAH3") {
  const url = new URL(API_URL);
  const params = {
    lat: location.latitude,
    lon: location.longitude,
    startyear: START_YEAR,
    endyear: END_YEAR,
    raddatabase: radiationDatabase,
    horirrad: 1,
    d2g: 1,
    avtemp: 1,
    outputformat: "json",
    usehorizon: 1,
  };
  for (const [key, value] of Object.entries(params)) url.searchParams.set(key, String(value));
  return url;
}

export function validatePvgisResponse(payload, location) {
  const errors = [];
  const rows = payload?.outputs?.monthly;
  if (!Array.isArray(rows)) {
    return { valid: false, errors: ["outputs.monthly is not an array"], rowCount: 0 };
  }
  if (rows.length < 12) errors.push(`Expected at least 12 monthly records; received ${rows.length}`);

  const months = new Set();
  const yearMonths = new Set();
  for (const row of rows) {
    if (!Number.isInteger(row?.year) || row.year < START_YEAR || row.year > END_YEAR) {
      errors.push("A monthly row has a missing or out-of-range year");
      break;
    }
    if (!Number.isInteger(row?.month) || row.month < 1 || row.month > 12) {
      errors.push("A monthly row has an invalid month");
      break;
    }
    const yearMonth = `${row.year}-${row.month}`;
    if (yearMonths.has(yearMonth)) errors.push(`Duplicate monthly record ${yearMonth}`);
    yearMonths.add(yearMonth);
    months.add(row.month);
    for (const field of ["H(h)_m", "Kd", "T2m"]) {
      if (typeof row[field] !== "number" || !Number.isFinite(row[field])) {
        errors.push(`A monthly row is missing numeric field ${field}`);
        break;
      }
    }
  }
  for (let month = 1; month <= 12; month += 1) {
    if (!months.has(month)) errors.push(`Missing calendar month ${month}`);
  }

  const inputLocation = payload?.inputs?.location;
  if (inputLocation) {
    if (Math.abs(Number(inputLocation.latitude) - location.latitude) > 0.02) {
      errors.push("Response latitude does not match the requested location");
    }
    if (Math.abs(Number(inputLocation.longitude) - location.longitude) > 0.02) {
      errors.push("Response longitude does not match the requested location");
    }
  }

  return { valid: errors.length === 0, errors, rowCount: rows.length };
}

export function summarizeMonthlyRows(rows) {
  const annualTotals = new Map();
  const monthlyValues = new Map(Array.from({ length: 12 }, (_, i) => [i + 1, []]));
  for (const row of rows) {
    const yearValues = annualTotals.get(row.year) ?? [];
    yearValues.push(row["H(h)_m"]);
    annualTotals.set(row.year, yearValues);
    monthlyValues.get(row.month).push(row["H(h)_m"]);
  }

  const completeAnnualTotals = [...annualTotals.values()]
    .filter((values) => values.length === 12)
    .map((values) => values.reduce((sum, value) => sum + value, 0));
  const annualGhiMean = completeAnnualTotals.length
    ? completeAnnualTotals.reduce((sum, value) => sum + value, 0) / completeAnnualTotals.length
    : null;
  const monthlyGhiClimatology = Object.fromEntries(
    [...monthlyValues.entries()].map(([month, values]) => [
      month,
      values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : null,
    ]),
  );

  return {
    annualGhiMeanKwhM2: annualGhiMean,
    completeYears: completeAnnualTotals.length,
    monthlyGhiClimatologyKwhM2: monthlyGhiClimatology,
  };
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function fetchLocation(location, radiationDatabase) {
  const url = buildPvgisUrl(location, radiationDatabase);
  let lastError = "Unknown error";
  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(30000) });
      const body = await response.text();
      if (!response.ok) {
        lastError = `HTTP ${response.status}: ${body.slice(0, 300)}`;
        if (![429, 500, 502, 503, 504, 529].includes(response.status)) break;
      } else {
        let payload;
        try {
          payload = JSON.parse(body);
        } catch {
          throw new Error(`PVGIS returned non-JSON content: ${body.slice(0, 300)}`);
        }
        const validation = validatePvgisResponse(payload, location);
        if (!validation.valid) throw new Error(validation.errors.join("; "));
        return {
          status: "ok",
          radiationDatabase,
          rowCount: validation.rowCount,
          firstYear: Math.min(...payload.outputs.monthly.map((row) => row.year)),
          lastYear: Math.max(...payload.outputs.monthly.map((row) => row.year)),
          sourceDatabase: payload.inputs?.meteo_data?.radiation_db ?? radiationDatabase,
          ...summarizeMonthlyRows(payload.outputs.monthly),
        };
      }
    } catch (error) {
      lastError = error instanceof Error ? error.message : String(error);
    }
    if (attempt < 1) await sleep(1500);
  }
  return { status: "error", radiationDatabase, error: lastError };
}

export function compareDatabaseSummaries(sarah, era5) {
  if (!Number.isFinite(sarah?.annualGhiMeanKwhM2) || !Number.isFinite(era5?.annualGhiMeanKwhM2) || sarah.annualGhiMeanKwhM2 === 0) {
    return { annualGhiDifferenceKwhM2: null, annualGhiDifferencePercent: null };
  }
  const difference = era5.annualGhiMeanKwhM2 - sarah.annualGhiMeanKwhM2;
  return {
    annualGhiDifferenceKwhM2: difference,
    annualGhiDifferencePercent: (difference / sarah.annualGhiMeanKwhM2) * 100,
  };
}

async function main() {
  const results = [];
  // Two locations per batch limits load on the public API while avoiding a
  // fully sequential 12-request run. Each location compares both databases in parallel.
  for (let index = 0; index < LOCATIONS.length; index += 2) {
    const batch = LOCATIONS.slice(index, index + 2);
    const batchResults = await Promise.all(batch.map(async (location) => {
      const [sarah, era5] = await Promise.all([
        fetchLocation(location, "PVGIS-SARAH3"),
        fetchLocation(location, "PVGIS-ERA5"),
      ]);
      const comparison = sarah.status === "ok" && era5.status === "ok"
        ? compareDatabaseSummaries(sarah, era5)
        : { annualGhiDifferenceKwhM2: null, annualGhiDifferencePercent: null };
      return { ...location, sarah3: sarah, era5, comparison };
    }));
    results.push(...batchResults);
    if (index + 2 < LOCATIONS.length) await sleep(1200);
  }
  const report = {
    api: API_URL,
    period: { startYear: START_YEAR, endYear: END_YEAR },
    units: { annualGhiMeanKwhM2: "kWh/m²/year", monthlyGhiClimatologyKwhM2: "kWh/m²/month" },
    checkedAt: new Date().toISOString(),
    results,
  };
  process.stdout.write(`${JSON.stringify(report, null, 2)}\n`);
  if (results.some((result) => result.sarah3.status !== "ok" || result.era5.status !== "ok")) process.exitCode = 1;
}

if (import.meta.main) await main();
