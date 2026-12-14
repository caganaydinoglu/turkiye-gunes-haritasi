#!/usr/bin/env bun
/**
 * PVGIS 5.3 smoke test for representative locations in Türkiye.
 * Run with: bun run scripts/pvgis-smoke-test.mjs
 * This validates API reachability and response shape; it does not download a national dataset.
 */

export const LOCATIONS = [
  { id: "edirne", name: "Edirne", latitude: 41.6771, longitude: 26.5557 },
  { id: "ankara", name: "Ankara", latitude: 39.9334, longitude: 32.8597 },
  { id: "antalya", name: "Antalya", latitude: 36.8969, longitude: 30.7133 },
  { id: "erzurum", name: "Erzurum", latitude: 39.9055, longitude: 41.2658 },
  { id: "trabzon", name: "Trabzon", latitude: 41.0027, longitude: 39.7168 },
  { id: "sanliurfa", name: "Şanlıurfa", latitude: 37.1674, longitude: 38.7955 },
];

const API_URL = "https://re.jrc.ec.europa.eu/api/v5_3/MRcalc";
const START_YEAR = 2005;
const END_YEAR = 2023;

export function buildPvgisUrl(location) {
  const url = new URL(API_URL);
  const params = {
    lat: location.latitude,
    lon: location.longitude,
    startyear: START_YEAR,
    endyear: END_YEAR,
    raddatabase: "PVGIS-SARAH3",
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
  for (const row of rows) {
    if (!Number.isInteger(row?.year) || row.year < START_YEAR || row.year > END_YEAR) {
      errors.push("A monthly row has a missing or out-of-range year");
      break;
    }
    if (!Number.isInteger(row?.month) || row.month < 1 || row.month > 12) {
      errors.push("A monthly row has an invalid month");
      break;
    }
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

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function fetchLocation(location) {
  const url = buildPvgisUrl(location);
  let lastError = "Unknown error";
  for (let attempt = 0; attempt < 3; attempt += 1) {
    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(45000) });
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
          id: location.id,
          name: location.name,
          status: "ok",
          rowCount: validation.rowCount,
          firstYear: Math.min(...payload.outputs.monthly.map((row) => row.year)),
          lastYear: Math.max(...payload.outputs.monthly.map((row) => row.year)),
          sourceDatabase: payload.inputs?.meteo_data?.radiation_db ?? "see raw PVGIS response",
        };
      }
    } catch (error) {
      lastError = error instanceof Error ? error.message : String(error);
    }
    if (attempt < 2) await sleep(1500 * (attempt + 1));
  }
  return { id: location.id, name: location.name, status: "error", error: lastError };
}

async function main() {
  const results = [];
  for (const location of LOCATIONS) {
    results.push(await fetchLocation(location));
    await sleep(1200);
  }
  const report = {
    api: API_URL,
    radiationDatabase: "PVGIS-SARAH3",
    period: { startYear: START_YEAR, endYear: END_YEAR },
    checkedAt: new Date().toISOString(),
    results,
  };
  process.stdout.write(`${JSON.stringify(report, null, 2)}\n`);
  if (results.some((result) => result.status !== "ok")) process.exitCode = 1;
}

if (import.meta.main) await main();
